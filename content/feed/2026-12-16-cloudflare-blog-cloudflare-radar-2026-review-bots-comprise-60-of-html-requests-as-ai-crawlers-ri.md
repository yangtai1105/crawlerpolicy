---
schema_version: 1
slug: cloudflare-blog-cloudflare-radar-2026-review-bots-comprise-60-of-html-requests-as-ai-crawlers-ri
title: "Cloudflare Radar 2026 Review: Bots Comprise 60% of HTML Requests as AI Crawlers Rival Search"
source: cloudflare-blog
source_tier: specialist
status: reported
primary_track: measurement-economics
tracks:
  - measurement-economics
  - search-discovery
  - access-controls
  - platform-ecosystem
  - standards-protocols
actors:
  - "Cloudflare"
  - "Google"
  - "Anthropic"
  - "OpenAI"
  - "Meta"
subject: both
event_date: 2026-12-16T14:01:07+00:00
published_at: 2026-12-16T14:01:07+00:00
detected_at: 2026-12-16T18:40:00.688834+00:00
source_urls:
  - "https://blog.cloudflare.com/radar-2026-year-in-review/"
change_kind: material
importance: 0.75
confidence: high
evidence_ids:
  - "cloudflare-blog--fc34726bb60b6af2"
trend_signals:
  - ai_crawler_parity_with_search
  - agentic_traffic_surge
  - bot_majority_web_traffic
  - declining_googlebot_traffic_share
players:
  - "cloudflare"
  - "google"
  - "anthropic"
  - "openai"
  - "meta"
backfilled: false
---

## Summary

Cloudflare published its 2026 Radar Year in Review, revealing that bots generated approximately 60% of HTML requests across its network as automated traffic expanded by 94% on steady-traffic sites. Search crawlers tripled their share of verified bot traffic to 19% by November 2026, while AI training crawlers closely followed at roughly 18%. Additionally, Anthropic's Claude overtook ChatGPT in AI agent web requests, securing an average 50% share of user-delegated agent volume during the fourth quarter.

## Key facts

- Throughout 2026, approximately 60% of requests for HTML content on Cloudflare's network originated from bots.
- On websites with steady traffic, automated requests grew 94% while human requests across all content types grew 27%.
- Search crawlers tripled their share of verified bot traffic over 2026, accounting for approximately 19% of verified bot requests by November.
- AI training crawlers accounted for approximately 18% of verified bot requests by November 2026, having briefly out-crawled Googlebot beginning in February.
- Google's share of verified bot traffic declined from 37% in January 2026 to 26% in November 2026 as request volume grew from operators like Meta and Anthropic.
- Anthropic's Claude surpassed ChatGPT in AI agent request volume in September 2026, averaging 50% of all AI agent requests in Q4.
- Resource Public Key Infrastructure (RPKI) Route Origin Authorizations (ROAs) expanded to cover seven in 10 IPv4 routes, while ASPA deployments grew roughly 50x from under 100 to about 4,500.
- Post-quantum encryption using hybrid key agreement (X25519MLKEM768) reached 73% of human HTTPS connections to Cloudflare by year-end, up from about 60%.

## Insight

AI training and retrieval-based agents have grown fast enough to rival traditional search indexing in network volume, diluting Google's long-standing dominance of verified bot requests from 37% to 26% over eleven months.

## Implication

Publishers and infrastructure providers must manage infrastructure costs and crawler access rules around two equally massive, distinct automated traffic profiles: traditional search indexing and generative AI ingestion/agent retrieval.

## Why it matters

Network telemetry demonstrates that web automation is fundamentally shifting away from search-exclusive crawling toward parallel search and AI training ingestion, altering the traffic dynamics and server load profiles of open web properties.

## Evidence

- [Primary source](https://blog.cloudflare.com/radar-2026-year-in-review/)
- Evidence ID: `cloudflare-blog--fc34726bb60b6af2`
