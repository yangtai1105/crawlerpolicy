---
schema_version: 2
slug: cloudflare-web-bot-auth-hardens-rust-agent-card-validation-to-match-typescript-p
title: "Cloudflare Web Bot Auth Hardens Rust Agent Card Validation to Match TypeScript Parser"
source: web-bot-auth-repo
source_tier: primary
primary_track: identity-authorization
tracks:
  - identity-authorization
  - standards-protocols
actors:
  - "Cloudflare"
event_date: 2026-12-18T15:41:02+00:00
published_at: 2026-12-18T15:41:02+00:00
detected_at: 2026-12-19T13:52:39.895934+00:00
source_url: "https://github.com/cloudflare/web-bot-auth/pull/239"
change_kind: material
importance: 0.48
confidence: high
evidence_ids:
  - "web-bot-auth-repo--35ebdb9bdf2f94f7"
---

## Development

Cloudflare updated the Rust implementation of Web Bot Auth in pull request #239 to align Signature Agent Card validation with its TypeScript parser. The Rust crate previously permitted Agent Cards lacking key material, bypassed client identity checks when omitted, and only verified HTTP URI prefixes. The updated parser strictly requires either a JWKS or JWKS URI, mandates that client_id matches card_url when present, enforces top-level ips_uri validation over HTTPS, and adds full URL parsing with whitespace checks.

## Key facts

- Pull request #239 in crates/web-bot-auth updates crates/web-bot-auth/src/registry.rs with 62 additions and 5 deletions.
- The Rust parser now requires either jwks or jwks_uri in Signature Agent Cards, closing a gap where cards lacking key material were previously accepted.
- The parser now requires client_id to be present and equal to card_url whenever card_url is provided.
- The crate now parses and validates top-level ips_uri specifically as https://.
- HTTP and HTTPS URI validation was hardened to run Url::parse alongside a full-URI whitespace check rather than checking solely by prefix.

## Why it matters

Cryptographic authentication for automated agents and web crawlers relies on strict directory registry definitions; allowing agent cards without key material or proper URI validation undermines the trust and identity guarantees required to grant automated access.

## Trend impact

- cross-language reference implementation parity
- strict schema enforcement for agent card registries

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/239)
- Evidence ID: `web-bot-auth-repo--35ebdb9bdf2f94f7`

