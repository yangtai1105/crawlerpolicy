# CLAUDE.md

Product: **Crawler Policy Lab** — crawler behavior, agent identity, and content usage controls

Live site: **https://crawlerpolicy.com**

Repository: `yangtai1105/crawlerpolicy` · Vercel project: `crawlerpolicy`

Current design and launch procedure: [lab/README.md](lab/README.md)

## Lab and official short briefs

The static Astro site on Vercel publishes the crawler registry, lab results, and
short official-source news. Lab traffic goes to a Cloudflare Worker on
`wild.crawlerpolicy.com`, `named.crawlerpolicy.com`, `usage.crawlerpolicy.com`, and
`lab.crawlerpolicy.com`. `lab/registry.json` is the controlled identity and
policy input shared by the Worker and Astro. Official network lists, forward-confirmed
reverse DNS, and public-key sources corroborate identity. User-Agent claims, operator-shared networks,
valid target-bound signatures, and content usage controls carry different
evidence.

The Worker serves fixed, versioned robots policies and matched synthetic pages.
Public links to a round require at least 72 hours of passing six-hour checks;
sampled Cloudflare WAF events provide independent evidence for the enforcement
demo. The Google-Extended usage round shows the exact served preference beside
verified Google fetches. Model training and grounding are outside the HTTP
measurement. The signed-out, read-only Poppy 1.0 endpoint records discovery and
per-request WBA and Poppy outcomes. D1 stores minimized observations and
coverage checkpoints. Daily KV snapshots exposed as JSON and CSV retain exact
policy bodies and redacted evidence. A gap, weak identity, or short window
prevents a positive policy-consistency judgment. IP addresses and credential
material are processed transiently. Short-lived keyed digests protect Poppy
session bookkeeping.

`pipeline/news.py` checks allowlisted official feeds once daily when enabled.
It selects up to three new items, reserves the UTC day and durably saves source
evidence in D1 before one Flash-Lite generation, and publishes source fallback
when generation or the reservation is unavailable. `content/news` is the new
public short-brief store. `LAB_NEWS_ENABLED` and `CRAWLER_LAB_ENABLED` control the
GitHub Actions schedules. The latter runs six-hour public checkpoints. See
the [lab runbook](lab/README.md) for secrets, launch gates, and local checks.

## Archived intelligence product

The following architecture describes the preserved editorial pipeline and
its historical outputs. Daily Check, Weekly Intelligence, Map Readings, and
Map Proposals are manual workflows. Its design is archived at
`docs/superpowers/specs/2026-08-29-web-intelligence-rearchitecture-design.md`.

The archive is a Git-backed intelligence publication. Its pipelines monitor authoritative sources and convert source changes into a traceable chain:

```text
fetch -> durable evidence persisted before analysis -> schema-v2 development -> durable trend -> weekly intelligence
```

Every current development keeps three distinct dates when available:

- `event_date`: when the underlying development occurred
- `published_at`: when the source says it was published
- `detected_at`: when the pipeline observed it

The taxonomy has two orthogonal axes.

The ten canonical **domain tracks** are `policy-regulation`, `litigation-legal`,
`search-discovery`, `access-controls`, `platform-ecosystem`,
`identity-authorization`, `licensing-monetization`, `standards-protocols`,
`asset-rights`, and `measurement-economics`. Track names carry no subject word.

The **subject** axis is `crawler`, `agent`, `both`, or `unknown`. Composition
replaces proliferation: agent regulation is `policy-regulation` × `agent`, and a
future agent lawsuit is `litigation-legal` × `agent` with no new track.

Tracks roll up to five fronts: `access-discovery`, `agents-identity`,
`rights-markets`, `governance-law`, and `measurement-economics`.
`identity-authorization` rolls up to `agents-identity`.

The pre-2026-10 slugs `crawler-controls` and `agentic-web` remain in existing
content and resolve to `access-controls` and `platform-ecosystem` at read time,
in `pipeline/taxonomy.py`'s `TRACK_ALIASES` and `site/src/lib/taxonomy.ts`'s
`normalizeTrack`. Content is never rewritten.

