---
schema_version: 1
slug: web-bot-auth-repo-cloudflare-web-bot-auth-adds-multi-signature-fallback-with-strict-downgrade-prot
title: "Cloudflare Web Bot Auth Adds Multi-Signature Fallback with Strict Downgrade Protection"
source: web-bot-auth-repo
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - identity-authorization
  - access-controls
actors:
  - "Cloudflare"
subject: both
event_date: 2026-12-08T09:21:02+00:00
published_at: 2026-12-08T09:21:02+00:00
detected_at: 2026-12-08T20:02:39.460118+00:00
source_urls:
  - "https://github.com/cloudflare/web-bot-auth/pull/225"
change_kind: material
importance: 0.52
confidence: high
evidence_ids:
  - "web-bot-auth-repo--3b643ea03091bd1e"
trend_signals:
  - post-quantum algorithm migration
  - cryptographic crawler authentication
  - fail-closed edge security
development_slug: cloudflare-web-bot-auth-adds-multi-signature-fallback-with-strict-downgrade-prot
players:
  - "cloudflare"
protocols:
  - "web-bot-auth"
backfilled: false
---

## Summary

Cloudflare updated its Web Bot Auth reference implementations in TypeScript and Rust to support graceful signature fallback when an edge verifier does not recognize a key. Fallback only activates when key resolution returns undefined, whereas resolver errors, rank ties, or tampered signatures fail closed immediately.

## Key facts

- In TypeScript, the resolver can now return undefined for an unknown key, which is the only case where verify() moves to the next signature.
- A thrown error during key resolution (such as a directory timeout or 5xx) rejects the request with ResolverFailed immediately rather than triggering a second directory fetch.
- If signature fallback reaches a rank containing more than one signature, verify() throws LabelRequired and refuses to select based on wire order.
- Rust achieves parity via WebBotAuthVerifier::parse_with_keyring(message, &keyring, algorithms), which selects the highest-precedence signature present in the keyring while enforcing allowed_algorithms and returning NoSuchKey if none match.
- Under the security constraint, once a key resolves, any subsequent failure—including bad signatures, policy errors, coverage mismatches, or keyid mismatches—rejects the request without falling back.
- Test suites explicitly verify that a tampered ML-DSA-44 signature with both keys known rejects the request and does not fall back to an accompanying Ed25519 signature.

## Insight

Supporting multi-signature requests during cryptographic migrations introduces downgrade risks; strict fallback rules ensure verifiers fail closed on any validation or network error once a key is resolved, preventing attackers from stripping or corrupting higher-priority post-quantum signatures to force fallback to legacy algorithms.

## Implication

Crawlers and delegated agents deploying hybrid signature schemes (such as ML-DSA-44 paired with Ed25519) can reliably traverse legacy edge verifiers that lack updated keyrings without compromising security on up-to-date verifiers.

## Why it matters

As automated agents transition toward post-quantum cryptography, deterministic signature selection and strict downgrade guards prevent false-positive access blocks and authentication bypasses across heterogeneous web infrastructure.

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/225)
- Evidence ID: `web-bot-auth-repo--3b643ea03091bd1e`
