import {
  currentSlot, effectiveRule, escapeHtml, getPolicy, hosts, html, isExperimentHost, isWarm,
  labHost, sha256, wafControl, wafPath, warmupSlots, type Host, type Policy, type Probe,
} from "./experiments.ts";
import {
  connectingAddress, hasFreshIdentitySource, identityForNetwork, matchUserAgent, poppyKeys,
  refreshIdentitySources, registry, wbaKeys, type IdentitySources,
} from "./identity.ts";
import { livePolicy, publishSnapshot } from "./report.ts";
import { verifyReverseDns } from "./rdns.ts";
import { verifyPoppy, verifyWba } from "./signatures.ts";
import { coverageGapKey, persistEvent, rememberSession, utcDay, type Env, type EventRow } from "./storage.ts";

const poppyDiscovery = "/.well-known/poppy.json";
const poppyApi = "/poppy/openapi.json";
const poppyResults = "/poppy/results";
const origin = `https://${labHost}`;
const sourceKey = "official-identity-sources";
const publicCors = { "Access-Control-Allow-Origin": "*" };
const noCache = { "Cache-Control": "no-store" };
const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
type Identity = { id: string | null; level: string; version?: string };
type ProbeCheck = { host?: string; round_id?: string; robots_sha256?: string; receipts?: string[] };

function json(value: unknown, status = 200, headers: HeadersInit = noCache) {
  return Response.json(value, { status, headers });
}

function asText(value: string, status = 200, headers: HeadersInit = noCache) {
  return new Response(value, { status, headers });
}

function notFound() {
  return asText("Not found", 404);
}

async function secretMatches(actual: string | null, secret: string | undefined) {
  if (!actual || !secret || actual.length > 1024) return false;
  const [given, expected] = await Promise.all([sha256(actual), sha256(secret)]);
  let mismatch = 0;
  for (let index = 0; index < given.length; index++) mismatch |= given.charCodeAt(index) ^ expected.charCodeAt(index);
  return mismatch === 0;
}

async function readObject<T>(request: Request, limit = 24_576): Promise<T | null> {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let body = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    const parsed: unknown = JSON.parse(body + decoder.decode());
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as T : null;
  } catch {
    return null;
  }
}

const sourceCache = new WeakMap<Env["SNAPSHOTS"], { expiresAt: number; value: IdentitySources }>();

async function sourcesFor(env: Env, now: Date) {
  const cached = sourceCache.get(env.SNAPSHOTS);
  if (cached && cached.expiresAt > now.getTime()) return cached.value;
  const value = await env.SNAPSHOTS.get<IdentitySources>(sourceKey, "json") ?? {};
  sourceCache.set(env.SNAPSHOTS, { expiresAt: now.getTime() + 60_000, value });
  return value;
}

function requestIdentity(
  network: ReturnType<typeof identityForNetwork>,
  wba: Awaited<ReturnType<typeof verifyWba>>,
  poppy: Awaited<ReturnType<typeof verifyPoppy>>,
  dns?: Awaited<ReturnType<typeof verifyReverseDns>>,
): Identity {
  const strong = [
    poppy.status === "valid" && poppy.identity
      ? { id: poppy.identity, level: "poppy-request", version: poppy.keyVersion } : undefined,
    wba.status === "valid" && wba.identity && wba.targetBound
      ? { id: wba.identity, level: "wba-target", version: wba.keyVersion } : undefined,
    network?.level === "product"
      ? { id: network.bot.id, level: "product-network", version: network.sourceVersion } : undefined,
    dns && network ? { id: network.bot.id, level: "product-dns", version: dns.sourceVersion } : undefined,
  ].filter((value) => value !== undefined);
  if (new Set(strong.map(({ id }) => id)).size > 1
    || (strong.length && wba.status === "valid" && wba.identity && wba.identity !== strong[0].id)) {
    return { id: null, level: "conflict" };
  }
  if (strong[0]) return strong[0];
  if (wba.status === "valid" && wba.identity) {
    return { id: wba.identity, level: "wba-signer", version: wba.keyVersion };
  }
  if (network) return { id: network.bot.id, level: network.level === "operator" ? "operator-network" : "claim",
    version: network.sourceVersion };
  return { id: null, level: "unknown" };
}

