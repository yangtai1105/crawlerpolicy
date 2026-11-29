# Crawler Policy Lab

[Crawler Policy](https://crawlerpolicy.com) measures how training crawlers, AI
search and retrieval crawlers, and user-directed agents access public websites.
Each finding can be traced to the version of `robots.txt` served during the
experiment, a matched test page, and the request's identity evidence. The site
also publishes short updates from official sources and preserves its earlier
intelligence publication in the archive.

## Repository

- [Cloudflare lab](lab/README.md) serves matched tests, verifies inbound WBA and
  Poppy signatures, and publishes daily data snapshots.
- [Identity registry](lab/registry.json) records the public evidence for
  operators, crawler identities, and downstream content policies.
- [Short briefs](pipeline/news.py) check official sources daily. Each UTC day
  permits one optional Gemini Flash-Lite request for up to three items.
- [Astro site](site/README.md) presents the lab, news, and historical publications.
- [Project guide](CLAUDE.md) describes the measurement and archive invariants.

## Local verification

```bash
uv run pytest
uv run ruff check pipeline tests
node --no-warnings --experimental-strip-types --test lab/tests/*.test.mjs

cd site
npm run check
npm run build
npm run dev
```

Cloudflare resource setup, public probe configuration, and opt-in workflow
variables are documented in the [launch runbook](lab/README.md).
