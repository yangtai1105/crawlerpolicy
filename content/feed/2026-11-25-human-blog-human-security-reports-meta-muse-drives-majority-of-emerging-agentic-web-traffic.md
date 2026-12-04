---
schema_version: 1
slug: human-blog-human-security-reports-meta-muse-drives-majority-of-emerging-agentic-web-traffic
title: "HUMAN Security Reports Meta Muse Drives Majority of Emerging Agentic Web Traffic"
source: human-blog
source_tier: specialist
status: reported
primary_track: measurement-economics
tracks:
  - measurement-economics
  - access-controls
  - platform-ecosystem
  - identity-authorization
actors:
  - "HUMAN Security"
  - "Meta"
  - "OpenAI"
  - "Google"
  - "Anthropic"
subject: agent
event_date: 2026-11-25T00:00:00+00:00
published_at: 2026-11-25T00:00:00+00:00
detected_at: 2026-12-04T16:40:00.398471+00:00
source_urls:
  - "https://www.humansecurity.com/learn/resources/meta-muse-europe-e-commerce/"
change_kind: material
importance: 0.72
confidence: high
evidence_ids:
  - "human-blog--4b3ccf0245e48e79"
trend_signals:
  - stealth-agent-traffic
  - agentic-commerce-discovery
  - granular-action-governance
  - regional-agent-verification-friction
players:
  - "human-security"
  - "meta"
  - "openai"
  - "google"
  - "anthropic"
backfilled: false
---

## Summary

HUMAN Security observed that Meta Muse accounted for 64% of all agentic AI traffic across its client network in October 2026, causing October agent traffic to exceed August's total agent volume by fivefold. The cybersecurity firm found that over 90% of observed AI agent traffic is stealth by default, relying on browser extensions, agentic browsers, and cloud sessions rather than standard bot user-agents. While roughly 60% of Meta Muse traffic targets e-commerce discovery pages, regional rollouts face divergent friction, such as mandatory identity verification in the United Kingdom.

## Key facts

- Meta Muse generated 64% of all agentic AI traffic observed across HUMAN Security's customer base in October 2026, following its September 8, 2026 launch in North America.
- Meta Muse traffic in October 2026 was 5 times higher than the total volume of all agentic traffic recorded across HUMAN's network in August 2026.
- Over 90% of agentic traffic observed by HUMAN is 'stealth by default', using cloud sessions, agentic browsers, or extensions that do not identify themselves like classic crawlers.
- Approximately 60% of Meta Muse traffic targets e-commerce websites, and roughly 88% of site visits interact directly with product catalog and search pages for product discovery.
- Unlike the United States where users access Meta Muse via existing Facebook or WhatsApp accounts, UK access requires age verification via passport, driver's license, or credit card details.
- HUMAN Security observed Meta Muse traffic hitting EMEA customer sites, including airlines and retailers, prior to the agent's official European market launch.
- HUMAN Principal Solutions Engineer Mohammed Inshaf advised against blanket blocking: 'This means you could be effectively making your products and services invisible to this growing agentic AI audience.'

## Insight

Unlike traditional crawlers that identify via standard User-Agent headers and obey crawling directives, modern action-oriented AI agents default to masquerading as organic browser traffic, forcing site operators to shift from bot-blocking to granular behavioral governance across discovery, authentication, and checkout.

## Implication

E-commerce platforms and travel booking systems must develop multi-tiered access policies that tolerate product search and catalog ingestion by stealth agents without exposing sensitive account actions or checkout flows to automated exploitation.

## Why it matters

Merchants that rely on traditional bot-blocking defenses risk either inadvertently blocking a massive, surging source of AI-mediated commerce or exposing critical transactional endpoints to unauthenticated autonomous agents.

## Evidence

- [Primary source](https://www.humansecurity.com/learn/resources/meta-muse-europe-e-commerce/)
- Evidence ID: `human-blog--4b3ccf0245e48e79`
