---
schema_version: 1
slug: web-bot-auth-repo-cloudflare-web-bot-auth-aligns-rust-and-typescript-implementations-with-draft-01
title: "Cloudflare Web Bot Auth Aligns Rust and TypeScript Implementations with draft-01 Specification"
source: web-bot-auth-repo
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - identity-authorization
  - platform-ecosystem
actors:
  - "Cloudflare"
  - "IETF"
subject: crawler
event_date: 2026-12-02T15:41:28+00:00
published_at: 2026-12-02T15:41:28+00:00
detected_at: 2026-12-03T09:51:20.622752+00:00
source_urls:
  - "https://github.com/cloudflare/web-bot-auth/pull/208"
change_kind: material
importance: 0.51
confidence: high
evidence_ids:
  - "web-bot-auth-repo--e385e99ae81a7d4b"
trend_signals:
  - cross-language signature parity
  - strict RFC 8941 structured fields enforcement
  - transition to draft-01 bot authentication
development_slug: cloudflare-web-bot-auth-aligns-rust-and-typescript-implementations-with-draft-01
players:
  - "cloudflare"
  - "ietf"
backfilled: false
---

## Summary

Cloudflare updated its Web Bot Auth reference implementations to comply with draft-01 of the IETF HTTP signature protocol specification. The update implements nested signature coverage across Rust and TypeScript libraries and aligns dictionary member selection for signing. Additionally, the TypeScript implementation now strictly rejects RFC 8941 decimal timestamps in favor of structured field integers.

## Key facts

- Pull request #208 aligns the Cloudflare Web Bot Auth repository with [draft-01 of the IETF webbotauth-httpsig-protocol specification](https://datatracker.ietf.org/doc/draft-ietf-webbotauth-httpsig-protocol/01/).
- Nested signature coverage is now implemented in both Rust and TypeScript runtimes due to updated draft language and working group suggestions.
- The Rust signing implementation was adjusted so signing with ';key="sig1"' selects only the inner value of the 'sig1=' member rather than diverging from the header specification.
- The TypeScript implementation now strictly rejects structured fields decimals for timestamps, enforcing integers under [RFC 8941 Section 3.3.1 instead of Section 3.3.2](https://www.rfc-editor.org/rfc/rfc8941.html#name-items).
- The pull request closes repository issues #195, #202, and #203, triggering a patch release for the Rust crate and a minor release for the 0.x TypeScript package.

## Insight

Cryptographic authentication across heterogeneous language ecosystems requires continuous synchronization with evolving working group drafts, where subtle shifts—such as nested signature scopes and strict integer timestamp typing—can cause silent signature validation failures between crawlers and edge verifiers.

## Implication

Crawlers and edge gateways adopting Web Bot Auth must update their TypeScript and Rust dependencies to avoid signature verification rejections stemming from decimal timestamp parsing or mismatched dictionary member signing scopes.

## Why it matters

As the IETF formalizes cryptographic bot identification, maintaining exact cross-language compliance prevents false-positive blocks and ensures legitimate automated agents can authenticate reliably at the edge.

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/208)
- Evidence ID: `web-bot-auth-repo--e385e99ae81a7d4b`
