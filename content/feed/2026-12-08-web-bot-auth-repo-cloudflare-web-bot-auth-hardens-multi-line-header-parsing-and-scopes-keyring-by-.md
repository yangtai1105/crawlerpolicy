---
schema_version: 1
slug: web-bot-auth-repo-cloudflare-web-bot-auth-hardens-multi-line-header-parsing-and-scopes-keyring-by-
title: "Cloudflare Web Bot Auth Hardens Multi-Line Header Parsing and Scopes KeyRing by Agent Origin"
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
event_date: 2026-12-08T16:35:36+00:00
published_at: 2026-12-08T16:35:36+00:00
detected_at: 2026-12-08T20:02:39.460118+00:00
source_urls:
  - "https://github.com/cloudflare/web-bot-auth/pull/233"
change_kind: material
importance: 0.50
confidence: high
evidence_ids:
  - "web-bot-auth-repo--efa1f25584bdda61"
trend_signals:
  - cryptographic-bot-verification
  - fail-closed-edge-security
development_slug: cloudflare-web-bot-auth-hardens-multi-line-header-parsing-and-scopes-keyring-by-
players:
  - "cloudflare"
protocols:
  - "web-bot-auth"
backfilled: false
---

## Summary

Cloudflare updated its Web Bot Auth reference library to combine multi-line Signature-Input and Signature headers with comma separators before Structured Field Values parsing, ensuring malformed lines fail closed under RFC 9110 and RFC 9651. The verifier now processes all lines across multi-value headers rather than truncating at the first line, failing closed on conflicting or non-UTF-8 headers. The update also instructs verifiers handling multiple bot operators to isolate KeyRing instances by Signature-Agent origin.

## Key facts

- Multi-line Signature-Input and Signature field values are joined with ', ' prior to SFV dictionary parsing in parse_signature_dictionary under RFC 9110 §5.3 and RFC 9651 §4.2.
- Malformed multi-line header lines now cause verification to fail closed instead of being silently dropped.
- SignedDirectory::lookup_component and SignedDirectory::verify were updated to fetch all header lines via HeaderMap::get_all instead of truncating at the first value with HeaderMap::get.
- Verification strictly fails closed when encountering conflicting headers or non-UTF-8 encoding.
- The project added documentation directing callers verifying multiple operators to scope KeyRing per Signature-Agent origin.

## Insight

By migrating from single-header truncation via HeaderMap::get to complete aggregation via HeaderMap::get_all, the verifier eliminates parser-differential vulnerabilities where dropped or truncated header lines could allow invalid signatures to be processed.

## Implication

Automated crawlers and agents transmitting multi-line signature headers will face strict fail-closed dictionary validation, while edge gateways must partition keyrings by operator origin to avoid cross-tenant cryptographic ambiguity.

## Why it matters

Edge authentication for web crawlers requires bit-exact conformance between signing clients and edge verifiers; loose or truncating header parsers create silent security blind spots and cause legitimate bot traffic to fail authentication.

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/233)
- Evidence ID: `web-bot-auth-repo--efa1f25584bdda61`
