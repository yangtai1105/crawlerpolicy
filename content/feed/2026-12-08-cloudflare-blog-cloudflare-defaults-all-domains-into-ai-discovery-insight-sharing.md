---
schema_version: 1
slug: cloudflare-blog-cloudflare-defaults-all-domains-into-ai-discovery-insight-sharing
title: "Cloudflare Defaults All Domains into AI Discovery Insight Sharing"
source: cloudflare-blog
source_tier: specialist
status: reported
primary_track: search-discovery
tracks:
  - search-discovery
  - access-controls
  - platform-ecosystem
  - measurement-economics
actors:
  - "Cloudflare"
  - "OpenAI"
subject: both
event_date: 2026-12-08T19:06:08+00:00
published_at: 2026-12-08T19:06:08+00:00
detected_at: 2026-12-08T20:02:39.460118+00:00
source_urls:
  - "https://blog.cloudflare.com/ai-discovery/"
change_kind: material
importance: 0.85
confidence: high
evidence_ids:
  - "cloudflare-blog--3bd8524d8a7207eb"
trend_signals:
  - network-level indexing signals replacing link-graph discovery
  - default-opt-out data-sharing models from edge infrastructure providers
  - CDN-operated change verification to curb redundant crawler bandwidth
players:
  - "cloudflare"
  - "openai"
backfilled: false
---

## Summary

Cloudflare announced it will enable a new default feature called "Share site and page insights" across all domains on all plans, expanding a pilot run with OpenAI to its entire network. New signups receive the setting starting December 8, 2026, while existing sites will have metadata shared with qualifying AI crawlers starting January 15, 2027 unless opted out. The shared data informs search and AI services about URL existence, page freshness, and traffic interest without exposing raw page content.

## Key facts

- An October research pilot covering ~1% of Cloudflare's network enabled OpenAI to discover and index hundreds of millions of public pages it had not previously seen.
- Cloudflare is expanding the feature, named 'Share site and page insights', to every site across all plans by default.
- New sites are enrolled from signup starting December 8, 2026, while insights for existing sites will begin being sent on January 15, 2027.
- Site owners can opt out via a single switch under 'Agent Readiness → Overview' in the Cloudflare dashboard.
- Shared insights include public URLs, whether they load, page type (such as web page, RSS feed, or API endpoint), change indications, and aggregate interest metrics, while excluding page content and visitor identifiers.
- In November 2026, more than 30% of named crawler requests observed by Cloudflare were redundant fetches of the same data.
- Cloudflare will share insights exclusively with services whose crawlers follow its responsible AI bot principles, and existing WAF, bot management, and AI Crawl Control rules remain enforced.
- Cloudflare plans to launch a dedicated verifier bot that checks fetchability and detects changes, including for JavaScript-rendered pages, restricted to sites sharing insights.

## Insight

Instead of waiting for crawlers to discover rarely linked URLs or burn resources re-crawling unchanged pages, Cloudflare is acting as a centralized discovery broker by aggregating network traffic telemetry into push-style indexing hints for compliant AI bots.

## Implication

AI services that follow Cloudflare's responsible bot principles will gain indexed access to previously hard-to-find long-tail web pages, while publishers must audit their Cloudflare Agent Readiness dashboard if they wish to opt out before metadata broadcast begins.

## Why it matters

By converting transit traffic into discovery metadata by default for an entire CDN network, Cloudflare fundamentally changes how the long-tail web is surfaced to AI models while shifting crawler discovery from edge-driven scraping to intermediary-driven telemetry.

## Evidence

- [Primary source](https://blog.cloudflare.com/ai-discovery/)
- Evidence ID: `cloudflare-blog--3bd8524d8a7207eb`
