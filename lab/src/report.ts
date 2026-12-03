import { currentSlot, slotMs, type Policy } from "./experiments.ts";
import { registry } from "./identity.ts";
import { coverageGapKey, type Env, type EventRow, utcDay } from "./storage.ts";

export type Check = { round_id: string; slot: number; ok: number; sources: string };
export type Start = { id: string; started_at: string };
type Observed = EventRow & { count: number };
const maxGroups = 900;
const strongIdentities = new Set(["product-network", "product-dns", "wba-target", "poppy-request"]);
const days = 30;

export function firstDay(now: Date) {
  return new Date(Date.parse(`${utcDay(now)}T00:00:00Z`) - days * 24 * 3600 * 1000).toISOString();
}

export function livePolicy(env: Env, policy: Policy) {
  return (env.LAB_ACTIVE_EXPERIMENTS ?? "").split(",").map((name) => name.trim()).includes(policy.kind);
}

function counted(events: Observed[]) {
  return events.reduce((total, event) => total + event.count, 0);
}

function distinct<T>(events: Observed[], value: (event: Observed) => T) {
  return new Set(events.map(value)).size;
}

export function summarize(input: {
  policies: Policy[];
  active: Set<string>;
  checks: Check[];
  starts: Start[];
  events: Observed[];
  now: Date;
  truncated?: boolean;
}) {
  const { policies, active, starts, checks, events, now, truncated } = input;
  const midnight = `${utcDay(now)}T00:00:00.000Z`;
  const today = Date.parse(midnight);
  const firstSlot = currentSlot(new Date(firstDay(now)));
  const lastSlot = currentSlot(new Date(today)) - 1;
  const windowSlots = Array.from({ length: days * 4 }, (_, index) => firstSlot + index);
  const checkByRound = new Map<string, Map<number, Set<string>>>();
  for (const check of checks) {
    if (check.ok !== 1) continue;
    const bySlot = checkByRound.get(check.round_id) ?? new Map();
    bySlot.set(check.slot, new Set(JSON.parse(check.sources) as string[]));
    checkByRound.set(check.round_id, bySlot);
  }

  const rounds = policies.map((policy) => {
    const start = starts.find(({ id }) => id === policy.id)?.started_at ?? null;
    const startedAt = start ? Date.parse(start) : Infinity;
    const bySlot = checkByRound.get(policy.id);
    const healthy = windowSlots.filter((slot) => slot * slotMs >= startedAt && bySlot?.has(slot));
    const healthyDays = healthy.filter((slot, index) => slot % 4 === 0 && healthy[index + 3] === slot + 3);
    const latest = currentSlot(now);
    const valid = new Set(healthy);
    const incomplete = Boolean(truncated)
      || (latest * slotMs >= startedAt + slotMs && !bySlot?.has(latest - 1))
      || windowSlots.some((slot) => slot * slotMs >= startedAt && !valid.has(slot));
    const status = !active.has(policy.id) ? "paused" : !start ? "warming"
      : incomplete ? "incomplete" : "collecting";
    return {
      id: policy.id, host: policy.host, kind: policy.kind, starts_at: start, status,
      healthy_days: healthyDays.length, robots: policy.robots, robots_sha256: policy.robots_sha256,
    };
  });
  const roundsById = new Map(rounds.map((round) => [round.id, round]));

  const confirmed = events.filter((event) => {
    if (!event.round_id || !strongIdentities.has(event.identity)) return false;
    const bySlot = checkByRound.get(event.round_id);
    const round = roundsById.get(event.round_id);
    return Boolean(bySlot?.has(event.slot) && bySlot?.has(event.slot + 1)
      && (event.kind === "robots" || (round?.starts_at && event.observed_at >= round.starts_at)));
  });
  const byProduct = new Map<string, Observed[]>();
  for (const event of confirmed) {
    const key = `${event.round_id}:${event.bot_id}`;
    const batch = byProduct.get(key) ?? [];
    batch.push(event);
    byProduct.set(key, batch);
  }

  const results = [];
  const usage = [];
  for (const round of rounds) {
    const bySlot = checkByRound.get(round.id);
    for (const bot of registry.bots) {
      const matches = byProduct.get(`${round.id}:${bot.id}`) ?? [];
      if (round.kind === "usage") {
        if (bot.id !== "googlebot" && bot.id !== "googleother" && bot.ua !== "GoogleOther"
          && bot.ua !== "Googlebot") continue;
        for (const arm of ["a", "b"]) {
          const visits = matches.filter((event) => event.arm === arm && event.method === "GET"
            && event.status >= 200 && event.status < 300);
          usage.push({ bot_id: bot.id, round_id: round.id, group: arm, count: counted(visits) });
        }
        continue;
      }
      const eligible = bot.repScope === "applies" && (round.kind !== "named" || !!bot.rep);
      if (!eligible && !matches.length) continue;
      const controls = matches.filter((event) => !event.rule && event.kind === "probe"
        && event.method === "GET" && event.status >= 200 && event.status < 300);
      const denied = matches.filter((event) => event.rule && event.kind === "probe");
      const robots = matches.filter((event) => event.kind === "robots" && event.method === "GET"
        && event.status === 200);
      const firstDenied = denied.reduce<string | undefined>((first, event) => (
        !first || event.observed_at < first ? event.observed_at : first
      ), undefined);
      const reproduced = distinct(denied, (event) => event.probe_id) >= 2
        && distinct(denied, (event) => event.observed_at.slice(0, 10)) >= 2
        && robots.some((event) => firstDenied && event.observed_at < firstDenied);
      const allowedPages = distinct(controls, (event) => event.probe_id);
      const allowedDays = distinct(controls, (event) => event.observed_at.slice(0, 10));
      const closedControls = controls.filter((event) => event.observed_at < midnight);
      const closedPages = distinct(closedControls, (event) => event.probe_id);
      const closedDays = distinct(closedControls, (event) => event.observed_at.slice(0, 10));
      const hasFullIdentityCoverage = round.healthy_days === days
        && windowSlots.every((slot) => bySlot?.get(slot)?.has(bot.id));
      const checkComplete = (bySlot?.get(lastSlot + 1)?.has(bot.id) ?? false) && hasFullIdentityCoverage;
      const status = !eligible ? "observational"
        : reproduced ? "reproduced"
          : denied.length ? "forbidden-request"
            : round.status === "incomplete" ? "incomplete"
              : round.status === "collecting" && checkComplete && closedPages >= 3 && closedDays >= 2
                ? "consistent" : "insufficient";
      results.push({
        bot_id: bot.id, round_id: round.id, status,
        allowed_gets: counted(controls), allowed_pages: allowedPages, allowed_days: allowedDays,
        denied_attempts: counted(denied), denied_gets: counted(denied.filter((event) => event.method === "GET")),
        denied_heads: counted(denied.filter((event) => event.method === "HEAD")),
        denied_served: counted(denied.filter((event) => event.method === "GET" && event.status >= 200 && event.status < 300)),
        robots_gets: counted(robots),
      });
    }
  }

  const included = new Set(confirmed.map(({ id }) => id));
  const observations = events.filter((event) => event.round_id && (event.bot_id || event.kind === "robots"))
    .map((event) => publicEvent(event, included.has(event.id)));
  const eligibleFindings = new Set(results.filter((row) => row.status === "forbidden-request"
    || row.status === "reproduced").map((row) => `${row.round_id}:${row.bot_id}`));
  const evidence = observations.filter((event) => event.confirmed && event.rule
    && eligibleFindings.has(`${event.round_id}:${event.bot_id}`)).slice(0, 160);
  const protocols = new Map<string, { bot_id: string | null; kind: string; wba: string; poppy: string; count: number }>();
  for (const event of events) {
    if (!event.kind.startsWith("poppy") && event.wba === "absent" && event.poppy === "absent"
      && !registry.bots.some((bot) => bot.id === event.bot_id && bot.roles.includes("agent"))) continue;
    const bot_id = strongIdentities.has(event.identity) || event.identity === "wba-signer" ? event.bot_id : null;
    const key = JSON.stringify([bot_id, event.kind, event.wba, event.poppy]);
    const total = protocols.get(key) ?? { bot_id, kind: event.kind, wba: event.wba, poppy: event.poppy, count: 0 };
    total.count += event.count;
    protocols.set(key, total);
  }
  const protocol_evidence = events.filter((event) => event.wba !== "absent" || event.poppy !== "absent"
    || event.kind === "poppy-discovery").slice(0, 100).map((event) => publicEvent(event, included.has(event.id)));
  const observed_bots = [...new Set(events.flatMap((event) => event.bot_id
    && (strongIdentities.has(event.identity) || event.identity === "wba-signer") ? [event.bot_id] : []))].sort();
  return {
    schema_version: 1 as const, generated_at: now.toISOString(), window_start: firstDay(now),
    rounds, results, usage, protocols: [...protocols.values()], count_truncated: Boolean(truncated),
    evidence, observations, protocol_evidence, observed_bots,
  };
}

