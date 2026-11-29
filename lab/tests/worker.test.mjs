import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { currentSlot, effectiveRule, getPolicy, isWarm, slotMs } from "../src/experiments.ts";
import { registry } from "../src/identity.ts";
import { publishSnapshot, summarize } from "../src/report.ts";
import { rememberSession } from "../src/storage.ts";
import { handle } from "../src/worker.ts";

const migrations = readFileSync(new URL("../migrations/0001_lab.sql", import.meta.url), "utf8");
const base = "https://lab.crawlerpolicy.com";
const anchor = new Date("2026-11-29T04:17:00Z");
const operationsToken = "only-for-the-fixture";
const setup = () => {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(migrations);
  const statement = (sql, params = []) => ({
    bind: (...values) => statement(sql, values),
    async run() { return { meta: sqlite.prepare(sql).run(...params) }; },
    async first() { return sqlite.prepare(sql).get(...params) ?? null; },
    async all() { return { results: sqlite.prepare(sql).all(...params) }; },
  });
  const values = new Map();
  return {
    env: {
      LAB_ACTIVE_EXPERIMENTS: "wildcard,named,usage",
      LAB_OPERATIONS_TOKEN: operationsToken,
      LAB_REPLAY_SECRET: "separate-fixture-secret",
      NEWS_BUDGET_TOKEN: "news-fixture-secret",
      DB: { prepare: statement, batch: (statements) => Promise.all(statements.map((item) => item.run())) },
      SNAPSHOTS: {
        async get(key, type) {
          if (Array.isArray(key)) return new Map(key.map((part) => [part, values.get(part) ?? null]));
          const raw = values.get(key);
          return type === "json" && raw ? JSON.parse(raw) : raw ?? null;
        },
        async put(key, text) { values.set(key, text); },
      },
    },
    sqlite,
  };
};

const get = (url, headers = {}) => new Request(url, { headers });
const post = (path, data, secret = operationsToken) => new Request(base + path, {
  method: "POST", headers: { "x-lab-token": secret, "content-type": "application/json" }, body: JSON.stringify(data),
});
const botId = (name) => registry.bots.find((entry) => entry.ua === name).id;

test("public discovery waits for 72 full hours and durable synthetic receipts", async () => {
  const { env, sqlite } = setup();
  const manifest = await (await handle(get(base + "/_ops/manifest", { "x-lab-token": operationsToken }), env, anchor)).json();
  const wild = manifest.find(({ host }) => host === "wild.crawlerpolicy.com");
  const origin = `https://${wild.host}`;
  const { probes } = wild;
  assert.match(await (await handle(get(origin), env, anchor)).text(), /open once/);
  assert.equal((await handle(get(origin + probes[1]), env, anchor)).status, 404);

  for (let offset = 0; offset <= 12; offset++) {
    const now = new Date(anchor.getTime() + offset * slotMs);
    const responses = await Promise.all(["/robots.txt", ...probes].map((path) =>
      handle(get(origin + path, { "x-lab-probe": operationsToken }), env, now)));
    assert.deepEqual(responses.map(({ status }) => status), [200, 200, 200]);
    const receipts = responses.map(({ headers }) => headers.get("x-lab-receipt"));
    const checked = await handle(post("/_ops/checkpoint", { ...wild, receipts }), env, now);
    assert.deepEqual(await checked.json(), { ok: true });
    if (offset < 12) assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM lab_rounds").get().n, 0);
  }
  const open = new Date(anchor.getTime() + 12 * slotMs);
  const page = await (await handle(get(origin), env, open)).text();
  assert.match(page, new RegExp(probes[1]));
  assert.equal((await handle(get(origin + probes[1]), env, open)).status, 200);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM lab_events WHERE synthetic=0").get().n, 0);
});

test("time and predecessor gaps keep a round in warmup", () => {
  const now = new Date("2026-12-01T12:00:00Z");
  const slot = currentSlot(now);
  const checks = Array.from({ length: 13 }, (_, index) => ({
    slot: slot - index, ok: 1,
    checked_at: new Date(now.getTime() - index * slotMs).toISOString(),
  }));
  assert.equal(isWarm(checks, now), true);
  assert.equal(isWarm(checks.slice(0, 12), now), false);
  checks[12].checked_at = new Date(now.getTime() - 12 * slotMs + 60_000).toISOString();
  assert.equal(isWarm(checks, now), false);
});

