export interface TrustedKeys {
  identity: string;
  keys: JsonWebKey[];
  version: string;
}

export type KeyLookup = (id: string) => Promise<TrustedKeys | undefined>;
type Status = "absent" | "valid" | "invalid" | "unavailable";

interface SignatureResult {
  status: Status;
  reason?: "version" | "key-source" | "unsupported" | "malformed" | "signature";
  identity?: string;
  keyFingerprint?: string;
  keyVersion?: string;
}

export interface WbaResult extends SignatureResult {
  covered?: string[];
  targetBound?: boolean;
}

export interface PoppyResult extends SignatureResult {
  version?: string;
  // These values are for in-process replay/session checks only. Persist keyed digests.
  replay?: { client: string; jti: string; expiresAt: number };
  session?: { client: string; id: string; subject: string };
}

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });
const MAX_HEADER = 12_288;
const MAX_WBA_AGE = 86_400;
const SESSION_AGE = 60;
const CLOCK_SKEW = 5;
const KEY_NAME = /^[a-z*][a-z0-9_.*-]*$/;
const URL_SAFE = /^[A-Za-z0-9_-]+$/;
const PRIVATE_MEMBERS = ["d", "p", "q", "dp", "dq", "qi", "oth", "k"];

class UnsupportedComponent extends Error {}

function base64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function decodeBase64Url(text: string): Uint8Array<ArrayBuffer> {
  if (!URL_SAFE.test(text) || text.length % 4 === 1) throw new Error("Malformed base64url");
  return Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0));
}

function jsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function publicJwk(value: unknown): value is JsonWebKey {
  return jsonObject(value) && !PRIVATE_MEMBERS.some((member) => member in value);
}

function jwkFields(key: JsonWebKey): Record<string, string> | undefined {
  if (key.kty === "OKP" && key.crv && key.x) return { crv: key.crv, kty: key.kty, x: key.x };
  if (key.kty === "EC" && key.crv && key.x && key.y) return { crv: key.crv, kty: key.kty, x: key.x, y: key.y };
  if (key.kty === "RSA" && key.e && key.n) return { e: key.e, kty: key.kty, n: key.n };
  return undefined;
}

async function thumbprint(key: JsonWebKey): Promise<string | undefined> {
  const fields = jwkFields(key);
  if (!fields || !Object.values(fields).every((value) => typeof value === "string")) return undefined;
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(JSON.stringify(fields)));
  return base64Url(new Uint8Array(digest));
}

async function selectKey(keys: JsonWebKey[], id: string, byThumbprint: boolean) {
  for (const key of keys.slice(0, 64)) {
    if (!publicJwk(key)) continue;
    const kid = (key as JsonWebKey & { kid?: string }).kid;
    if (!byThumbprint && kid && kid !== id) continue;
    const fingerprint = await thumbprint(key);
    if (fingerprint && (byThumbprint || !kid ? fingerprint === id : kid === id)) return { key, fingerprint };
  }
  return undefined;
}

interface Algorithm {
  import: AlgorithmIdentifier | RsaHashedImportParams | EcKeyImportParams;
  verify: AlgorithmIdentifier | RsaPssParams | EcdsaParams;
  kty: string;
  crv?: string;
}

const ALGORITHMS: Record<string, Algorithm> = {
  ed25519: { import: "Ed25519", verify: "Ed25519", kty: "OKP", crv: "Ed25519" },
  "ecdsa-p256-sha256": {
    import: { name: "ECDSA", namedCurve: "P-256" },
    verify: { name: "ECDSA", hash: "SHA-256" },
    kty: "EC",
    crv: "P-256",
  },
  "ecdsa-p384-sha384": {
    import: { name: "ECDSA", namedCurve: "P-384" },
    verify: { name: "ECDSA", hash: "SHA-384" },
    kty: "EC",
    crv: "P-384",
  },
  "rsa-pss-sha512": {
    import: { name: "RSA-PSS", hash: "SHA-512" },
    verify: { name: "RSA-PSS", saltLength: 64 },
    kty: "RSA",
  },
  "rsa-pss-sha384": {
    import: { name: "RSA-PSS", hash: "SHA-384" },
    verify: { name: "RSA-PSS", saltLength: 48 },
    kty: "RSA",
  },
  "rsa-v1_5-sha256": {
    import: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    verify: "RSASSA-PKCS1-v1_5",
    kty: "RSA",
  },
};

function inferWbaAlgorithm(key: JsonWebKey): string {
  if (key.kty === "OKP" && key.crv === "Ed25519") return "ed25519";
  if (key.kty === "EC" && key.crv === "P-256") return "ecdsa-p256-sha256";
  if (key.kty === "EC" && key.crv === "P-384") return "ecdsa-p384-sha384";
  if (key.kty === "RSA" && key.alg === "RS256") return "rsa-v1_5-sha256";
  if (key.kty === "RSA" && key.alg === "PS512") return "rsa-pss-sha512";
  return "";
}