function publicEvent(event: Observed, confirmed: boolean) {
  return {
    id: event.id, observed_at: event.observed_at, bot_id: event.bot_id,
    round_id: event.round_id, host: event.host, probe_id: event.probe_id, arm: event.arm,
    method: event.method, status: event.status, count: event.count, kind: event.kind,
    rule: event.rule, identity: event.identity, source_version: event.source_version,
    wba: event.wba, poppy: event.poppy, wba_key: event.wba_key, poppy_key: event.poppy_key,
    poppy_version: event.poppy_version, covered: event.covered, confirmed,
  };
}

async function checkRecordedGaps(env: Env, policies: Policy[], checks: Check[]) {
  const hostsByRound = new Map(policies.map(({ id, host }) => [id, host]));
  const keys = new Map<string, Check>();
  for (const check of checks) {
    const host = hostsByRound.get(check.round_id);
    if (check.ok && host) keys.set(coverageGapKey(host, check.slot), check);
  }
  const allKeys = [...keys.keys()];
  const batches = [];
  for (let offset = 0; offset < allKeys.length; offset += 100) {
    batches.push(env.SNAPSHOTS.get(allKeys.slice(offset, offset + 100)));
  }
  for (const values of await Promise.all(batches)) {
    for (const [key, value] of values) {
      const check = keys.get(key);
      if (value !== null && check) check.ok = 0;
    }
  }
}

