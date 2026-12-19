---
schema_version: 2
slug: cloudflare-web-bot-auth-optimizes-key-caching-and-hardens-directory-proxy-in-ref
title: "Cloudflare Web Bot Auth Optimizes Key Caching and Hardens Directory Proxy in Reference Implementations"
source: web-bot-auth-repo
source_tier: primary
primary_track: identity-authorization
tracks:
  - identity-authorization
  - standards-protocols
  - access-controls
actors:
  - "Cloudflare"
event_date: 2026-12-18T16:53:05+00:00
published_at: 2026-12-18T16:53:05+00:00
detected_at: 2026-12-19T13:52:39.895934+00:00
source_url: "https://github.com/cloudflare/web-bot-auth/pull/241"
change_kind: material
importance: 0.45
confidence: high
evidence_ids:
  - "web-bot-auth-repo--106157a03672d46e"
---

## Development

Cloudflare updated its Web Bot Auth reference implementations to optimize cryptographic key handling and harden its directory proxy endpoint. The update caches Ed25519 and ML-DSA-44 signers at module scope, checks key IDs before calling WebCrypto key import, and enforces strict MIME types on proxied directory responses. Similar key reuse optimizations were extended across the signing Worker, browser extension, and HTTPie integration.

## Key facts

- Cloudflare modified six files (+118 / -32 diff) across the Web Bot Auth repository's Worker, browser extension, and HTTPie examples.
- In `verification-workers`, local Ed25519 and ML-DSA-44 signers and example directories are cached at module scope.
- `verification-workers` checks `jwkToKeyID` before calling `verifierFromJWK` in `resolveVerifier`, ensuring a 100-key remote directory triggers at most one WebCrypto `importKey` operation per request.
- The `/v0/api/proxy-directory` endpoint adds `X-Content-Type-Options: nosniff` and downgrades non-JSON upstream `Content-Type` headers to `text/plain; charset=utf-8` so responses cannot render as HTML or SVG on the worker origin.
- `signing-worker`, `browser-extension`, and `httpie-web-bot-auth` now reuse parsed signers and JWK files across requests instead of re-importing or re-reading them for each outgoing request.

## Why it matters

If cryptographic verification adds non-trivial CPU overhead per request, origin web services cannot deploy real-time bot authentication at line rate.

## Trend impact

- cryptographic bot authentication
- edge verification optimization
- post-quantum signature adoption

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/241)
- Evidence ID: `web-bot-auth-repo--106157a03672d46e`

