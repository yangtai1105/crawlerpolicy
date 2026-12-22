---
schema_version: 1
slug: datadome-blog-datadome-details-multi-layer-defenses-against-scrapers-and-ai-agent-evasion
title: "DataDome Details Multi-Layer Defenses Against Scrapers and AI Agent Evasion"
source: datadome-blog
source_tier: specialist
status: reported
primary_track: access-controls
tracks:
  - access-controls
  - platform-ecosystem
  - measurement-economics
actors:
  - "DataDome"
  - "YesWeHack"
subject: both
event_date: 2026-12-22T08:00:09+00:00
published_at: 2026-12-22T08:00:09+00:00
detected_at: 2026-12-22T15:35:10.569278+00:00
source_urls:
  - "https://datadome.co/bot-management-protection/how-to-bypass-datadome/"
change_kind: material
importance: 0.65
confidence: high
evidence_ids:
  - "datadome-blog--18f68939e3aec444"
trend_signals:
  - Shift from point-in-time token checks to continuous session intent scoring
  - Granular policy enforcement for AI agents (allow, rate limit, time-box, monetize, block)
  - Growing ubiquity of AI agent obfuscation and unverified user agents
players:
  - "datadome"
protocols:
  - "mcp"
backfilled: false
---

## Summary

Bot protection vendor DataDome published an analysis explaining why single-token solver services and client-side reverse engineering cannot sustain large-scale scraping or bypasses. The company highlighted its intent-based detection engine and Agent Trust management system, which continuously scores automated traffic across sessions. DataDome also cited threat research finding that 80% of AI agents fail to properly identify themselves.

## Key facts

- DataDome stated that bypassing its protection at scale is not possible because it evaluates intent continuously across full sessions rather than relying on isolated tokens or identity checks.
- Decisions across client- and server-side signals execute in under 2 milliseconds (p99) across web, mobile, APIs, and MCP servers.
- DataDome's Galileo threat research team found that 80% of AI agents do not properly identify themselves via user-agent strings or IP ranges.
- DataDome's 2026 State of Bot & Agent Security Report recorded that bad bot traffic grew 124% over 12 months, while AI bot requests to login pages surged from 11.9 million in January 2026 to 99.7 million in June 2026.
- Testing across 20,000+ sites revealed that only 2.4% stopped every bot and agent type thrown at them.
- DataDome's Agent Trust feature scores AI agents, agentic browsers, and LLM crawlers on a 100-point scale, allowing customers to allow, rate limit, time-box, monetize, or block requests.
- DataDome hosts a public bot bounty program on [YesWeHack](https://yeswehack.com/programs/datadome-bot-bounty), which it claims 'has seen zero successful hacking attempts.'

## Insight

Anti-bot architecture has shifted fundamentally away from point-in-time perimeter checks—such as CAPTCHA solving or static token validation—toward continuous intent scoring and session-wide behavioral modeling that spans web endpoints, APIs, and MCP servers.

## Implication

Scraping operations and agentic AI platforms relying on solver-as-a-service APIs, token replays, and header spoofing will face diminishing returns and escalating costs as multi-layer behavioral filters flag post-challenge activity.

## Why it matters

As AI agents and scrapers proliferate, bot management vendors are treating agent identity claims as inherently untrustworthy, forcing operators into structured commercial relationships or sophisticated continuous behavioral emulation.

## Evidence

- [Primary source](https://datadome.co/bot-management-protection/how-to-bypass-datadome/)
- Evidence ID: `datadome-blog--18f68939e3aec444`
