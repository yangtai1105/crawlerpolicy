import registryData from "../registry.json" with { type: "json" };

export type SourceLink = { label: string; url: string };
export type Operator = {
  id: string;
  name: string;
  models: string[];
  sources: SourceLink[];
  note?: string;
};
export type NetworkSource = {
  url: string;
  scope: "product" | "operator";
  format?: "sail" | "html-json";
  selector?: string;
};
export type Bot = {
  id: string;
  operator: string;
  name: string;
  roles: ("training" | "search" | "agent")[];
  kind: string;
  ua?: string;
  rep?: string;
  repScope: "applies" | "exception" | "unknown";
  sources?: SourceLink[];
  note?: string;
  networks?: NetworkSource[];
  wba?: { signer: string; jwks: string }[];
  poppy?: { client: string; jwks: string };
  rdns?: string[];
};
export type Policy = {
  id: string;
  name: string;
  operator: string;
  note: string;
  effective?: string;
  sources: SourceLink[];
};
export const registry = registryData as {
  reviewed_at: string;
  operators: Operator[];
  bots: Bot[];
  policies: Policy[];
};

export type IdentitySource = {
  fetchedAt: string;
  expiresAt?: string;
  version: string;
  data: unknown;
};
export type IdentitySources = Record<string, IdentitySource>;
export type NetworkIdentity = {
  bot: Bot;
  level: "product" | "operator" | "claim";
  method: "network" | "user-agent";
  source?: string;
  sourceVersion?: string;
};

type TrustedKeys = { identity: string; keys: JsonWebKey[]; version: string };
type SourceProfile = { format: "json-network" | "key-set" | "poppy-metadata" | "sail" | "html-json"; selector?: string };
type IpAddress = { family: 4 | 6; value: bigint };
type Ranges = Map<number, Set<bigint>>;

const hour = 3_600_000;
const maxSourceBytes = 1_000_000;
const maxPrefixes = 4096;
const maxKeys = 32;
const day = 24 * hour;
const operatorBots = new Map<string, Bot[]>();
const sourceProfiles = new Map<string, SourceProfile>();
const wbaProfiles = new Map<string, { bot: Bot; signer: string; jwks: string }>();
const poppyProfiles = new Map<string, { bot: Bot; client: string; jwks: string }>();
const prefixIndexes = new Map<string, { version: string; ipv4: Ranges; ipv6: Ranges }>();