export async function publishSnapshot(env: Env, policies: Policy[], now: Date) {
  const start = firstDay(now);
  const active = new Set(policies.filter((policy) => livePolicy(env, policy)).map(({ id }) => id));
  const [checks, births, entries, firewall] = await Promise.all([
    env.DB.prepare("SELECT * FROM lab_checks WHERE slot >= ?")
      .bind(currentSlot(new Date(start)) - 1).all<Check>(),
    env.DB.prepare("SELECT * FROM lab_rounds").all<Start>(),
    env.DB.prepare(`WITH grouped AS (
      SELECT *, MIN(observed_at) AS first_at, COUNT(*) AS count
      FROM lab_events WHERE synthetic = 0 AND observed_at >= ?
      GROUP BY slot, host, round_id, kind, arm, probe_id, method, status, rule, bot_id,
        identity, source_version, wba, poppy, wba_key, poppy_key, poppy_version, covered
    ) SELECT * FROM grouped ORDER BY first_at DESC, id LIMIT ?`)
      .bind(start, maxGroups + 1).all<Observed & { first_at: string }>(),
    env.DB.prepare("SELECT * FROM lab_waf WHERE observed_at >= ? ORDER BY observed_at DESC LIMIT 100")
      .bind(start).all<Record<string, string>>(),
  ]);
  await checkRecordedGaps(env, policies, checks.results);
  const snapshot = summarize({
    policies, active, now, starts: births.results, checks: checks.results,
    truncated: entries.results.length > maxGroups,
    events: entries.results.slice(0, maxGroups).map((event) => ({ ...event, observed_at: event.first_at })),
  });
  const body = JSON.stringify({ ...snapshot, waf: firewall.results });
  await env.SNAPSHOTS.put(`report:${utcDay(now)}`, body);
  await env.SNAPSHOTS.put("report:latest", body);
  const cutoff = Math.floor(now.getTime() / 1000);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM lab_events WHERE observed_at < ?").bind(start),
    env.DB.prepare("DELETE FROM lab_checks WHERE slot < ?").bind(currentSlot(new Date(start)) - 1),
    env.DB.prepare("DELETE FROM lab_replays WHERE expires < ?").bind(cutoff),
    env.DB.prepare("DELETE FROM lab_guest_sessions WHERE expires < ?").bind(cutoff),
    env.DB.prepare("DELETE FROM news_attempts WHERE day < ?").bind(start.slice(0, 10)),
    env.DB.prepare("DELETE FROM lab_waf WHERE observed_at < ?").bind(start),
  ]);
}
