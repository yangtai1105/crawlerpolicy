---
schema_version: 1
slug: cloudflare-blog-cloudflare-updates-agreements-and-privacy-policy-to-clarify-network-data-and-age
title: "Cloudflare Updates Agreements and Privacy Policy to Clarify Network Data and Agent Telemetry Ownership"
source: cloudflare-blog
source_tier: specialist
status: reported
primary_track: access-controls
tracks:
  - access-controls
  - policy-regulation
  - identity-authorization
actors:
  - "Cloudflare"
subject: both
event_date: 2026-12-14T17:16:25+00:00
published_at: 2026-12-14T17:16:25+00:00
detected_at: 2026-12-15T04:32:54.805689+00:00
source_urls:
  - "https://blog.cloudflare.com/terms-and-privacy-policy-update/"
change_kind: material
importance: 0.72
confidence: high
evidence_ids:
  - "cloudflare-blog--59d99d923361c975"
trend_signals:
  - agent-vs-bot-classification
  - telemetry-ownership-clarification
  - ai-threat-automation
players:
  - "cloudflare"
backfilled: false
---

## Summary

Cloudflare announced updates to its Enterprise Subscription Agreement, Self-Serve Subscription Agreement, and Privacy Policy, taking effect on January 15, 2027. The revised agreements explicitly define proprietary "Network Data" to include technical artifacts like JA4 fingerprints, DNS data, URLs, and Threat Intelligence Data used to detect automated threats and differentiate bots from user agents. The updates also incorporate an EU Data Act Addendum, formalize usage-based developer product terms, and consolidate data processing commitments into the Data Processing Addendum.

## Key facts

- Updates to the Enterprise Subscription Agreement (ESA), Self-Serve Subscription Agreement (SSA), and Privacy Policy will take effect on January 15, 2027.
- Cloudflare clarified that "Network Data" belongs to Cloudflare and explicitly includes "technical artifacts like 'JA4 fingerprints' alongside DNS data and URLs, as well as Threat Intelligence Data."
- Threat Intelligence Data powers bot detection, DDoS protection, fraud prevention, and AI Gateway prompt detection across Cloudflare's network of more than a trillion requests a day.
- Cloudflare noted that automated traffic now requires nuanced classification: "distinguishing a human from a bot is not enough: customers may want to welcome an agent acting on someone’s behalf while blocking automation intended to commit fraud or cause disruption."
- Cloudflare's Threat Intelligence team reported that daily requests of AI penetration testing and exploitation tools have grown by more than 6,000% since early September.
- "Customer Data"—consisting of "Customer Content" and "Customer Logs"—belongs to customers, and commitments regarding data processed on their behalf are now captured exclusively in the Data Processing Addendum (DPA).
- The ESA formally incorporates a new Data Act Addendum to align with European Union compliance obligations, and the service age threshold is lowered from 18 to 16.

## Insight

By explicitly codifying technical identifiers like JA4 fingerprints, URLs, and threat telemetry as proprietary "Network Data" rather than "Customer Data," Cloudflare establishes clear legal rights to analyze traffic characteristics across its network to distinguish authorized user agents from hostile automation.

## Implication

Enterprises and web operators relying on Cloudflare gain clearer contractual terms around automated traffic classification, while AI agent operators and scrapers will encounter telemetry ingestion and fingerprinting backed by codified terms of service across more than a trillion daily requests.

## Why it matters

As automated traffic evolves from straightforward scrapers to delegated AI agents and rapid vulnerability scanners, infrastructure intermediaries need explicit contractual authorization to aggregate and operationalize behavioral telemetry across customer boundaries.

## Evidence

- [Primary source](https://blog.cloudflare.com/terms-and-privacy-policy-update/)
- Evidence ID: `cloudflare-blog--59d99d923361c975`
