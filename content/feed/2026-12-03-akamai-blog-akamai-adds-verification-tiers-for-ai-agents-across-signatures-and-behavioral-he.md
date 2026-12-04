---
schema_version: 1
slug: akamai-blog-akamai-adds-verification-tiers-for-ai-agents-across-signatures-and-behavioral-he
title: "Akamai Adds Verification Tiers for AI Agents Across Signatures and Behavioral Heuristics"
source: akamai-blog
source_tier: specialist
status: reported
primary_track: identity-authorization
tracks:
  - access-controls
  - identity-authorization
  - measurement-economics
  - standards-protocols
actors:
  - "Akamai"
  - "OpenAI"
  - "Google"
  - "Visa"
  - "Mastercard"
  - "IETF"
subject: both
event_date: 2026-12-03T14:00:00+00:00
published_at: 2026-12-03T14:00:00+00:00
detected_at: 2026-12-04T16:40:00.398471+00:00
source_urls:
  - "https://www.akamai.com/blog/security/2026/dec/signed-vs-signaled-what-ai-agent-identity-proves"
change_kind: material
importance: 0.76
confidence: high
evidence_ids:
  - "akamai-blog--d568bf4298305167"
trend_signals:
  - cryptographic-agent-verification
  - protocol-neutral-edge-enforcement
  - transactional-agent-delegation
players:
  - "akamai"
  - "openai"
  - "google"
  - "visa"
  - "mastercard"
  - "ietf"
protocols:
  - "web-bot-auth"
  - "robots-txt"
  - "rsl"
  - "mcp"
  - "a2a"
  - "acp"
position_claims:
  - player: "akamai"
    protocol: "web-bot-auth"
    status: shipped
backfilled: false
---

## Summary

Akamai has updated its Bot & Agent Control and Web Security Analytics platforms to classify incoming automated traffic by verification method, distinguishing between cryptographically signed requests and signal-verified heuristics. The framework defines four confidence tiers—Unknown, Suspected, Declared, and Verified—to evaluate whether delegated AI agents can browse, authenticate, or execute transactions. Akamai reported that 37% of customers seeing AI bots were actively mitigating at least one AI bot category by November 2026, up from 11% a year earlier.

## Key facts

- Akamai Bot & Agent Control introduced a verification method dimension in Web Security Analytics to categorize traffic into signal-verified (headers, IPs, ASNs, TLS fingerprints) and cryptographically signed (Web Bot Auth, Know Your Agent).
- Akamai tracks four identity confidence levels for agents: Unknown (behavior only), Suspected (inferred behavioral signatures), Declared (published User-Agent and IP ranges), and Verified (cryptographic proof via RFC 9421 or tokens).
- As of November 2026, 37% of Akamai customers seeing AI bot traffic actively mitigated at least one AI bot, up from 11% in November 2025.
- Despite increased mitigation adoption, 94% of AI bot traffic observed by Akamai remains configured to monitor rather than mitigate, with no single bot category exceeding 4% mitigation.
- Akamai defined its protocol posture as 'verify every credential and issue none,' remaining neutral across emerging frameworks including Web Bot Auth, KYA, Visa TAP, and Mastercard Agent Pay.
- Brent Maynard stated: 'AI training crawlers and AI search crawlers only read. AI fetchers and agents act for one person in real time, and only they can log in, redeem, or buy.'
- Brent Maynard emphasized: 'A valid signature on abusive traffic is still abusive traffic,' noting that downstream fraud and payment systems must independently evaluate intent.

## Insight

Edge defenses are decoupling sender identity from operational permission: a cryptographic signature proves who operates an agent but does not prove consumer authorization or benevolent intent, shifting bot mitigation toward endpoint-specific behavioral boundaries.

## Implication

Autonomous commerce operators and browser agents must adopt dual validation strategies—publishing verified network identities or cryptographic signatures for low-risk endpoints while continuing to face behavioral challenges on authentication and checkout paths.

## Why it matters

Unlike read-only scrapers, transactional AI agents log in, redeem points, and purchase on behalf of live customers. Indiscriminate bot blocking now directly rejects paying users, forcing infrastructure providers to govern automated delegation at the protocol level.

## Evidence

- [Primary source](https://www.akamai.com/blog/security/2026/dec/signed-vs-signaled-what-ai-agent-identity-proves)
- Evidence ID: `akamai-blog--d568bf4298305167`
