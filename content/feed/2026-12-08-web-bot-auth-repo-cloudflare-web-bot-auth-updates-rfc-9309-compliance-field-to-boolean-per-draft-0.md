---
schema_version: 1
slug: web-bot-auth-repo-cloudflare-web-bot-auth-updates-rfc-9309-compliance-field-to-boolean-per-draft-0
title: "Cloudflare Web Bot Auth Updates RFC 9309 Compliance Field to Boolean per draft-04 Registry Spec"
source: web-bot-auth-repo
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - access-controls
  - identity-authorization
actors:
  - "Cloudflare"
subject: crawler
event_date: 2026-12-08T16:05:36+00:00
published_at: 2026-12-08T16:05:36+00:00
detected_at: 2026-12-08T20:02:39.460118+00:00
source_urls:
  - "https://github.com/cloudflare/web-bot-auth/pull/230"
change_kind: material
importance: 0.50
confidence: high
evidence_ids:
  - "web-bot-auth-repo--74a9778a29eeb579"
trend_signals:
  - cryptographic-bot-identity
  - robots-exclusion-protocol-modernization
development_slug: cloudflare-web-bot-auth-updates-rfc-9309-compliance-field-to-boolean-per-draft-0
players:
  - "cloudflare"
protocols:
  - "robots-txt"
  - "web-bot-auth"
backfilled: false
---

## Summary

Cloudflare updated its Web Bot Auth Rust and TypeScript libraries to align with draft-meunier-webbotauth-registry-04. The change switches the rfc9309-compliance metadata field to a boolean data type across both implementations and updates the demo worker card. This update resolves issue #214 in the repository.

## Key facts

- Pull Request #230 resolves issue #214 in the Cloudflare Web Bot Auth repository.
- The change updates rfc9309-compliance to a boolean data type in both Rust and TypeScript implementations.
- The modification aligns the implementation with draft-meunier-webbotauth-registry-04.
- The commit updates the demo worker card to reflect the revised boolean schema.

## Insight

Emerging cryptographic bot registry specifications are standardizing how automated agents attest to crawler policies, converting adherence assertions like RFC 9309 robots.txt compliance into strict, type-checked boolean metadata.

## Implication

Crawler operators generating Web Bot Auth registry entries and edge verifiers parsing agent declarations must align with the boolean schema to avoid deserialization errors or rejected authentication attempts.

## Why it matters

As edge infrastructure moves from heuristic bot scoring to cryptographically verifiable identity, slight schema mismatches in crawler policy compliance flags can invalidate legitimate bot signatures at the edge.

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/230)
- Evidence ID: `web-bot-auth-repo--74a9778a29eeb579`