async function observe(
  request: Request,
  env: Env,
  now: Date,
  options: {
    kind: string;
    synthetic: boolean;
    status: number;
    policy?: Policy;
    probe?: Probe;
  },
) {
  const { kind, synthetic, policy, probe } = options;
  const ua = (request.headers.get("user-agent") ?? "").slice(0, 2048);
  const hasWba = request.headers.has("signature-agent") || request.headers.has("signature")
    || request.headers.has("signature-input");
  const hasPoppy = request.headers.has("poppy-session") || request.headers.has("poppy-version");
  if (!synthetic && !hasWba && !hasPoppy && !matchUserAgent(ua) && !kind.startsWith("poppy")) {
    return { status: options.status, receipt: null, poppyError: null };
  }
  const sources = synthetic && !hasWba && !hasPoppy ? {} : await sourcesFor(env, now);
  const [wba, initialPoppy] = await Promise.all([
    verifyWba(request, async (signer) => wbaKeys(sources, signer, now), now),
    verifyPoppy(request, async (client) => poppyKeys(sources, client, now), now),
  ]);
  const poppy = { ...initialPoppy };
  if (poppy.status === "valid") {
    if (!env.LAB_REPLAY_SECRET || !poppy.replay || !poppy.session) poppy.status = "unavailable";
    else if (!await rememberSession(env, env.LAB_REPLAY_SECRET, poppy.session, poppy.replay, now)) {
      poppy.status = "invalid";
    }
  }
  const ip = connectingAddress(request.headers);
  const network = identityForNetwork(ua, ip, sources, now);
  const dns = !synthetic && network?.level === "claim" && network.bot.rdns?.length
    ? await verifyReverseDns(network.bot, ip, fetch, now) : undefined;
  const identity = requestIdentity(network, wba, poppy, dns);
  const poppyError = kind === "poppy-results" && (poppy.status !== "valid"
    || request.headers.has("authorization") || request.method !== "GET"
    || (wba.status === "valid" && (!wba.covered?.includes("poppy-session") || identity.level === "conflict")))
    ? poppy.reason === "version" ? "version_unsupported" : "invalid_session" : null;
  const status = poppyError ? 400 : options.status;
  const id = crypto.randomUUID();
  const event: EventRow = {
    id, observed_at: now.toISOString(), slot: currentSlot(now), host: new URL(request.url).hostname,
    round_id: policy?.id ?? null, kind, arm: probe?.arm ?? null, probe_id: probe?.id ?? null,
    method: request.method, status, rule: policy && probe ? effectiveRule(policy, probe, identity.id) : null,
    bot_id: identity.id, identity: identity.level, source_version: identity.version ?? null,
    wba: wba.status, poppy: poppy.status, wba_key: wba.status === "valid" ? wba.keyFingerprint ?? null : null,
    poppy_key: poppy.status === "valid" ? poppy.keyFingerprint ?? null : null,
    poppy_version: poppy.version ?? null, covered: wba.covered?.join(",") ?? null, synthetic: Number(synthetic),
  };
  await persistEvent(env, event);
  return { status, poppyError, receipt: synthetic ? id : null };
}

async function activated(env: Env, policy: Policy) {
  if (!livePolicy(env, policy)) return null;
  return env.DB.prepare("SELECT started_at FROM lab_rounds WHERE id = ?").bind(policy.id)
    .first<{ started_at: string }>();
}

function trackedResponse(
  request: Request, body: string, status: number, contentType: string, receipt: string | null,
  headers: Record<string, string> = {},
) {
  return asText(request.method === "HEAD" ? "" : body, status, {
    ...noCache, "Content-Type": contentType, ...headers, ...(receipt ? { "X-Lab-Receipt": receipt } : {}),
  });
}

