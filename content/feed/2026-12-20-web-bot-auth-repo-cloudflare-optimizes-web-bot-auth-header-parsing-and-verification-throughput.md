---
schema_version: 1
slug: web-bot-auth-repo-cloudflare-optimizes-web-bot-auth-header-parsing-and-verification-throughput
title: "Cloudflare Optimizes Web Bot Auth Header Parsing and Verification Throughput"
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
subject: both
event_date: 2026-12-20T07:41:26+00:00
published_at: 2026-12-20T07:41:26+00:00
detected_at: 2026-12-20T14:06:01.627057+00:00
source_urls:
  - "https://github.com/cloudflare/web-bot-auth/pull/243"
change_kind: material
importance: 0.45
confidence: high
evidence_ids:
  - "web-bot-auth-repo--1403d37206b699a8"
trend_signals:
  - line-rate cryptographic verification
  - post-quantum signature optimization
  - zero-copy edge request parsing
development_slug: cloudflare-optimizes-web-bot-auth-header-parsing-and-verification-throughput
players:
  - "cloudflare"
protocols:
  - "web-bot-auth"
backfilled: false
---

## Summary

Cloudflare optimized the TypeScript reference implementation of Web Bot Auth and HTTP Message Signatures by eliminating redundant allocations and consolidating multiple header parsing passes. The update replaces stack-overflow-prone base64 conversions, unifies RFC 8941 and RFC 9651 dictionary validation into a single pass, and reads headers directly from native request objects. Node 26 benchmarks demonstrate a 111% increase in non-cryptographic core verification throughput and a 34% speedup for post-quantum ML-DSA-44 verification.

## Key facts

- Core verification throughput without cryptography increased from 34k to 72k ops/s (+111%) on Node 26.
- Core signing throughput without cryptography increased from 61k to 105k ops/s (+71%).
- Verification and signing throughput for ML-DSA-44 increased by 34% and 35% respectively, with dual Ed25519 plus ML-DSA-44 verification improving by 33%.
- Replaced String.fromCharCode(...bytes) with Uint8Array.prototype.toBase64 and a byte-loop fallback to prevent call stack overflows on large buffers such as post-quantum ML-DSA keys.
- Merged assertNoRfc9651Syntax, topLevelMemberCount, and rawParameterCount in http-message-sig into a single charCodeAt pass (scanStrictDictionary) and eliminated ArrayBuffer cloning during RFC 8941 dictionary checks.
- Switched to reading covered headers directly via Headers.get on native Request and Response objects instead of copying and freezing every header up front.
- Skipped rankLabels dictionary parsing in web-bot-auth when Signature-Input contains no comma, and reused parsed Signature-Agent and Signature-Input values within single verify() calls.

## Insight

Cryptographic authentication for high-throughput web crawling encounters CPU and allocation bottlenecks in header string parsing and memory copying long before asymmetric cryptographic primitives execute.

## Implication

High-volume web scrapers, autonomous AI agents, and edge proxy verifiers can handle cryptographic signature generation and validation at line rate with significantly lower memory overhead and reduced per-request latency.

## Why it matters

If cryptographic verification adds non-trivial latency and CPU overhead per request, origin platforms and CDNs cannot deploy real-time bot authentication at scale without degrading edge performance.

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/243)
- Evidence ID: `web-bot-auth-repo--1403d37206b699a8`