test("REP and Google-Extended outcomes retain their distinct scope", async () => {
  const pilot = await Promise.all(["wild", "named", "usage"].map((prefix) =>
    getPolicy(`${prefix}.crawlerpolicy.com`, "fixture")));
  const [wild, named, usage] = pilot;
  const find = (policy, arm) => [...policy.probes.values()].find((probe) => probe.arm === arm);
  const gpt = botId("GPTBot");
  const googlebot = botId("Googlebot");
  assert.equal(effectiveRule(wild, find(wild, "b"), gpt), "*: Disallow: /p/b/");
  assert.equal(effectiveRule(named, find(named, "a"), gpt), "GPTBot: Disallow: /p/a/");
  assert.equal(effectiveRule(named, find(named, "a"), null), null);
  assert.match(usage.robots, /User-agent: Googlebot\nUser-agent: GoogleOther\nDisallow:\n/);
  const start = new Date(anchor.getTime() - 12 * slotMs);
  const today = currentSlot(anchor);
  const before = new Date(anchor.getTime() - 2 * slotMs);
  const checks = pilot.flatMap((policy) => Array.from({ length: 5 }, (_, i) => ({
    round_id: policy.id, slot: today + 1 - i, ok: 1, sources: JSON.stringify([gpt, googlebot]),
  })));
  const event = (policy, at, kind, identity, bot_id, arm, id) => ({
    id, observed_at: at.toISOString(), slot: currentSlot(at), host: policy.host, round_id: policy.id,
    kind, arm, probe_id: id, method: "GET", status: 200,
    rule: arm ? effectiveRule(policy, find(policy, arm), bot_id) : null, bot_id, identity,
    source_version: "source-hash", wba: "absent", poppy: "absent", count: 1, synthetic: 0,
    covered: null, wba_key: null, poppy_key: null, poppy_version: null,
  });
  const report = summarize({
    policies: pilot, active: new Set(pilot.map(({ id }) => id)), now: anchor, checks,
    starts: pilot.map(({ id }) => ({ id, started_at: start.toISOString() })),
    events: [
      event(wild, before, "robots", "product-network", gpt, null, "robots"),
      event(wild, before, "probe", "claim", gpt, "b", "self-claim"),
      event(wild, anchor, "probe", "product-network", gpt, "b", "confirmed-forbidden"),
      event(usage, anchor, "probe", "product-network", googlebot, "b", "usage-forbidden"),
    ],
  });
  assert.equal(report.evidence.length, 1);
  assert.equal(report.evidence[0].id, "confirmed-forbidden");
  assert.equal(report.usage.find((entry) => entry.bot_id === googlebot && entry.group === "b")?.count, 1);
  assert.equal(report.results.find((entry) => entry.bot_id === gpt && entry.round_id === wild.id).status, "forbidden-request");
});

test("consistency requires a closed healthy window and source coverage", async () => {
  const policy = await getPolicy("wild.crawlerpolicy.com", "closure");
  const now = new Date("2026-11-29T13:00:00Z");
  const started_at = "2026-10-25T00:00:00.000Z";
  const gpt = botId("GPTBot");
  const latest = currentSlot(now);
  const checks = Array.from({ length: 124 }, (_, offset) => ({
    round_id: policy.id, slot: latest - offset, ok: 1, sources: JSON.stringify([gpt]),
  }));
  const event = (observed_at, probe_id) => ({
    id: probe_id, observed_at, slot: currentSlot(new Date(observed_at)), host: policy.host, round_id: policy.id,
    kind: "probe", arm: "a", probe_id, method: "GET", status: 200, rule: null, bot_id: gpt,
    identity: "product-network", source_version: "fixture", wba: "absent", poppy: "absent",
    count: 1, synthetic: 0, covered: null, wba_key: null, poppy_key: null, poppy_version: null,
  });
  const controls = [
    event("2026-11-26T07:00:00.000Z", "page-one"),
    event("2026-11-26T07:15:00.000Z", "page-two"),
    event("2026-11-29T05:30:00.000Z", "page-three"),
  ];
  const result = (events, health = checks) => summarize({
    policies: [policy], active: new Set([policy.id]), starts: [{ id: policy.id, started_at }],
    now, checks: health, events,
  }).results.find((row) => row.bot_id === gpt).status;
  assert.equal(result(controls), "insufficient");
  controls.push(event("2026-11-28T07:00:00.000Z", "page-four"));
  assert.equal(result(controls), "consistent");
  assert.equal(result(controls, checks.filter(({ slot }) => slot !== latest - 7)), "incomplete");
  assert.equal(result(controls, checks.map((entry, index) => index === 7 ? { ...entry, sources: "[]" } : entry)),
    "insufficient");
});

