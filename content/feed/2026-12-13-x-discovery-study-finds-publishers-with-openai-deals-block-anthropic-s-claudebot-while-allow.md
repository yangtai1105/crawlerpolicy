---
schema_version: 1
slug: x-discovery-study-finds-publishers-with-openai-deals-block-anthropic-s-claudebot-while-allow
title: "Study Finds Publishers With OpenAI Deals Block Anthropic's ClaudeBot While Allowing GPTBot"
source: x-discovery
source_tier: commentary
status: signal
primary_track: licensing-monetization
tracks:
  - licensing-monetization
  - access-controls
  - platform-ecosystem
  - measurement-economics
actors:
  - "OpenAI"
  - "Anthropic"
  - "PPC Land"
subject: crawler
event_date: 2026-12-13T06:03:13+00:00
published_at: 2026-12-13T06:03:13+00:00
detected_at: 2026-12-13T23:30:23.896159+00:00
source_urls:
  - "https://x.com/PPCLAND/status/2131993324424687984"
  - "https://ppc.land/12-news-sites-with-openai-deals-turn-away-anthropics-crawler-not-openais/"
change_kind: material
importance: 0.68
confidence: high
evidence_ids:
  - "x-discovery--2868bd431531a59e"
trend_signals:
  - selective crawler blocking tied to licensing agreements
  - balkanization of AI web training access
players:
  - "openai"
  - "anthropic"
protocols:
  - "robots-txt"
backfilled: false
---

## Summary

A study of 65 media outlets revealed that twelve news sites from nine publishers holding content licensing agreements with OpenAI block Anthropic's ClaudeBot while permitting OpenAI's GPTBot. Overall, 52 of the 65 analyzed outlets disallow at least one AI training crawler in their robots.txt files.

## Key facts

- A study of 65 media outlets found that 52 block at least one AI training crawler via robots.txt.
- Twelve news sites across nine publishers with OpenAI licensing deals updated robots.txt to block Anthropic's ClaudeBot while permitting OpenAI's GPTBot.
- The analysis was reported by PPC Land based on a study of publisher robots.txt configurations.

## Insight

Robots.txt directives are functioning as bilateral commercial enforcement tools rather than universal opt-outs, with publishers selectively permitting access exclusively to paid licensing partners.

## Implication

AI developers without commercial licensing pacts face fragmented web access and competitive disadvantages in training data access compared to incumbents with established publisher deals.

## Why it matters

The findings demonstrate empirical proof that publisher crawler access is rapidly balkanizing along transactional boundaries, turning standard web protocols into pay-to-crawl gatekeeping mechanisms.

## Evidence

- [Primary source](https://x.com/PPCLAND/status/2131993324424687984)
- [Supporting source 2](https://ppc.land/12-news-sites-with-openai-deals-turn-away-anthropics-crawler-not-openais/)
- Evidence ID: `x-discovery--2868bd431531a59e`