async function experiment(
  request: Request, env: Env, url: URL, host: Host, synthetic: boolean, now: Date,
) {
  const policy = await getPolicy(host, env.LAB_ROUND_VERSION);
  if (url.pathname === "/robots.txt") {
    const { receipt } = await observe(request, env, now, { kind: "robots", synthetic, status: 200, policy });
    return trackedResponse(request, policy.robots, 200, "text/plain; charset=utf-8", receipt);
  }
  if (url.search) return notFound();
  const start = await activated(env, policy);
  if (url.pathname === "/") {
    const links = [...policy.probes].sort(([, a], [, b]) => a.id.localeCompare(b.id));
    const list = start
      ? "<p>Read a field note from this round.</p><ul>"
        + links.map(([path, probe]) => `<li><a href="${path}">${escapeHtml(probe.title)} · ${probe.id.slice(0, 6)}</a></li>`).join("")
        + "</ul>"
      : "<p>Test pages open once this policy passes the public checks.</p>";
    const { receipt } = await observe(request, env, now, { kind: "entry", synthetic, status: 200, policy });
    return trackedResponse(request, html(`${policy.kind} experiment`, list), 200, "text/html; charset=utf-8", receipt);
  }
  const probe = policy.probes.get(url.pathname);
  if (!probe || (!start && !synthetic)) return notFound();
  const { receipt } = await observe(request, env, now, { kind: "probe", synthetic, status: 200, policy, probe });
  return trackedResponse(request, html(probe.title, `<p>${escapeHtml(probe.copy)}</p>`),
    200, "text/html; charset=utf-8", receipt, { "X-Robots-Tag": "noindex" });
}

const discovery = {
  protocol_version: "1.0",
  organization: { name: "Crawler Policy Lab", domain: labHost },
  auth: { disabled: true },
  web: {},
  apis: [{ type: "openapi", url: origin + poppyApi, description: "Read current public crawler study results" }],
};

const openapi = {
  openapi: "3.1.0",
  info: { title: "Crawler Policy Lab", version: "1.0" },
  servers: [{ url: origin }],
  paths: {
    [poppyResults]: { get: {
      operationId: "readStudyResults",
      summary: "Read the latest public crawler study snapshot",
      parameters: [
        { name: "Poppy-Session", in: "header", required: true, schema: { type: "string" } },
        { name: "Poppy-Version", in: "header", required: true, schema: { type: "string", pattern: "^1\\.[0-9]+$" } },
      ],
      responses: { "200": { description: "Public crawler study results" }, "400": { description: "Invalid session" } },
    } },
  },
};

const csvFields = ["id", "observed_at", "host", "round_id", "bot_id", "kind", "arm",
  "probe_id", "method", "status", "count", "rule", "identity", "source_version",
  "wba", "poppy", "wba_key", "poppy_key", "poppy_version", "covered", "confirmed"];

function quoteCsv(value: unknown) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

async function publicReport(env: Env, request: Request, path: string) {
  const date = /^\/v1\/snapshots\/(\d{4}-\d\d-\d\d)\.json$/.exec(path)?.[1];
  const raw = await env.SNAPSHOTS.get(date ? `report:${date}` : "report:latest");
  const headers = { ...publicCors, "Cache-Control": "public, max-age=300" };
  if (!raw) return json({ error: "snapshot_unavailable" }, 404, { ...noCache, ...publicCors });
  if (path === "/v1/evidence.csv") {
    const { observations } = JSON.parse(raw) as { observations: Record<string, unknown>[] };
    const csv = [csvFields.join(","), ...observations.map((record) =>
      csvFields.map((key) => quoteCsv(record[key])).join(","))].join("\r\n");
    return asText(request.method === "HEAD" ? "" : csv, 200, {
      ...headers, "Content-Type": "text/csv; charset=utf-8",
    });
  }
  return asText(request.method === "HEAD" ? "" : raw, 200, {
    ...headers, "Content-Type": "application/json; charset=utf-8",
  });
}

