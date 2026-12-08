---
schema_version: 2
slug: cloudflare-web-bot-auth-updates-rfc-9309-compliance-field-to-boolean-per-draft-0
title: "Cloudflare Web Bot Auth Updates RFC 9309 Compliance Field to Boolean per draft-04 Registry Spec"
source: web-bot-auth-repo
source_tier: primary
primary_track: standards-protocols
tracks:
  - standards-protocols
  - access-controls
  - identity-authorization
actors:
  - "Cloudflare"
event_date: 2026-12-08T16:05:36+00:00
published_at: 2026-12-08T16:05:36+00:00
detected_at: 2026-12-08T20:02:39.460118+00:00
source_url: "https://github.com/cloudflare/web-bot-auth/pull/230"
change_kind: material
importance: 0.50
confidence: high
evidence_ids:
  - "web-bot-auth-repo--74a9778a29eeb579"
---

## Development

Cloudflare updated its Web Bot Auth Rust and TypeScript libraries to align with draft-meunier-webbotauth-registry-04. The change switches the rfc9309-compliance metadata field to a boolean data type across both implementations and updates the demo worker card. This update resolves issue #214 in the repository.

## Key facts

- Pull Request #230 resolves issue #214 in the Cloudflare Web Bot Auth repository.
- The change updates rfc9309-compliance to a boolean data type in both Rust and TypeScript implementations.
- The modification aligns the implementation with draft-meunier-webbotauth-registry-04.
- The commit updates the demo worker card to reflect the revised boolean schema.

## Why it matters

As edge infrastructure moves from heuristic bot scoring to cryptographically verifiable identity, slight schema mismatches in crawler policy compliance flags can invalidate legitimate bot signatures at the edge.

## Trend impact

- cryptographic-bot-identity
- robots-exclusion-protocol-modernization

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/230)
- Evidence ID: `web-bot-auth-repo--74a9778a29eeb579`

