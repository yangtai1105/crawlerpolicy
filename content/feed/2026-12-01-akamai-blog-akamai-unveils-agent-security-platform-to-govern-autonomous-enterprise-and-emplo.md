---
schema_version: 1
slug: akamai-blog-akamai-unveils-agent-security-platform-to-govern-autonomous-enterprise-and-emplo
title: "Akamai Unveils Agent Security Platform to Govern Autonomous Enterprise and Employee AI Agents"
source: akamai-blog
source_tier: specialist
status: reported
primary_track: identity-authorization
tracks:
  - identity-authorization
  - access-controls
  - platform-ecosystem
actors:
  - "Akamai"
  - "Amazon"
  - "Microsoft"
  - "Google"
  - "Salesforce"
subject: agent
event_date: 2026-12-01T14:00:00+00:00
published_at: 2026-12-01T14:00:00+00:00
detected_at: 2026-12-02T05:26:09.282587+00:00
source_urls:
  - "https://www.akamai.com/blog/security/2026/dec/vision-securing-ai-agents-business-builds-people-use"
change_kind: material
importance: 0.72
confidence: high
evidence_ids:
  - "akamai-blog--0e1eace7c31e109e"
trend_signals:
  - enterprise agent governance
  - agentic least-privilege enforcement
  - multi-platform shadow agent discovery
players:
  - "akamai"
  - "amazon"
  - "microsoft"
  - "google"
protocols:
  - "mcp"
backfilled: false
---

## Summary

Akamai announced Akamai Agent Security, a dedicated platform designed to discover, govern, and protect autonomous AI agents built across cloud ecosystems or adopted by employees. The offering pairs with Akamai Workforce Protector to track agent inventory, enforce least privilege, and prevent prompt manipulation across multiple AI platforms. Commercial availability for Akamai Agent Security is scheduled for the first quarter of 2027.

## Key facts

- Akamai announced Akamai Agent Security alongside its existing Akamai Workforce Protector (formerly LayerX) to secure enterprise-built and employee-adopted AI agents.
- The platform addresses two entry points: business-built agents developed on platforms like Amazon Bedrock, Microsoft Foundry, Google Gemini Enterprise, and Salesforce Agentforce, and employee-adopted agents running on desktops and browsers.
- Commercial availability for Akamai Agent Security is scheduled for the first quarter of 2027, with deployment utilizing out-of-band, agentless scanning that 'takes minutes.'
- Security Technology Group GM Mani Sundaram stated: 'Securing agents means understanding not only the instructions they receive, but what they are authorized and able to do.'
- The system introduces unified agent intelligence across environments supporting Model Context Protocol (MCP) servers, cloud workloads, and AI gateways to detect shadow agents and overprivileged tools.
- Runtime monitoring provides confirmed-impact findings, such as instances where an agent leaks its system prompt or executes unauthorized SQL actions.

## Insight

Edge and network security vendors are pivoting from standard bot and API perimeter protection toward identity, privilege, and runtime authority governance tailored specifically to autonomous agent workflows and protocols like MCP.

## Implication

Enterprise security teams will increasingly audit autonomous agent permissions and tool access across fragmented cloud environments using centralized control planes rather than relying solely on native platform guardrails.

## Why it matters

As AI agents gain credentials to modify databases, process invoices, and execute code, visibility into agent authority and tool execution becomes an essential barrier against prompt injection and shadow automation.

## Evidence

- [Primary source](https://www.akamai.com/blog/security/2026/dec/vision-securing-ai-agents-business-builds-people-use)
- Evidence ID: `akamai-blog--0e1eace7c31e109e`
