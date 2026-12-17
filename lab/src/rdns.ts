import { sourceAddress, type Bot } from "./identity.ts";

const dnsEndpoint = "https://cloudflare-dns.com/dns-query";
const timeoutMs = 1_200;
const maxReplyBytes = 16_384;
const hostLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

type RecordType = 1 | 12 | 28;
type DnsEntry = { name: string; type: RecordType; data: string };

function hostname(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 254) return undefined;
  const dnsName = value.toLowerCase().replace(/\.$/, "");
  if (!dnsName.includes(".") || !dnsName.split(".").every((label) => hostLabel.test(label))) return undefined;
  return dnsName;
}

function reverseName(address: NonNullable<ReturnType<typeof sourceAddress>>) {
  const { family, value } = address;
  if (family === 4) {
    const octets = [0n, 8n, 16n, 24n].map((shift) => (value >> shift) & 255n);
    return `${octets.join(".")}.in-addr.arpa`;
  }
  const nibbles = [...value.toString(16).padStart(32, "0")].reverse().join(".");
  return `${nibbles}.ip6.arpa`;
}

async function boundedJson(response: Response): Promise<unknown> {
  if (Number(response.headers.get("content-length")) > maxReplyBytes || !response.body) return undefined;
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) return JSON.parse(body + decoder.decode());
      size += part.value.byteLength;
      if (size > maxReplyBytes) {
        await reader.cancel();
        return undefined;
      }
      body += decoder.decode(part.value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function resolve(
  request: typeof fetch, name: string, type: RecordType, signal: AbortSignal,
): Promise<DnsEntry[]> {
  const url = new URL(dnsEndpoint);
  url.searchParams.set("name", name);
  url.searchParams.set("type", String(type));
  const response = await request(url, {
    headers: { Accept: "application/dns-json" },
    redirect: "error",
    signal,
  });
  if (!response.ok || response.redirected) return [];
  const value = await boundedJson(response);
  if (!object(value) || value.Status !== 0 || value.TC !== false || !Array.isArray(value.Question)
      || value.Question.length !== 1 || !Array.isArray(value.Answer) || value.Answer.length > 32) return [];
  const question: unknown = value.Question[0];
  if (!object(question) || hostname(question.name) !== name || question.type !== type) return [];
  return value.Answer.filter((answer: unknown): answer is DnsEntry => (
    object(answer) && hostname(answer.name) === name && answer.type === type && typeof answer.data === "string"
  ));
}

async function sourceVersion(bot: Bot, suffixes: string[], now: Date) {
  const profile = JSON.stringify(["fcrdns-v1", dnsEndpoint, bot.id, suffixes, now.toISOString().slice(0, 10)]);
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(profile));
  return `fcrdns-v1:${Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

/** Return request-local evidence after matching a vetted PTR and its direct forward record. */
export async function verifyReverseDns(
  bot: Bot, ip: string, request: typeof fetch = fetch, now = new Date(),
): Promise<{ sourceVersion: string } | undefined> {
  if (ip.length > 45) return undefined;
  const address = sourceAddress(ip);
  const suffixes = [...new Set(bot.rdns?.map(hostname).filter((value) => value !== undefined))].sort();
  if (!address || suffixes.length === 0) return undefined;
  try {
    const signal = AbortSignal.timeout(timeoutMs);
    const reverse = await resolve(request, reverseName(address), 12, signal);
    const names = new Set(reverse.map(({ data }) => hostname(data)).filter((name) => name &&
      suffixes.some((suffix) => name === suffix || name.endsWith(`.${suffix}`))));
    if (names.size !== 1) return undefined;
    const [name] = names;
    if (!name) return undefined;

    const forward = await resolve(request, name, address.family === 4 ? 1 : 28, signal);
    const confirmed = forward.some(({ data }) => {
      if (data.includes(":") !== (address.family === 6)) return false;
      const ip = sourceAddress(data);
      return ip?.family === address.family && ip.value === address.value;
    });
    return confirmed ? { sourceVersion: await sourceVersion(bot, suffixes, now) } : undefined;
  } catch {
    return undefined;
  }
}
