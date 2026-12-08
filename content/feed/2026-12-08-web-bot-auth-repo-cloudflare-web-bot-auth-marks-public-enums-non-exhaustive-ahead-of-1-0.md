---
schema_version: 1
slug: web-bot-auth-repo-cloudflare-web-bot-auth-marks-public-enums-non-exhaustive-ahead-of-1-0
title: "Cloudflare Web Bot Auth Marks Public Enums Non-Exhaustive Ahead of 1.0"
source: web-bot-auth-repo
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - platform-ecosystem
actors:
  - "Cloudflare"
subject: both
event_date: 2026-12-08T16:05:07+00:00
published_at: 2026-12-08T16:05:07+00:00
detected_at: 2026-12-08T20:02:39.460118+00:00
source_urls:
  - "https://github.com/cloudflare/web-bot-auth/pull/229"
change_kind: material
importance: 0.42
confidence: high
evidence_ids:
  - "web-bot-auth-repo--f2e4275fcec538a8"
trend_signals:
  - Rust reference implementations for bot authentication stabilizing ahead of 1.0 release
  - Defensive API design to support ongoing cryptographic algorithm additions without breaking semver
development_slug: cloudflare-web-bot-auth-marks-public-enums-non-exhaustive-ahead-of-1-0
players:
  - "cloudflare"
protocols:
  - "web-bot-auth"
backfilled: false
---

## Summary

Cloudflare's Web Bot Auth library marked its public algorithm, key, and error enums as non-exhaustive ahead of its 1.0 release. The change prevents future algorithm additions and error variants from causing breaking API changes under semantic versioning. This prepares downstream verifiers and signing implementations for backwards-compatible protocol evolution.

## Key facts

- Pull request #229 in the Cloudflare Web Bot Auth repository marks public algorithm, key, and error enums with #[non_exhaustive].
- The change is made ahead of the library's 1.0 release to preserve semantic versioning compliance.
- Tagging enums as #[non_exhaustive] allows future cryptographic algorithms and error variants to be added without introducing breaking changes to downstream Rust consumers.

## Insight

By applying non-exhaustive enum attributes prior to 1.0, the implementation decouples protocol extension from major library version bumps, signaling that the cryptographic identity specification expects frequent additions to supported algorithms and error states.

## Implication

Developers building downstream verifiers and agents must handle wildcard branches when matching on Web Bot Auth algorithms, keys, and errors, ensuring that subsequent spec expansions will not break consumer builds.

## Why it matters

As cryptographic bot authentication moves toward a stable 1.0 reference implementation, establishing API stability guarantees ensures edge gatekeepers and crawlers can adopt new cryptographic suites without breaking integration code.

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/229)
- Evidence ID: `web-bot-auth-repo--f2e4275fcec538a8`
