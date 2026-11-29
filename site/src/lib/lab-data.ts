export type RoundKind = "wildcard" | "named" | "usage";

export interface Round {
  id: string;
  host: string;
  kind: RoundKind;
  starts_at: string | null;
  robots_sha256: string;
  robots: string;
  healthy_days: number;
  status: string;
}

interface Result {
  bot_id: string;
  round_id: string;
  allowed_gets: number;
  denied_gets: number;
  denied_heads: number;
  denied_attempts?: number;
  robots_gets: number;
  allowed_pages: number;
  allowed_days: number;
  status: string;
}

interface ProtocolResult {
  bot_id?: string | null;
  wba: string;
  poppy: string;
  kind: string;
  count: number;
}

interface UsageResult {
  bot_id: string;
  round_id: string;
  group: string;
  count: number;
}

interface Observation {
  id: string;
  observed_at: string;
  bot_id: string | null;
  round_id: string | null;
  probe_id: string | null;
  host: string;
  kind: string;
  count: number;
  method: string;
  status: number;
  rule: string | null;
  identity: string;
  source_version?: string | null;
  wba?: string | null;
  poppy?: string | null;
  wba_key?: string | null;
  poppy_key?: string | null;
  poppy_version?: string | null;
  covered?: string | null;
}

interface WafObservation {
  observed_at: string;
  rule_id: string;
  outcome: string;
  ray: string;
}

export interface Snapshot {
  schema_version: 1;
  generated_at: string;
  rounds: Round[];
  results: Result[];
  protocols: ProtocolResult[];
  usage: UsageResult[];
  evidence: Observation[];
  protocol_evidence?: Observation[];
  observed_bots?: string[];
  count_truncated?: boolean;
  waf?: WafObservation[];
}

const storageKey = "crawlerpolicy.public-snapshot.v1";
let latest: Promise<{ snapshot: Snapshot; cached: boolean } | null> | undefined;

function asSnapshot(data: unknown): Snapshot | null {
  if (data === null || typeof data !== "object") return null;
  const candidate = data as Snapshot;
  if (candidate.schema_version !== 1 || !Number.isFinite(Date.parse(candidate.generated_at))) return null;
  if (![candidate.rounds, candidate.results, candidate.protocols, candidate.usage, candidate.evidence].every(Array.isArray)) return null;
  return candidate;
}

export async function readSnapshot(url: string): Promise<Snapshot | null> {
  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      credentials: "omit",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return null;
    return asSnapshot(await response.json());
  } catch {
    return null;
  }
}

export function readLatestSnapshot(url: string): Promise<{ snapshot: Snapshot; cached: boolean } | null> {
  latest ??= readSnapshot(url).then((snapshot) => {
    if (!snapshot) {
      try {
        const stored = localStorage.getItem(storageKey);
        const cached = stored && asSnapshot(JSON.parse(stored));
        if (cached) return { snapshot: cached, cached: true };
      } catch {
        // The archive and directory still work if storage is unavailable.
      }
      return null;
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(snapshot));
    } catch {
      // Private browsing, storage quota and disabled storage are optional.
    }
    return { snapshot, cached: false };
  });
  return latest;
}

const labels: Record<string, string> = {
  warming: "Warming up",
  collecting: "Collecting",
  incomplete: "Coverage gap",
  closed: "Closed",
  paused: "Paused",
  "forbidden-request": "Forbidden request observed",
  reproduced: "Reproduced",
  consistent: "Consistent in this window",
  insufficient: "Insufficient evidence",
  observational: "Observation only",
  verified: "Verified",
  valid: "Verified",
  absent: "Absent",
  invalid: "Invalid",
  unavailable: "Unavailable",
  unverifiable: "Unverifiable",
  replayed: "Replay rejected",
  unknown: "Unknown",
};

export function label(value: string): string {
  return labels[value] ?? value.replaceAll("-", " ");
}

export function utcTimestamp(value: string): string {
  if (!Number.isFinite(Date.parse(value))) return "Time unavailable";
  return new Date(value).toISOString().slice(0, 16).replace("T", " ") + " UTC";
}

export function snapshotMessage(snapshot: Snapshot, cached: boolean): string {
  const stale = Date.now() - Date.parse(snapshot.generated_at) > 36 * 60 * 60 * 1000;
  return `${cached || stale ? "Last available snapshot" : "Latest published snapshot"} · ${utcTimestamp(snapshot.generated_at)}`;
}

export function observedIdentities(snapshot: Snapshot): Set<string> {
  if (Array.isArray(snapshot.observed_bots)) return new Set(snapshot.observed_bots);
  return new Set([
    ...snapshot.results
      .filter((row) => row.allowed_gets + row.denied_gets + row.denied_heads + (row.denied_attempts ?? 0) + row.robots_gets > 0)
      .map((row) => row.bot_id),
    ...snapshot.usage.filter((row) => row.count > 0).map((row) => row.bot_id),
    ...snapshot.protocols.filter((row) => row.count > 0 && row.bot_id && (row.wba === "verified" || row.poppy === "verified" || row.wba === "valid" || row.poppy === "valid")).flatMap((row) => row.bot_id ? [row.bot_id] : []),
  ]);
}