async function checkCoverage(env: Env, request: Request, now: Date) {
  const data = await readObject<ProbeCheck>(request, 2048);
  if (!data?.host || !isExperimentHost(data.host)) return json({ error: "invalid_host" }, 400);
  const policy = await getPolicy(data.host, env.LAB_ROUND_VERSION);
  const slot = currentSlot(now);
  let ok = false;
  if (data.round_id === policy.id && data.robots_sha256 === policy.robots_sha256
    && Array.isArray(data.receipts) && data.receipts.length === 3
    && new Set(data.receipts).size === 3 && data.receipts.every((id) => typeof id === "string" && uuidPattern.test(id))) {
    const { results } = await env.DB.prepare(
      "SELECT kind, arm, status FROM lab_events WHERE round_id = ? AND slot = ?"
      + " AND synthetic = 1 AND method = 'GET' AND id IN (?, ?, ?)",
    ).bind(policy.id, slot, ...data.receipts).all<{ kind: string; arm: string; status: number }>();
    ok = (["robots", "a", "b"]).every((name) => results.some((event) => event.status === 200
      && (name === "robots" ? event.kind === name : event.kind === "probe" && event.arm === name)));
  }
  const currentGap = coverageGapKey(data.host, slot);
  const previousGap = coverageGapKey(data.host, slot - 1);
  const gaps = await env.SNAPSHOTS.get([currentGap, previousGap]);
  if (gaps.get(currentGap)) ok = false;
  if (gaps.get(previousGap)) {
    await env.DB.prepare("UPDATE lab_checks SET ok = 0 WHERE round_id = ? AND slot = ?")
      .bind(policy.id, slot - 1).run();
  }
  const sources = ok ? await sourcesFor(env, now) : {};
  const available = registry.bots.filter((bot) => hasFreshIdentitySource(bot, sources, now)).map(({ id }) => id);
  await env.DB.prepare("INSERT INTO lab_checks VALUES (?, ?, ?, ?, ?) ON CONFLICT(round_id, slot)"
    + " DO UPDATE SET ok = excluded.ok, sources = excluded.sources, checked_at = excluded.checked_at")
    .bind(policy.id, slot, Number(ok), JSON.stringify(available), now.toISOString()).run();
  if (ok && livePolicy(env, policy)) {
    const checks = await env.DB.prepare("SELECT slot, ok, checked_at FROM lab_checks"
      + " WHERE round_id = ? AND slot BETWEEN ? AND ?")
      .bind(policy.id, slot - warmupSlots, slot).all<{ slot: number; ok: number; checked_at: string }>();
    if (isWarm(checks.results, now)) {
      await env.DB.prepare("INSERT OR IGNORE INTO lab_rounds VALUES (?, ?, ?)")
        .bind(policy.id, data.host, now.toISOString()).run();
    }
  }
  return json({ ok });
}

async function operations(request: Request, env: Env, path: string, now: Date) {
  if (path === "/_ops/news-reservation" && request.method === "POST") {
    if (!await secretMatches(request.headers.get("x-lab-token"), env.NEWS_BUDGET_TOKEN)) return notFound();
    const evidence = await readObject<{ day?: string; items?: unknown[] }>(request);
    if (!evidence || evidence.day !== utcDay(now) || !Array.isArray(evidence.items)
      || !evidence.items.length || evidence.items.length > 3) return json({ error: "invalid_evidence" }, 400);
    const written = await env.DB.prepare("INSERT OR IGNORE INTO news_attempts VALUES (?, ?, ?)")
      .bind(evidence.day, JSON.stringify(evidence.items), now.toISOString()).run();
    return json({ reserved: written.meta.changes === 1 });
  }
  if (!await secretMatches(request.headers.get("x-lab-token"), env.LAB_OPERATIONS_TOKEN)) return notFound();
  if (path === "/_ops/manifest" && request.method === "GET") {
    const policies = await allPolicies(env);
    return json(policies.map((policy) => ({
      host: policy.host, round_id: policy.id, robots_sha256: policy.robots_sha256,
      active: livePolicy(env, policy),
      probes: ["a", "b"].map((arm) => [...policy.probes].find(([, probe]) => probe.arm === arm)![0]),
    })));
  }
  if (path === "/_ops/checkpoint" && request.method === "POST") {
    return checkCoverage(env, request, now);
  }
  if (path === "/_ops/waf-evidence" && request.method === "POST") {
    const data = await readObject<{
      ray?: string; observed_at?: string; host?: string; path?: string; rule_id?: string; action?: string; source?: string;
    }>(request, 2048);
    const time = Date.parse(data?.observed_at ?? "");
    if (!data?.ray || !/^[a-f0-9]{16,32}$/i.test(data.ray) || data.host !== labHost
      || data.path !== wafPath || data.action !== "block" || data.source !== "firewallCustom"
      || !env.LAB_WAF_RULE_ID || data.rule_id !== env.LAB_WAF_RULE_ID
      || !Number.isFinite(time) || time > now.getTime() + 60_000 || time < now.getTime() - 48 * 3600 * 1000) {
      return json({ error: "invalid_waf_event" }, 400);
    }
    await env.DB.prepare("INSERT OR IGNORE INTO lab_waf VALUES (?, ?, ?, ?)")
      .bind(data.ray, new Date(time).toISOString(), data.rule_id, "confirmed-block").run();
    return json({ ok: true });
  }
  return notFound();
}