## Current architecture

```text
pipeline/
├── check.py                   # daily orchestration and stage-aware health
├── evidence.py                # immutable evidence store and replay queue
├── event_writer.py            # schema-v2 development records
├── trends.py                  # durable trend transitions
├── weekly_intelligence.py     # completed weekly issue generation
└── fetchers/                  # HTML, RSS, GitHub, IETF, Gemini search/listing, xAI X Search, CF Browser

content/
├── evidence/                  # replayable evidence records
├── events/                    # current schema-v2 developments only
├── legacy-events/             # frozen schema-v1 records
├── snapshots/                 # source snapshots
└── raw/                       # discovery corpus

data/
├── health.json                # healthy/degraded/critical/unknown
├── trends.json                # persistent trend state
└── intelligence/YYYY-Www.json

entities/
├── protocols.yaml             # controlled protocol registry; pipeline reads, never writes
└── players.yaml               # controlled player registry; pipeline reads, never writes

sources.yaml                   # source tier, role, track, and fetch configuration
site/                          # Astro static publication
.github/workflows/
├── daily-check.yml            # manual legacy Daily Check
└── weekly-reading.yml         # manual legacy Weekly Intelligence
```

The archive links to the final `/archive/field-ledger`, `/intelligence`, `/fronts/{front}`, `/developments`, and `/sources` views. Event details keep `/events/{slug}`. Old `/reading` dispatches and schema-v1 events retain their original routes and collection boundaries.

## Source and evidence rules

- Primary and official sources are the basis for factual claims and trend movement.
- `gemini_search` sources are commentary/discovery leads. They cannot independently advance a trend.
- The legacy job's `x-discovery` lane covers all five fronts in one combined call when manually run. It applies the freshness and exclusivity gate in `pipeline/x_novelty.py` and stores the verdict as `discovery_metadata.novelty`. Linked article reads and optional private and Wayback archives use `pipeline/article_reader.py` and `pipeline/article_archive.py`. Public evidence stores per-link provenance and hashes. Historical `saved_copies`, `archived_copies`, `key_facts`, and `fact_coverage` remain readable. Private archive and Wayback writes are explicitly environment-gated. Never make the private archive repository public. Signals never become events or move trends.
- Bot-management vendor blogs (`akamai-blog`, `fastly-blog`, `imperva-blog`, `human-blog`) are specialist sources that match keywords on the title only (`keyword_filter_scope: title`), because nearly every security post body mentions "AI" or "bot". akamai.com and humansecurity.com block declared crawlers, Cloudflare Browser Run included; never spoof a browser or bypass that. Instead `pipeline/grounded_reader.py` reads the article through Gemini's Google Search grounding: `akamai-blog` (FeedBurner titles, `enrich_via: gemini_grounded`) is read per item, and `human-blog` (`type: gemini_listing`) discovers posts with a grounded listing query and then reads each one. Only grounding-citation URLs are trusted, never URLs in Gemini's answer text, and a read counts only if a citation is the article itself (same host and final path segment). An article not yet indexed stays `fetched` in the replay queue for 7 days. The notes are never committed; evidence keeps `discovery_metadata.grounded_read`. Sources with `archive_primary: true` get a Wayback snapshot of each material item's article URL, listed as `archived_copies`.
- Evidence is written before analysis and remains available if analysis fails. A later run replays pending evidence instead of refetching or losing it.
- HTML and IETF sources establish a silent baseline on first observation. Do not backfill history for newly added canonical sources.
- RSS and GitHub sources retain their bounded catch-up behavior.
- Protocol repositories (`a2a-spec`, `ucp-spec`, `x402-spec`, `acp-spec`, `ap2-spec`, plus `mcp-spec` and `web-bot-auth-repo`) are `github_repo` sources. `pr_path_globs` (fnmatch against changed files) keeps only merged PRs that touch the specification; a PR passes on a `pr_labels` match or a path match.
- Full-text feeds of paid or personal publications (`stratechery`, `simon-willison`) set `evidence_excerpt_chars`: analysis reads the whole item in the run that fetched it, but the public evidence store keeps only the excerpt and the hash of the full text. A later replay sees only the excerpt.
- HTML fetching may follow a bounded explicit page relocation; do not add unrestricted crawling.
- Cloudflare-challenged sources use `cf_browser_run` only when ordinary HTML fetches cannot recover the content.

