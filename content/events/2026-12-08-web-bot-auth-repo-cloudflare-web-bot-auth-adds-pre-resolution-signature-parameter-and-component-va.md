---
schema_version: 2
slug: cloudflare-web-bot-auth-adds-pre-resolution-signature-parameter-and-component-va
title: "Cloudflare Web Bot Auth Adds Pre-Resolution Signature Parameter and Component Validation"
source: web-bot-auth-repo
source_tier: primary
primary_track: identity-authorization
tracks:
  - identity-authorization
  - standards-protocols
  - access-controls
actors:
  - "Cloudflare"
event_date: 2026-12-08T09:21:33+00:00
published_at: 2026-12-08T09:21:33+00:00
detected_at: 2026-12-08T20:02:39.460118+00:00
source_url: "https://github.com/cloudflare/web-bot-auth/pull/209"
change_kind: material
importance: 0.48
confidence: high
evidence_ids:
  - "web-bot-auth-repo--c37f914693275d92"
---

## Development

Cloudflare updated its Web Bot Auth verifier to accept requiredComponents and requiredParameters within VerifyOptions. The change passes these constraints directly to the underlying http-message-sig policy so checks occur before the key resolver executes. Previously, deployments requiring elements such as content-digest or a nonce could only enforce them during post-resolution validation after fetching signing keys.

## Key facts

- VerifyOptions now accepts requiredComponents and requiredParameters configuration options.
- Previously, verify() hard-coded requiredComponents to an empty list ([]).
- Deployments requiring extra coverage, such as content-digest or nonce, previously could only check them in validate after the resolver fetched the key.
- Configured requiredComponents and requiredParameters are passed directly to the http-message-sig policy and evaluated before the resolver runs.
- The requiredParameters option adds to existing default parameters: created, expires, keyid, and tag.

## Why it matters

Enforcing signature constraints like content digests and nonces prior to key retrieval protects verifying endpoints from wasted network calls and makes cryptographic bot verification more performant at scale.

## Trend impact

- Early structural validation before remote key resolution
- Standardization of required signature coverage for bot requests

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/209)
- Evidence ID: `web-bot-auth-repo--c37f914693275d92`

