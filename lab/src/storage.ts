export interface Statement {
  bind(...values: unknown[]): Statement;
  run(): Promise<{ meta: { changes: number } }>;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
}

export interface Env {
  DB: { prepare(sql: string): Statement; batch(statements: Statement[]): Promise<unknown[]> };
  SNAPSHOTS: {
    get<T>(key: string, type: "json"): Promise<T | null>;
    get(key: string): Promise<string | null>;
    get(keys: string[]): Promise<Map<string, string | null>>;
    put(key: string, value: string, options?: { expirationTtl: number }): Promise<void>;
  };
  LAB_ACTIVE_EXPERIMENTS?: string;
  LAB_ROUND_VERSION?: string;
  LAB_WAF_RULE_ID?: string;
  LAB_OPERATIONS_TOKEN?: string;
  LAB_REPLAY_SECRET?: string;
  NEWS_BUDGET_TOKEN?: string;
}

export type EventRow = {
  id: string;
  observed_at: string;
  slot: number;
  host: string;
  round_id: string | null;
  kind: string;
  arm: string | null;
  probe_id: string | null;
  method: string;
  status: number;
  rule: string | null;
  bot_id: string | null;
  identity: string;
  source_version: string | null;
  wba: string;
  poppy: string;
  wba_key: string | null;
  poppy_key: string | null;
  poppy_version: string | null;
  covered: string | null;
  synthetic: number;
};

const eventFields: (keyof EventRow)[] = [
  "id", "observed_at", "slot", "host", "round_id", "kind", "arm", "probe_id",
  "method", "status", "rule", "bot_id", "identity", "source_version", "wba", "poppy",
  "wba_key", "poppy_key", "poppy_version", "covered", "synthetic",
];

export async function persistEvent(env: Env, event: EventRow) {
  const placeholders = eventFields.map(() => "?").join(",");
  await env.DB.prepare(`INSERT INTO lab_events (${eventFields.join(",")}) VALUES (${placeholders})`)
    .bind(...eventFields.map((field) => event[field])).run();
}

export function utcDay(value: Date) {
  return value.toISOString().slice(0, 10);
}

export function coverageGapKey(host: string, slot: number) {
  return `gap:${host}:${slot}`;
}

export async function rememberSession(
  env: Env,
  secret: string,
  session: { client: string; id: string; subject: string },
  replay: { client: string; jti: string; expiresAt: number },
  now: Date,
) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const digest = async (value: string[]) => {
    const bytes = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(JSON.stringify(value)));
    return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
  };
  const replayDigest = await digest(["replay", replay.client, replay.jti]);
  const inserted = await env.DB.prepare("INSERT OR IGNORE INTO lab_replays VALUES (?, ?)")
    .bind(replayDigest, replay.expiresAt).run();
  if (inserted.meta.changes !== 1) return false;
  const sessionDigest = await digest(["guest", session.client, session.id, session.subject]);
  await env.DB.prepare("INSERT INTO lab_guest_sessions VALUES (?, ?) ON CONFLICT(digest)"
    + " DO UPDATE SET expires = excluded.expires")
    .bind(sessionDigest, Math.floor(now.getTime() / 1000) + 24 * 3600).run();
  return true;
}
