---
schema_version: 1
slug: human-blog-human-security-measures-123x-surge-in-ai-shopping-agents-over-holiday-weekend
title: "HUMAN Security Measures 123x Surge in AI Shopping Agents Over Holiday Weekend"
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
  - "Anthropic"
  - "Google"
  - "Browserbase"
subject: agent
event_date: 2026-12-01T00:00:00+00:00
published_at: 2026-12-01T00:00:00+00:00
detected_at: 2026-12-03T09:51:20.622752+00:00
source_urls:
  - "https://www.humansecurity.com/learn/blog/ai-agents-black-friday-cyber-monday-2026/"
change_kind: material
importance: 0.80
confidence: high
evidence_ids:
  - "human-blog--69ca8da1882160ee"
trend_signals:
  - agentic commerce scaling
  - session request velocity correlation with transaction completion
  - route-specific merchant access policies replacing blanket bot blocks
players:
  - "human-security"
  - "meta"
  - "openai"
  - "anthropic"
  - "google"
backfilled: false
---

## Summary

AI agent requests across ecommerce sites surged 123x during the 2026 Thanksgiving-to-Cyber Monday shopping weekend compared to 2025, reaching approximately 1 in every 120 requests observed by the HUMAN Defense Platform. Meta's Muse accounted for 78% of all agent requests and 59% of agent-driven orders, while Grok placed 17% of orders despite representing only 4.5% of overall agent traffic. HUMAN Security observed a strict correlation between session request depth and purchase conversion, warning retailers that blanket bot-blocking rules turn away high-intent buying agents while uncalibrated rate limits inadvertently throttle top-converting tools.

## Key facts

- Ecommerce AI agent requests jumped 123x year-over-year during the five-day 2026 holiday shopping weekend, accounting for approximately 1 in every 120 total requests observed by the HUMAN Defense Platform.
- On Black Friday 2026, AI agents generated as many requests to ecommerce sites every 12 minutes as they did over the entire day on Black Friday 2025.
- Meta's Muse dominated traffic volume with 78% of all holiday agent requests and 59% of placed orders, while Grok generated 17% of orders from only 4.5% of overall agent traffic.
- Order conversion strictly correlated with request intensity: Codex Chrome Extension generated ~6x the average request rate and converted at 7.61%, Grok converted at 3.05%, Muse at 0.42%, ChatGPT Agent at 0.26%, and Google Agent at 0.005%.
- Product catalog and search routes absorbed 83% of agent requests, whereas checkouts and payment attempts represented 1.4% of categorized agent traffic.
- HUMAN Security reported that blanket bot policies are counterproductive: 'Blocking all of them would have turned away the agents placing orders. Allowing all of them would have left login and checkout open to every agent on the same terms.'

## Insight

Agent traffic volume does not equal purchasing intent: high-volume agents primarily browse, whereas high-converting agents generate 3x to 6x the average request volume per visit to complete multi-step checkouts, directly challenging traditional rate-limiting and blanket bot mitigation.

## Implication

Ecommerce platforms relying on uniform anti-bot thresholds risk rejecting verified purchasing traffic, pushing online retailers toward route-specific access rules and differentiated rate limits tailored to individual agent identities.

## Why it matters

Autonomous agents have shifted from passive indexing tools to transaction-executing economic actors, forcing web infrastructure teams to balance checkout protection against lost sales.

## Evidence

- [Primary source](https://www.humansecurity.com/learn/blog/ai-agents-black-friday-cyber-monday-2026/)
- Evidence ID: `human-blog--69ca8da1882160ee`
