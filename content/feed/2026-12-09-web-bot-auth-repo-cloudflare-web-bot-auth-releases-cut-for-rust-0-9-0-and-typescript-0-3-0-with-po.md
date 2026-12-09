---
schema_version: 1
slug: web-bot-auth-repo-cloudflare-web-bot-auth-releases-cut-for-rust-0-9-0-and-typescript-0-3-0-with-po
title: "Cloudflare Web Bot Auth Releases Cut for Rust 0.9.0 and TypeScript 0.3.0 with Post-Quantum ML-DSA-44 Support"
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
subject: both
event_date: 2026-12-09T14:42:31+00:00
published_at: 2026-12-09T14:42:31+00:00
detected_at: 2026-12-09T23:06:42.036876+00:00
source_urls:
  - "https://github.com/cloudflare/web-bot-auth/pull/237"
change_kind: material
importance: 0.53
confidence: high
evidence_ids:
  - "web-bot-auth-repo--4348911c8b3685f2"
trend_signals:
  - cryptographic-bot-identity
  - post-quantum-edge-auth
  - ietf-bot-authentication-convergence
development_slug: cloudflare-web-bot-auth-releases-cut-for-rust-0-9-0-and-typescript-0-3-0-with-po
players:
  - "cloudflare"
  - "ietf"
protocols:
  - "robots-txt"
backfilled: false
---

## Summary

Cloudflare prepared coordinated releases for its Web Bot Auth reference implementations, bumping the Rust crates to version 0.9.0 and TypeScript packages to 0.3.0. The updates enforce breaking schema changes, including boolean `rfc9309-compliance` and non-exhaustive enums, while aligning verification with `draft-ietf-webbotauth-httpsig-protocol-01`. Both runtimes also gain support for post-quantum ML-DSA-44 signatures and verifier algorithm precedence.

## Key facts

- Rust crates web-bot-auth and http-signature-directory are bumped to version 0.9.0 with breaking changes marking public enums #[non_exhaustive].
- Signature Agent Cards remove legacy array support and make rfc9309-compliance strictly boolean across both Rust and TypeScript implementations.
- Both Rust and TypeScript packages introduce post-quantum ML-DSA-44 support, verifier algorithm precedence, and signature fallback past unknown keys.
- Verification logic is updated across runtimes to align with draft-ietf-webbotauth-httpsig-protocol-01 and tighten Signature-Agent URI and authority validation.
- TypeScript package jsonwebkey-thumbprint reaches version 0.2.0 to add RFC 9964 AKP JWK thumbprint support required for ML-DSA-44.
- TypeScript package http-message-sig reaches 0.4.0, adding RFC 3986 percent-encoded @query-param support, excluding fragments from @target-uri, and restricting ASCII validation to covered fields.
- Rust crates add a pluggable CryptoBackend behind the rust_crypto feature and implement FromStr for Algorithm.

## Insight

By bundling post-quantum ML-DSA-44 cryptography alongside draft-01 IETF protocol alignment, Cloudflare is actively standardizing future-proof cryptographic identities for web bots before the underlying IETF draft reaches final RFC status.

## Implication

Developers building or maintaining crawler signing pipelines and edge verification middleware must update their Signature Agent Cards to use boolean RFC 9309 compliance flags and ensure their parsers conform to draft-01 URI authority rules to prevent validation failures at the edge.

## Why it matters

Edge verifiers reject traffic when cryptographic schemas diverge; synchronizing the Rust and TypeScript reference implementations ensures automated bots and edge gatekeepers share identical signing, key discovery, and validation mechanics across production environments.

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/237)
- Evidence ID: `web-bot-auth-repo--4348911c8b3685f2`