function allPolicies(env: Env) {
  return Promise.all((Object.keys(hosts) as Host[]).map((host) => getPolicy(host, env.LAB_ROUND_VERSION)));
}

const recordedFaults = new Map<string, number>();

export async function handle(request: Request, env: Env, now = new Date()): Promise<Response> {
  const { hostname } = new URL(request.url);
  try {
    const url = new URL(request.url);
    const path = url.pathname;
    const host = url.hostname;
    if (host === labHost && path.startsWith("/_ops/")) return await operations(request, env, path, now);
    if (host !== labHost && !isExperimentHost(host)) return notFound();
    if (request.method !== "GET" && request.method !== "HEAD") {
      return asText("Method not allowed", 405, { Allow: "GET, HEAD" });
    }
    const synthetic = await secretMatches(request.headers.get("x-lab-probe"), env.LAB_OPERATIONS_TOKEN);
    if (isExperimentHost(host)) return await experiment(request, env, url, host, synthetic, now);
    if (path === "/v1/summary.json" || path === "/v1/evidence.csv" || /^\/v1\/snapshots\/\d{4}-\d\d-\d\d\.json$/.test(path)) {
      return await publicReport(env, request, path);
    }
    if (path === "/robots.txt") return trackedResponse(request, "User-agent: *\nDisallow: /_ops/\n",
      200, "text/plain; charset=utf-8", null);
    if (path === poppyDiscovery || path === poppyApi || path === poppyResults) {
      if (url.search) return notFound();
      const kind = path === poppyDiscovery ? "poppy-discovery" : path === poppyApi ? "poppy-description" : "poppy-results";
      const { status, poppyError, receipt } = await observe(request, env, now, { kind, synthetic, status: 200 });
      if (poppyError) return json({ error: poppyError, protocol_version: "1.0" }, status);
      const body = path === poppyDiscovery ? JSON.stringify(discovery) : path === poppyApi ? JSON.stringify(openapi)
        : await env.SNAPSHOTS.get("report:latest") ?? JSON.stringify({ schema_version: 1, status: "collecting" });
      return trackedResponse(request, body, status, "application/json; charset=utf-8", receipt);
    }
    if (path === "/" || path === wafControl || path === wafPath) {
      const title = path === "/" ? "Crawler Policy Lab" : "Cloudflare enforcement field note";
      const body = path === "/" ? '<p><a href="/.well-known/poppy.json">Poppy protocol discovery</a></p>'
        : "<p>This page is a read-only Cloudflare enforcement control.</p>";
      const { receipt } = await observe(request, env, now, {
        kind: path === "/" ? "entry" : "waf-probe", synthetic, status: 200,
      });
      return trackedResponse(request, html(title, body), 200, "text/html; charset=utf-8", receipt);
    }
    return notFound();
  } catch {
    // Keep request data out of exception logs. A failed durable write also fails the probe.
    const slot = currentSlot(now);
    if (isExperimentHost(hostname) && recordedFaults.get(hostname) !== slot) {
      const key = coverageGapKey(hostname, slot);
      try {
        if (!await env.SNAPSHOTS.get(key)) await env.SNAPSHOTS.put(key, "1", { expirationTtl: 32 * 24 * 3600 });
        recordedFaults.set(hostname, slot);
      } catch { /* The independent public probe will see the 503. */ }
    }
    return asText("Lab temporarily unavailable", 503, { ...noCache, ...publicCors, "Retry-After": "60" });
  }
}

export default {
  fetch: handleFetch,
  async scheduled(event: { cron: string; scheduledTime: number }, env: Env) {
    const now = new Date(event.scheduledTime);
    if (event.cron === "12 4 * * *") {
      await publishSnapshot(env, await allPolicies(env), now);
      return;
    }
    const previous = await env.SNAPSHOTS.get<IdentitySources>(sourceKey, "json") ?? {};
    const updated = await refreshIdentitySources(previous, { mode: event.cron === "0 3 * * *" ? "all" : "short", now });
    await env.SNAPSHOTS.put(sourceKey, JSON.stringify(updated));
  },
};

function handleFetch(request: Request, env: Env) {
  return handle(request, env);
}