function normalizedSigner(signer: string): string {
  return signer.replace(/^(https:\/\/[^/?#]+)\/$/, "$1");
}

for (const bot of registry.bots) {
  const bots = operatorBots.get(bot.operator) ?? [];
  bots.push(bot);
  operatorBots.set(bot.operator, bots);
  for (const network of bot.networks ?? []) {
    sourceProfiles.set(network.url, { format: network.format ?? "json-network", selector: network.selector });
  }
  for (const profile of bot.wba ?? []) {
    const bound = { bot, ...profile };
    wbaProfiles.set(normalizedSigner(profile.signer), bound);
    wbaProfiles.set(profile.jwks, bound);
    sourceProfiles.set(profile.jwks, { format: "key-set" });
  }
  if (bot.poppy) {
    poppyProfiles.set(bot.poppy.client, { bot, ...bot.poppy });
    sourceProfiles.set(bot.poppy.client, { format: "poppy-metadata" });
    sourceProfiles.set(bot.poppy.jwks, { format: "key-set" });
  }
}

const uaProfiles = registry.bots.flatMap((bot) => {
  if (!bot.ua) return [];
  const token = bot.ua.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return [{ bot, pattern: new RegExp(`(?:^|[\\s(;])${token}(?=$|[\\s/;)])`, "i") }];
});

export function matchUserAgent(userAgent: string): Bot | undefined {
  if (!userAgent || userAgent.length > 1024) return undefined;
  const tokens = userAgent.replace(/https?:\/\/[^\s;)]+/gi, "");
  const matches = uaProfiles.filter(({ pattern }) => pattern.test(tokens));
  return matches.length === 1 ? matches[0].bot : undefined;
}

export function findWbaProfile(signer: string) {
  return wbaProfiles.get(normalizedSigner(signer));
}

export function findPoppyProfile(client: string) {
  return poppyProfiles.get(client);
}

export function freshSource(sources: IdentitySources, url: string, now = new Date()): IdentitySource | undefined {
  const source = sources[url];
  if (!source) return undefined;
  const fetched = Date.parse(source.fetchedAt);
  const expiry = source.expiresAt === undefined ? fetched + 3 * day : Date.parse(source.expiresAt);
  return fetched <= now.getTime() && now.getTime() < expiry ? source : undefined;
}

export function hasFreshIdentitySource(bot: Bot, sources: IdentitySources, now = new Date()): boolean {
  return Boolean(
    bot.networks?.some((network) => network.scope === "product" &&
      prefixesFromJson(freshSource(sources, network.url, now)?.data).length > 0) ||
    bot.wba?.some(({ jwks }) => Boolean(keysFor(sources, bot.id, jwks, now))) ||
    (bot.poppy && poppyKeys(sources, bot.poppy.client, now)),
  );
}

export function wbaKeys(sources: IdentitySources, signer: string, now = new Date()): TrustedKeys | undefined {
  const found = findWbaProfile(signer);
  return found && keysFor(sources, found.bot.id, found.jwks, now);
}

export function poppyKeys(sources: IdentitySources, client: string, now = new Date()): TrustedKeys | undefined {
  const found = findPoppyProfile(client);
  if (!found) return undefined;
  const metadata = freshSource(sources, found.client, now);
  if (!metadata || !isRecord(metadata.data) || metadata.data.client_id !== found.client
    || metadata.data.jwks_uri !== found.jwks) return undefined;
  const keys = keysFor(sources, found.bot.id, found.jwks, now);
  return keys && { ...keys, version: `${metadata.version}:${keys.version}` };
}

function keysFor(sources: IdentitySources, identity: string, url: string, now: Date): TrustedKeys | undefined {
  const source = freshSource(sources, url, now);
  const keys = readKeySet(source?.data);
  return source && keys?.length ? { identity, keys, version: source.version } : undefined;
}

function readKeySet(value: unknown): JsonWebKey[] | undefined {
  if (!isRecord(value) || !Array.isArray(value.keys) || value.keys.length > maxKeys) return undefined;
  const allowed = ["kty", "kid", "alg", "use", "key_ops", "crv", "x", "y", "n", "e"];
  const identifiers = new Set<string>();
  const keys = value.keys.flatMap((key) => {
    if (!isRecord(key) || typeof key.kty !== "string") return [];
    if (!(key.kty === "OKP" || key.kty === "EC" || key.kty === "RSA")) return [];
    if (key.kid !== undefined) {
      if (typeof key.kid !== "string" || !key.kid || identifiers.has(key.kid)) return [];
      identifiers.add(key.kid);
    }
    return [Object.fromEntries(Object.entries(key).filter(([field]) => allowed.includes(field))) as JsonWebKey];
  });
  return keys.length === value.keys.length ? keys : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseIpv4(address: string): IpAddress | undefined {
  const octets = address.split(".");
  if (octets.length !== 4 || octets.some((part) => !/^(?:0|[1-9]\d{0,2})$/.test(part) || Number(part) > 255)) {
    return undefined;
  }
  return { family: 4, value: octets.reduce((value, part) => (value << 8n) + BigInt(part), 0n) };
}

function parseIp(address: string): IpAddress | undefined {
  if (!address.includes(":")) return parseIpv4(address);
  let normalized = address.toLowerCase();
  if (normalized.includes(".")) {
    const lastColon = normalized.lastIndexOf(":");
    const mapped = parseIpv4(normalized.slice(lastColon + 1));
    if (!mapped) return undefined;
    normalized = `${normalized.slice(0, lastColon + 1)}${(mapped.value >> 16n).toString(16)}:${(mapped.value & 65535n).toString(16)}`;
  }
  const [head, tail, extra] = normalized.split("::");
  if (extra !== undefined) return undefined;
  const leading = head ? head.split(":") : [];
  const trailing = tail ? tail.split(":") : [];
  const missing = 8 - leading.length - trailing.length;
  if (tail === undefined ? missing !== 0 : missing < 1) return undefined;
  const words = [...leading, ...Array<string>(missing).fill("0"), ...trailing];
  if (words.some((word) => !/^[0-9a-f]{1,4}$/.test(word))) return undefined;
  return { family: 6, value: words.reduce((value, word) => (value << 16n) + BigInt(`0x${word}`), 0n) };
}

function parsePrefix(prefix: string): { ip: IpAddress; bits: number } | undefined {
  const [address, length, extra] = prefix.split("/");
  const ip = parseIp(address);
  if (!ip || extra !== undefined) return undefined;
  const width = ip.family === 4 ? 32 : 128;
  if (length !== undefined && !/^\d{1,3}$/.test(length)) return undefined;
  const bits = length === undefined ? width : Number(length);
  if (bits < 1 || bits > width) return undefined;
  return { ip, bits };
}

export function sourceAddress(address: string): IpAddress | undefined {
  const ip = parseIp(address);
  if (ip?.family === 6 && ip.value >> 32n === 65535n) {
    return { family: 4, value: ip.value & 4294967295n };
  }
  return ip;
}

export function connectingAddress(headers: Headers): string {
  if (headers.has("cf-worker")) return "";
  const connecting = headers.get("cf-connecting-ip") ?? "";
  const address = sourceAddress(connecting);
  if (!address) return "";
  // Cloudflare Overwrite Headers uses Class E pseudo IPv4 and separately supplies IPv6.
  if (address.family === 4 && address.value >> 28n === 15n) {
    const ipv6 = headers.get("cf-connecting-ipv6") ?? "";
    return sourceAddress(ipv6)?.family === 6 ? ipv6 : "";
  }
  return connecting;
}

function prefixesFromJson(data: unknown): string[] {
  return recognizedPrefixes(data) ?? [];
}

function recognizedPrefixes(data: unknown): string[] | undefined {
  const convert = (entries: unknown[]) => {
    const prefixes: string[] = [];
    for (const entry of entries) {
      if (typeof entry === "string") {
        prefixes.push(entry);
        continue;
      }
      if (!isRecord(entry)) return undefined;
      const prefixesByFamily = [entry.ipv4Prefix, entry.ipv6Prefix].filter((prefix) => prefix !== undefined);
      if (!prefixesByFamily.length || !prefixesByFamily.every((prefix) => typeof prefix === "string")) return undefined;
      prefixes.push(...prefixesByFamily);
    }
    return prefixes;
  };
  if (Array.isArray(data)) return convert(data);
  if (!isRecord(data)) return undefined;
  if (Array.isArray(data.prefixes)) return convert(data.prefixes);
  // Some vendor feeds use family-specific arrays instead of Google-style objects.
  const arrays = [data.ipv4, data.ipv6, data.ipv4_prefixes, data.ipv6_prefixes, data.ips].filter(Array.isArray);
  return arrays.length ? convert(arrays.flat()) : undefined;
}

function containsAddress(data: IdentitySource, source: string, address: IpAddress) {
  let index = prefixIndexes.get(source);
  if (!index || index.version !== data.version) {
    index = { version: data.version, ipv4: new Map(), ipv6: new Map() };
    for (const raw of prefixesFromJson(data.data).slice(0, maxPrefixes)) {
      const parsed = parsePrefix(raw);
      if (!parsed) continue;
      const { ip, bits } = parsed;
      const family = ip.family === 4 ? index.ipv4 : index.ipv6;
      const range = family.get(bits) ?? new Set();
      range.add(ip.value >> BigInt((ip.family === 4 ? 32 : 128) - bits));
      family.set(bits, range);
    }
    prefixIndexes.set(source, index);
  }
  const family = address.family === 4 ? index.ipv4 : index.ipv6;
  const width = address.family === 4 ? 32 : 128;
  for (const [bits, ranges] of family) {
    if (ranges.has(address.value >> BigInt(width - bits))) return true;
  }
  return false;
}

export function identityForNetwork(userAgent: string, ip: string, sources: IdentitySources, now = new Date()): NetworkIdentity | undefined {
  const bot = matchUserAgent(userAgent);
  if (!bot) return undefined;
  const address = sourceAddress(ip);
  if (!address) return { bot, level: "claim", method: "user-agent" };
  for (const network of bot.networks ?? []) {
    const source = freshSource(sources, network.url, now);
    if (!source || !containsAddress(source, network.url, address)) continue;
    // Distinct published product lists can overlap. The address then corroborates
    // the shared operator, with the product remaining a User-Agent claim.
    const overlaps = operatorBots.get(bot.operator)?.some((other) => other.id !== bot.id && other.networks?.some((candidate) => {
      if (candidate.scope !== "product" || candidate.url === network.url) return false;
      const candidateSource = freshSource(sources, candidate.url, now);
      return candidateSource && containsAddress(candidateSource, candidate.url, address);
    }));
    return { bot, level: overlaps ? "operator" : network.scope, method: "network", source: network.url, sourceVersion: source.version };
  }
  return { bot, level: "claim", method: "user-agent" };
}

function parseEmbeddedJson(body: string): unknown {
  try {
    return JSON.parse(body);
  } catch {
    for (const match of body.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi)) {
      const block = match[1].replace(/<[^>]*>/g, "").replace(/&quot;|&#(?:34|x22);/gi, '"').trim();
      try {
        const data: unknown = JSON.parse(block);
        if (isRecord(data) && Array.isArray(data.prefixes)) return data;
      } catch { /* Skip unrelated code examples. */ }
    }
    return undefined;
  }
}

function parseSail(body: string, service: string, now: Date): { prefixes: string[]; expiry: number } | undefined {
  const header = new Map<string, string>();
  const sections: { type: string; properties: Map<string, string> }[] = [];
  let current = header;
  let pending: [string, string] | undefined;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line) continue;
    if (pending) {
      pending[1] += ` ${line}`;
      if (!line.endsWith("]")) continue;
      current.set(...pending);
      pending = undefined;
      continue;
    }
    const section = /^\[\[(prefix_sets|services)\]\]$/.exec(line);
    if (section) {
      current = new Map();
      sections.push({ type: section[1], properties: current });
      continue;
    }
    const property = /^(\w+)\s*=\s*(.+)$/.exec(line);
    if (!property || current.has(property[1])) return undefined;
    const [, key, value] = property;
    if (value.startsWith("[") && !value.endsWith("]")) pending = [key, value];
    else current.set(key, value);
  }
  if (pending || header.get("schema") !== '"draft-kelley-webbotauth-sail-00"') return undefined;

  const ttl = Number(header.get("expires_after"));
  const explicitExpiry = Date.parse(header.get("expires") ?? "");
  const validExpiry = ttl > 0 ? now.getTime() + ttl * 1000 : explicitExpiry;
  if (!Number.isFinite(validExpiry) || validExpiry <= now.getTime()) return undefined;
  const expiry = Number.isFinite(explicitExpiry) ? Math.min(explicitExpiry, validExpiry) : validExpiry;
  if (expiry <= now.getTime()) return undefined;

  // This input profile is specific to the published dedicated Claude-Agent pool.
  // A topology change requires a review before treating the new pool as product-specific.
  const services = sections.filter(({ type }) => type === "services");
  if (services.length !== 1 || services[0].properties.get("name") !== JSON.stringify(service)) return undefined;
  const selected = services[0].properties;
  if (selected.get("exhaustive") !== "true") return undefined;
  const array = (value: string | undefined): string[] => {
    const decoded: unknown = JSON.parse((value ?? "[]").replace(/,\s*]/g, "]"));
    if (!Array.isArray(decoded) || !decoded.every((entry) => typeof entry === "string")) throw new Error("Invalid SAIL array");
    return decoded;
  };
  const sets = sections.filter(({ type }) => type === "prefix_sets");
  const refs = array(selected.get("prefix_sets"));
  if (sets.length !== refs.length || refs.some((name) =>
    sets.filter(({ properties }) => properties.get("name") === JSON.stringify(name)).length !== 1,
  )) return undefined;
  if (sets.some(({ properties }) => properties.get("exclusive") !== "true")) return undefined;
  const prefixes = [selected, ...sets.map(({ properties }) => properties)].flatMap((properties) => [
    ...array(properties.get("ipv4_prefixes")),
    ...array(properties.get("ipv6_prefixes")),
  ]);
  return { prefixes, expiry };
}