## Health and publication rules

Health is stage-aware:

- `healthy`: required work completed and no material degradation
- `degraded`: enough required work completed for publication, with partial failures recorded
- `critical`: required coverage is insufficient or a blocking stage failed
- `unknown`: health is absent, stale, or uses an unsupported schema

Weekly issues also list up to eight material developments from specialist-tier feed items (`status: reported`) in the window under `reported_developments`. They are shown as "Reported · not verified" and never enter the track ledger, trends, executive shifts, source ledger, or model synthesis.

The historical site footer uses the last fully successful legacy run. Lab pages
show their own snapshot time. Weekly Intelligence refuses to publish from
critical or stale health. Completed issues live under `data/intelligence/` and
trend state persists in `data/trends.json`.

## Commands

```bash
uv sync
uv run pytest
uv run ruff check pipeline tests

# Inspect one source without committing pipeline output
uv run python -m pipeline.check --dry-run --only <source-slug>

# Legacy manual entry points, using production providers when configured
uv run python -m pipeline.check
uv run python -m pipeline.weekly_intelligence

# Worker fixture verification from the repository root
node --no-warnings --experimental-strip-types --test lab/tests/*.test.mjs
site/node_modules/.bin/tsc --project lab/tsconfig.json

# Site verification
cd site
npm ci
npm run check
npm run build
npm run dev
```

The Astro dev server is at `http://localhost:4321`. Restart it after pipeline content changes if a content collection appears stale.

## Secrets and operations

GitHub Actions supplies secrets for the legacy workflows at runtime. The active
paid capability in the lab is the optional single short-brief Gemini request.

- `GEMINI_API_KEY` — every LLM call in the pipeline: relevance checks, event analysis, weekly synthesis, and map readings (`GeminiStructuredModel`, model from the workflow's `GEMINI_ANALYSIS_MODEL`: `gemini-3.8-flash` for the daily and backfill runs, `gemini-4-argon` for the once-a-week Weekly Intelligence synthesis)
- `ANTHROPIC_API_KEY` — still configured and passed to `map-readings.yml`, but no current pipeline code reads it
- `XAI_API_KEY` — X discovery (`x-discovery`); the model comes from the workflow's `XAI_DISCOVERY_MODEL`
- `ARCHIVE_DEPLOY_KEY` — SSH deploy key with write access to the private `yangtai1105/crawlerpolicy-archive` repository only
- `GITHUB_TOKEN` — higher-rate authenticated GitHub source fetching
- `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_EMAIL`, `CLOUDFLARE_CRAWLER_API_KEY` — Browser Rendering sources
- `ALERT_EMAILS`, `RESEND_API_KEY` — reserved workflow placeholders; no current alerter consumes them

Manual workflow triggers:

```bash
gh workflow run daily-check.yml
gh workflow run weekly-reading.yml
```

Both workflows commit generated artifacts back to the active branch. The daily workflow preserves partial results even when the overall run is critical, then exits non-zero so the failure remains visible.

## Editing invariants

- Add sources through `sources.yaml`; assign canonical track, source tier, and source role.
- Preserve legacy records as read-only archive material. Do not mix `content/legacy-events` into current loaders or counts.
- Historical routes retain their legacy loaders. The lab and current short briefs use their own schema and coverage state.
- Run Python tests and Ruff plus Astro check/build before pushing. Check staged changes for secrets.
