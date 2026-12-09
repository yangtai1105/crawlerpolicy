---
schema_version: 1
slug: web-bot-auth-repo-cloudflare-web-bot-auth-restricts-rfc-9421-ascii-validation-to-covered-fields
title: "Cloudflare Web Bot Auth Restricts RFC 9421 ASCII Validation to Covered Fields"
source: web-bot-auth-repo
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - access-controls
actors:
  - "Cloudflare"
subject: crawler
event_date: 2026-12-09T13:36:38+00:00
published_at: 2026-12-09T13:36:38+00:00
detected_at: 2026-12-09T23:06:42.036876+00:00
source_urls:
  - "https://github.com/cloudflare/web-bot-auth/pull/231"
change_kind: material
importance: 0.47
confidence: high
evidence_ids:
  - "web-bot-auth-repo--a44747fbfba88fc9"
trend_signals:
  - cryptographic-bot-verification
  - signature-base-canonicalization
development_slug: cloudflare-web-bot-auth-restricts-rfc-9421-ascii-validation-to-covered-fields
players:
  - "cloudflare"
backfilled: false
---

## Summary

Cloudflare updated its Web Bot Auth repository's http-message-sig component to enforce RFC 9421 ASCII checks during signature field extraction rather than message snapshotting. The update ensures non-ASCII fields covered by a signature on Fetch Request and Response objects fail validation with MalformedField rather than generating mismatched UTF-8 signature bases. It also resolves false validation rejections for descriptors containing non-ASCII headers that are not included in the signature base.

## Key facts

- RFC 9421 Section 2.5 step 4 requires the HTTP signature base to consist strictly of ASCII characters.
- Previously, http-message-sig validated ASCII during descriptor snapshotting, enforcing the check across all descriptor fields regardless of whether they were covered by the signature.
- The previous snapshot check did not run on Fetch Request or Response objects, allowing covered non-ASCII fields like 'café' to enter the signature base as UTF-8 bytes (63 61 66 C3 A9) instead of wire byte E9.
- Covered non-ASCII fields on Fetch Request objects are now rejected with MalformedField.
- A signed request whose uncovered User-Agent contains non-ASCII characters such as 'café' now successfully verifies as a RequestDescriptor instead of failing with MalformedField.
- ASCII validation logic was moved from descriptor snapshots to field extraction so it applies strictly to fields that enter the signature base.
- The update passed 48 tests in http-message-sig, 4 in jsonwebkey-thumbprint, 70 in web-bot-auth, and 38 in verification-workers.

## Insight

Shifting signature base validation from whole-object snapshotting to selective field extraction aligns edge verification strictly with what is signed, preventing unrelated metadata like non-ASCII User-Agent strings from breaking validation while eliminating silent UTF-8 wire encoding divergences.

## Implication

Autonomous agents and edge verifiers using Fetch Request or RequestDescriptor objects will experience fewer false-positive verification rejections on internationalized headers while receiving explicit MalformedField errors if attempting to sign non-ASCII components.

## Why it matters

Cryptographic bot authentication under RFC 9421 relies on exact byte parity between signer and verifier; subtle differences in ASCII validation scope cause legitimate automated requests to be blocked at the edge.

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/231)
- Evidence ID: `web-bot-auth-repo--a44747fbfba88fc9`