async function readBody(response: Response): Promise<string> {
  if (Number(response.headers.get("content-length")) > maxSourceBytes) throw new Error("Oversized identity source");
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  const chunks: string[] = [];
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxSourceBytes) throw new Error("Oversized identity source");
      chunks.push(decoder.decode(value, { stream: true }));
    }
    return chunks.join("") + decoder.decode();
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
}

function responseExpiry(response: Response, now: Date, fallback: number): number {
  const cache = response.headers.get("cache-control") ?? "";
  const age = Number(response.headers.get("age") ?? "0");
  const seconds = /(?:^|,)\s*max-age\s*=\s*"?(\d+)/i.exec(cache)?.[1];
  if (seconds === undefined) return now.getTime() + fallback;
  return now.getTime() + Math.min(fallback, Math.max(0, Number(seconds) - age) * 1000);
}

async function refreshSource(url: string, profile: SourceProfile, fetchSource: typeof fetch, now: Date): Promise<IdentitySource | undefined> {
  const response = await fetchSource(url, {
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return undefined;
  const body = await readBody(response);
  let expires = now.getTime() + 3 * day;
  let data: unknown;
  if (profile.format === "key-set") {
    const keys = readKeySet(JSON.parse(body));
    if (!keys) return undefined;
    data = { keys };
    expires = responseExpiry(response, now, day);
  } else if (profile.format === "poppy-metadata") {
    const metadata: unknown = JSON.parse(body);
    if (!isRecord(metadata) || typeof metadata.client_id !== "string"
      || typeof metadata.jwks_uri !== "string") return undefined;
    data = { client_id: metadata.client_id, jwks_uri: metadata.jwks_uri };
    expires = responseExpiry(response, now, day);
  } else {
    const sail = profile.format === "sail" ? parseSail(body, profile.selector ?? "", now) : undefined;
    if (profile.format === "sail" && !sail) return undefined;
    const decoded: unknown = profile.format === "html-json" ? parseEmbeddedJson(body) :
      profile.format === "json-network" ? JSON.parse(body) : undefined;
    const prefixes = sail?.prefixes ?? recognizedPrefixes(decoded);
    if (!prefixes || prefixes.length > maxPrefixes || prefixes.some((prefix) => !parsePrefix(prefix))) return undefined;
    if (sail) expires = Math.min(expires, sail.expiry);
    data = { prefixes };
  }
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body)));
  return {
    fetchedAt: now.toISOString(),
    expiresAt: new Date(expires).toISOString(),
    version: Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join(""),
    data,
  };
}

/** Refresh only fixed, reviewed publisher URLs. Request-supplied identities never trigger a fetch. */
export async function refreshIdentitySources(
  previous: IdentitySources,
  options: { fetch?: typeof fetch; now?: Date; mode?: "all" | "sail" | "keys" | "short" } = {},
): Promise<IdentitySources> {
  const { fetch: fetchSource = fetch, now = new Date(), mode = "all" } = options;
  const next: IdentitySources = {};
  for (const [url, data] of Object.entries(previous)) {
    if (sourceProfiles.has(url)) next[url] = data;
  }
  const profiles = [...sourceProfiles].filter(([, { format }]) =>
    mode === "all" || (mode !== "keys" && format === "sail")
    || (mode !== "sail" && (format === "key-set" || format === "poppy-metadata")),
  );
  for (let offset = 0; offset < profiles.length; offset += 5) {
    await Promise.all(profiles.slice(offset, offset + 5).map(async ([url, profile]) => {
      try {
        const source = await refreshSource(url, profile, fetchSource, now);
        if (source) next[url] = source;
      } catch { /* The previous version remains usable only until its own expiry. */ }
    }));
  }
  return next;
}
