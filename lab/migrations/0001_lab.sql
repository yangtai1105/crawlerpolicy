CREATE TABLE lab_rounds (
  id TEXT PRIMARY KEY, host TEXT NOT NULL, started_at TEXT NOT NULL
);
CREATE TABLE lab_checks (
  round_id TEXT NOT NULL, slot INTEGER NOT NULL, ok INTEGER NOT NULL,
  sources TEXT NOT NULL, checked_at TEXT NOT NULL,
  PRIMARY KEY (round_id, slot)
);
CREATE TABLE lab_events (
  id TEXT PRIMARY KEY, observed_at TEXT NOT NULL, slot INTEGER NOT NULL,
  host TEXT NOT NULL, round_id TEXT, kind TEXT NOT NULL, arm TEXT, probe_id TEXT,
  method TEXT NOT NULL, status INTEGER NOT NULL, rule TEXT, bot_id TEXT,
  identity TEXT NOT NULL, source_version TEXT, wba TEXT NOT NULL, poppy TEXT NOT NULL,
  wba_key TEXT, poppy_key TEXT, poppy_version TEXT, covered TEXT, synthetic INTEGER NOT NULL
);
CREATE INDEX lab_events_history ON lab_events (observed_at);
CREATE INDEX lab_events_round ON lab_events (round_id, observed_at);
CREATE TABLE lab_waf (
  ray TEXT NOT NULL, observed_at TEXT NOT NULL, rule_id TEXT NOT NULL,
  outcome TEXT NOT NULL, PRIMARY KEY (ray, observed_at, rule_id)
);
CREATE TABLE lab_replays (
  digest TEXT PRIMARY KEY, expires INTEGER NOT NULL
);
CREATE TABLE lab_guest_sessions (
  digest TEXT PRIMARY KEY, expires INTEGER NOT NULL
);
CREATE TABLE news_attempts (
  day TEXT PRIMARY KEY, evidence TEXT NOT NULL, reserved_at TEXT NOT NULL
);