test("Poppy routes, replay guard and news reservation are independent", async () => {
  const { env, sqlite } = setup();
  const got = await handle(get(base + "/.well-known/poppy.json"), env, anchor);
  assert.equal((await got.json()).protocol_version, "1.0");
  const poppy = await handle(get(base + "/poppy/results"), env, anchor);
  assert.deepEqual(await poppy.json(), { error: "invalid_session", protocol_version: "1.0" });
  assert.equal(sqlite.prepare("SELECT kind FROM lab_events ORDER BY rowid LIMIT 1").get().kind, "poppy-discovery");
  const session = { client: "https://sample.test/agent.json", id: "temporary-id", subject: "temporary-subject" };
  const replay = { client: session.client, jti: "not-stored-raw", expiresAt: anchor.getTime() / 1000 + 120 };
  assert.equal(await rememberSession(env, env.LAB_REPLAY_SECRET, session, replay, anchor), true);
  assert.equal(await rememberSession(env, env.LAB_REPLAY_SECRET, session, replay, anchor), false);
  assert.match(sqlite.prepare("SELECT digest FROM lab_guest_sessions").get().digest, /^[a-f0-9]{64}$/);

  const news = { day: "2026-11-29", items: [{ source: "test", headline: "Policy update" }] };
  const reserve = () => handle(post("/_ops/news-reservation", news, env.NEWS_BUDGET_TOKEN), env, anchor);
  const responses = await Promise.all([reserve(), reserve()]);
  const results = await Promise.all(responses.map((response) => response.json()));
  assert.deepEqual(results.map(({ reserved }) => reserved).sort(), [false, true]);
  assert.equal((await handle(post("/_ops/news-reservation", news), env, anchor)).status, 404);
});

test("snapshot runs real SQL and publishes read-only JSON and CSV", async () => {
  const { env } = setup();
  const policy = await getPolicy("wild.crawlerpolicy.com", undefined);
  await publishSnapshot(env, [policy], anchor);
  const snapshot = await handle(get(base + "/v1/snapshots/2026-11-29.json"), env, anchor);
  const data = await snapshot.json();
  assert.equal(data.rounds[0].robots_sha256, policy.robots_sha256);
  assert.equal(data.rounds[0].status, "warming");
  assert.equal(snapshot.headers.get("access-control-allow-origin"), "*");
  const csv = await handle(get(base + "/v1/evidence.csv"), env, anchor);
  assert.match(await csv.text(), /^id,observed_at,host,/);
});

test("late storage faults in successive slots both invalidate earlier positive checkpoints", async () => {
  const { env, sqlite } = setup();
  const host = "wild.crawlerpolicy.com";
  const policy = await getPolicy(host, undefined);
  const current = currentSlot(anchor);
  const recentSlots = [current - 5, current - 4];
  sqlite.prepare("INSERT INTO lab_rounds VALUES (?, ?, ?)").run(policy.id, host, "2026-10-27T00:00:00.000Z");
  for (let slot = current - 120; slot <= current; slot++) {
    sqlite.prepare("INSERT INTO lab_checks VALUES (?, ?, ?, ?, ?)").run(
      policy.id, slot, 1, "[]", new Date(slot * slotMs).toISOString(),
    );
  }
  const failing = { ...env, DB: { prepare() { throw new Error("D1 write unavailable"); } } };
  for (const slot of recentSlots) {
    const request = get(`https://${host}/robots.txt`, { "x-lab-probe": operationsToken });
    assert.equal((await handle(request, failing, new Date(slot * slotMs + 60_000))).status, 503);
  }
  await publishSnapshot(env, [policy], anchor);
  const report = await env.SNAPSHOTS.get("report:latest", "json");
  assert.equal(report.rounds[0].status, "incomplete");
  assert.equal(report.rounds[0].healthy_days, 28);
});