async function verifySignature(algorithm: Algorithm, key: JsonWebKey, proof: Uint8Array<ArrayBuffer>, base: string) {
  if (algorithm.kty !== key.kty || (algorithm.crv && algorithm.crv !== key.crv)) return false;
  const publicKey = await crypto.subtle.importKey("jwk", key, algorithm.import, false, ["verify"]);
  return crypto.subtle.verify(algorithm.verify, publicKey, proof, encoder.encode(base));
}

// Parse the Structured Fields subset used by the two supported WBA profiles.
function sections(value: string, delimiter: string): string[] {
  const result: string[] = [];
  let start = 0;
  let quoted = false;
  let depth = 0;
  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (quoted && char === "\\") {
      index++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (!quoted && char === "(") {
      depth++;
    } else if (!quoted && char === ")") {
      if (--depth < 0) throw new Error("Malformed field");
    } else if (!quoted && depth === 0 && char === delimiter) {
      result.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }
  if (quoted || depth !== 0) throw new Error("Malformed field");
  result.push(value.slice(start).trim());
  return result;
}

function dictionary(raw: string): Map<string, string> {
  const parsed = new Map<string, string>();
  for (const entry of sections(raw, ",")) {
    const equals = entry.indexOf("=");
    const key = entry.slice(0, equals).trim();
    if (equals < 1 || !KEY_NAME.test(key) || parsed.has(key)) throw new Error("Malformed dictionary");
    parsed.set(key, entry.slice(equals + 1).trim());
  }
  if (parsed.size > 4) throw new UnsupportedComponent();
  return parsed;
}

function sfString(value: string): string {
  if (!/^"(?:[\x20-\x21\x23-\x5b\x5d-\x7e]|\\["\\])*"$/.test(value)) throw new Error("Malformed string");
  return value.slice(1, -1).replace(/\\(["\\])/g, "$1");
}

function parameters(value: string) {
  const parsed = new Map<string, string | number | boolean>();
  let serialized = "";
  if (!value) return { parsed, serialized };
  if (!value.startsWith(";")) throw new Error("Malformed parameters");
  for (const param of sections(value.slice(1), ";")) {
    const equals = param.indexOf("=");
    const name = equals < 0 ? param : param.slice(0, equals);
    const item = equals < 0 ? "?1" : param.slice(equals + 1);
    if (!KEY_NAME.test(name) || parsed.has(name)) throw new Error("Malformed parameter");
    if (/^-?\d{1,15}$/.test(item)) {
      const number = Number(item);
      parsed.set(name, number);
      serialized += `;${name}=${number}`;
    } else if (item.startsWith('"')) {
      const string = sfString(item);
      parsed.set(name, string);
      serialized += `;${name}=${JSON.stringify(string)}`;
    } else if (item === "?1" || item === "?0") {
      parsed.set(name, item === "?1");
      serialized += item === "?1" ? `;${name}` : `;${name}=?0`;
    } else {
      throw new UnsupportedComponent();
    }
  }
  return { parsed, serialized };
}

interface Component {
  name: string;
  params: ReturnType<typeof parameters>;
  identifier: string;
}

function signatureInput(input: string) {
  const match = /^\((.*)\)(.*)$/.exec(input);
  if (!match) throw new Error("Malformed signature input");
  const components: Component[] = [];
  const identifiers = new Set<string>();
  for (const item of sections(match[1], " ").filter(Boolean)) {
    const [quotedName, ...rawParams] = sections(item, ";");
    const name = sfString(quotedName);
    const params = parameters(rawParams.length ? `;${rawParams.join(";")}` : "");
    const identifier = `${JSON.stringify(name)}${params.serialized}`;
    if (identifiers.has(identifier)) throw new Error("Duplicate component");
    identifiers.add(identifier);
    components.push({ name, params, identifier });
  }
  if (components.length > 16) throw new UnsupportedComponent();
  const params = parameters(match[2]);
  return {
    components,
    params: params.parsed,
    serialized: `(${[...identifiers].join(" ")})${params.serialized}`,
  };
}

function httpsUrl(value: string): URL | undefined {
  if (!/^https:\/\//i.test(value) || /[\s\\]/.test(value)) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.hash ? url : undefined;
  } catch {
    return undefined;
  }
}

function signedComponent(request: Request, url: URL, component: Component, label: string, agent: string) {
  const { name, params } = component;
  if (name === "signature-agent" && params.parsed.size === 1 && params.parsed.get("key") === label) {
    return agent;
  }
  if (params.parsed.size) throw new UnsupportedComponent();
  switch (name) {
    case "@method": return request.method;
    case "@authority": return url.host;
    case "@scheme": return url.protocol.slice(0, -1);
    case "@target-uri": return `${url.origin}${url.pathname}${url.search}`;
    case "@request-target": return url.pathname + url.search;
    case "@path": return url.pathname;
    case "@query": return url.search || "?";
  }
  if (!/^[!#$%&'*+.^_`|~0-9a-z-]+$/.test(name)) throw new UnsupportedComponent();
  const value = request.headers.get(name);
  if (value === null) throw new Error("Missing signed field");
  return value.trim();
}

async function verifyWbaLabel(
  request: Request, label: string, input: string, wireProof: string, agent: string,
  legacy: boolean, lookup: KeyLookup, now: number,
): Promise<WbaResult> {
  const { components, params, serialized } = signatureInput(input);
  const covered = [...new Set(components.map(({ name }) => name))];
  const bindsSigner = components.some(({ name, params: componentParams }) => (
    name === "signature-agent" && (legacy
      ? componentParams.parsed.size === 0
      : componentParams.parsed.size === 1 && componentParams.parsed.get("key") === label)
  ));
  const created = params.get("created");
  const expires = params.get("expires");
  const keyid = params.get("keyid");
  const signer = httpsUrl(sfString(agent));
  const url = httpsUrl(request.url);
  if (!bindsSigner || (!covered.includes("@authority") && !covered.includes("@target-uri")) ||
      params.get("tag") !== "web-bot-auth" || typeof created !== "number" || typeof expires !== "number" ||
      created > now + CLOCK_SKEW || expires <= now || expires <= created || expires - created > MAX_WBA_AGE ||
      typeof keyid !== "string" || keyid.length !== 43 || !URL_SAFE.test(keyid) || !signer || !url) {
    return { status: "invalid", reason: "malformed" };
  }
  if (!/^:[A-Za-z0-9+/]+={0,2}:$/.test(wireProof)) return { status: "invalid", reason: "malformed" };

  const signerId = signer.pathname === "/" && !signer.search ? signer.origin : signer.href;
  const trusted = await lookup(signerId).catch(() => undefined);
  const selected = trusted && await selectKey(trusted.keys, keyid, true);
  if (!trusted || !selected) return { status: "unavailable", reason: "key-source" };
  const name = params.get("alg") ?? inferWbaAlgorithm(selected.key);
  const algorithm = typeof name === "string" && Object.hasOwn(ALGORITHMS, name) ? ALGORITHMS[name] : undefined;
  if (!algorithm) return { status: "unavailable", reason: "unsupported" };

  const lines = components.map((component) => (
    `${component.identifier}: ${signedComponent(request, url, component, label, agent)}`
  ));
  lines.push(`"@signature-params": ${serialized}`);
  const proof = Uint8Array.from(atob(wireProof.slice(1, -1)), (char) => char.charCodeAt(0));
  if (!await verifySignature(algorithm, selected.key, proof, lines.join("\n"))) {
    return { status: "invalid", reason: "signature" };
  }
  const targetBound = covered.includes("@method") && (covered.includes("@target-uri") || (
    covered.includes("@authority") && (covered.includes("@request-target") ||
      (covered.includes("@path") && (!url.search || covered.includes("@query"))))
  ));
  return {
    status: "valid", identity: trusted.identity, keyVersion: trusted.version,
    keyFingerprint: selected.fingerprint, covered, targetBound,
  };
}

export async function verifyWba(request: Request, lookup: KeyLookup, now = new Date()): Promise<WbaResult> {
  const agentHeader = request.headers.get("Signature-Agent");
  const inputHeader = request.headers.get("Signature-Input");
  const signatureHeader = request.headers.get("Signature");
  if (agentHeader === null && !inputHeader?.includes("web-bot-auth")) return { status: "absent" };
  if (!agentHeader || !inputHeader || !signatureHeader ||
      Math.max(agentHeader.length, inputHeader.length, signatureHeader.length) > MAX_HEADER) {
    return { status: "invalid", reason: "malformed" };
  }

  try {
    const legacy = agentHeader.startsWith('"');
    const agents = legacy ? undefined : dictionary(agentHeader);
    const inputs = dictionary(inputHeader);
    const signatures = dictionary(signatureHeader);
    const results: WbaResult[] = [];
    for (const [label, input] of inputs) {
      const agent = agents ? agents.get(label) : agentHeader;
      const signature = signatures.get(label);
      if (!agent || !signature || !input.includes("web-bot-auth")) continue;
      try {
        results.push(await verifyWbaLabel(request, label, input, signature, agent, legacy, lookup, now.getTime() / 1000));
      } catch (error) {
        results.push(error instanceof UnsupportedComponent
          ? { status: "unavailable", reason: "unsupported" }
          : { status: "invalid", reason: "malformed" });
      }
    }
    const valid = results.filter(({ status }) => status === "valid");
    if (new Set(valid.map(({ identity }) => identity)).size > 1) {
      return { status: "unavailable", reason: "unsupported" };
    }
    return valid.find(({ targetBound, covered }) => targetBound && covered?.includes("poppy-session")) ??
      valid.find(({ targetBound }) => targetBound) ?? valid[0] ??
      results.find(({ status }) => status === "unavailable") ?? { status: "invalid", reason: "signature" };
  } catch (error) {
    return error instanceof UnsupportedComponent
      ? { status: "unavailable", reason: "unsupported" }
      : { status: "invalid", reason: "malformed" };
  }
}

function jwt(token: string) {
  const parts = token.split(".");
  if (parts.length !== 3 || token.length > MAX_HEADER) throw new Error("Malformed JWT");
  const header: unknown = JSON.parse(decoder.decode(decodeBase64Url(parts[0])));
  const claims: unknown = JSON.parse(decoder.decode(decodeBase64Url(parts[1])));
  if (!jsonObject(header) || !jsonObject(claims) || "crit" in header || "b64" in header) {
    throw new Error("Unsupported JWT header or claims");
  }
  return { header, claims, data: `${parts[0]}.${parts[1]}`, proof: decodeBase64Url(parts[2]) };
}

function shortText(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 256;
}

function seconds(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}

export async function verifyPoppy(request: Request, lookup: KeyLookup, now = new Date()): Promise<PoppyResult> {
  const headerValue = request.headers.get("Poppy-Session");
  if (headerValue === null) return { status: "absent" };
  const version = request.headers.get("Poppy-Version");
  if (!version || !/^1\.(0|[1-9][0-9]{0,5})$/.test(version)) {
    return { status: "unavailable", reason: "version" };
  }
  const invalid: PoppyResult = { status: "invalid", reason: "malformed", version };
  if (request.headers.has("Authorization")) return invalid;

  try {
    const session = jwt(headerValue);
    const { iss, aud, sid, sub, htm, htu, iat, jti } = session.claims;
    const current = Math.floor(now.getTime() / 1000);
    const url = httpsUrl(request.url);
    const target = typeof htu === "string" && httpsUrl(htu);
    if (!url || !target || target.search || htu.includes("?") ||
        target.origin + target.pathname !== url.origin + url.pathname ||
        aud !== url.origin || htm !== request.method ||
        session.header.typ !== "poppy-session+jwt" || session.header.alg !== "ES256" ||
        typeof session.header.poppy_dlg !== "string" || "ath" in session.claims ||
        typeof iss !== "string" || !httpsUrl(iss) || !shortText(sid) || !URL_SAFE.test(sid) ||
        !shortText(sub) || !shortText(jti) || !seconds(iat) || iat > current + CLOCK_SKEW ||
        current - iat > SESSION_AGE) return invalid;

    const delegation = jwt(session.header.poppy_dlg);
    const { iat: delegatedAt, exp, cnf } = delegation.claims;
    const { kid, alg } = delegation.header;
    if (delegation.header.typ !== "poppy-delegation+jwt" || (alg !== "ES256" && alg !== "PS384") ||
        !shortText(kid) || delegation.claims.iss !== iss || !shortText(delegation.claims.jti) ||
        !seconds(delegatedAt) || !seconds(exp) || delegatedAt > iat || exp <= current ||
        exp <= delegatedAt || exp - delegatedAt > MAX_WBA_AGE || iat >= exp ||
        !jsonObject(cnf) || !publicJwk(cnf.jwk)) return invalid;

    const trusted = await lookup(iss).catch(() => undefined);
    const selected = trusted && await selectKey(trusted.keys, kid, false);
    if (!trusted || !selected) return { status: "unavailable", reason: "key-source", version };
    const delegationAlgorithm = ALGORITHMS[alg === "ES256" ? "ecdsa-p256-sha256" : "rsa-pss-sha384"];
    if (!await verifySignature(delegationAlgorithm, selected.key, delegation.proof, delegation.data)) return invalid;

    const delegatedFingerprint = await thumbprint(cnf.jwk);
    if (!delegatedFingerprint || delegatedFingerprint !== session.header.kid ||
        !await verifySignature(ALGORITHMS["ecdsa-p256-sha256"], cnf.jwk, session.proof, session.data)) return invalid;
    // Publish the operator key fingerprint, never the per-user delegation fingerprint.
    return {
      status: "valid", version, identity: trusted.identity, keyVersion: trusted.version,
      keyFingerprint: selected.fingerprint,
      replay: { client: iss, jti, expiresAt: Math.min(exp, iat + SESSION_AGE + 1) },
      session: { client: iss, id: sid, subject: sub },
    };
  } catch {
    return invalid;
  }
}
