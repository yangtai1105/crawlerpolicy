---
schema_version: 1
slug: web-bot-auth-repo-cloudflare-web-bot-auth-patches-caddy-verifier-fail-open-ip-allowlist-bug
title: "Cloudflare Web Bot Auth Patches Caddy Verifier Fail-Open IP Allowlist Bug"
source: web-bot-auth-repo
source_tier: primary
status: verified
primary_track: access-controls
tracks:
  - access-controls
  - identity-authorization
  - standards-protocols
actors:
  - "Cloudflare"
subject: both
event_date: 2026-12-18T15:02:50+00:00
published_at: 2026-12-18T15:02:50+00:00
detected_at: 2026-12-19T13:52:39.895934+00:00
source_urls:
  - "https://github.com/cloudflare/web-bot-auth/pull/240"
change_kind: material
importance: 0.42
confidence: high
evidence_ids:
  - "web-bot-auth-repo--7472afa98ff98673"
trend_signals:
  - Hardening edge verifier plugins against fail-open IP subnet validation bypasses in cryptographic bot authentication.
development_slug: cloudflare-web-bot-auth-patches-caddy-verifier-fail-open-ip-allowlist-bug
players:
  - "cloudflare"
protocols:
  - "web-bot-auth"
backfilled: false
---

## Summary

Cloudflare patched two IP allowlisting bugs in the Web Bot Auth Caddy reference plugin to prevent unauthorized requests from bypassing network restrictions. The verifier now extracts the real client IP behind load balancers via Caddy's context variable rather than reading upstream proxy addresses from the raw request. It also enforces a fail-closed policy when an agent card's IP subnet list fails to load, skipping key registration entirely rather than permitting any source IP.

## Key facts

- Pull request #240 in cloudflare/web-bot-auth addresses two IP allowlist bugs in examples/caddy-plugin across 3 files (+109 / -10).
- The Caddy plugin's ServeHTTP previously checked r.RemoteAddr, which captured the proxy address when deployed behind a load balancer.
- The updated logic prioritizes Caddy's trusted caddyhttp.ClientIPVarKey context variable, falling back to r.RemoteAddr only when unset.
- When a Signature Agent Card configured an ips_uri that failed to fetch or parse, addKeysFromCard previously logged a warning and loaded keys with an empty subnet list, allowing traffic from any source IP.
- The revised implementation fetches and validates ips_uri before loading key material, skipping the agent card's keys entirely if no valid CIDRs are loaded.

## Insight

Relying on cryptographic signatures alongside IP allowlists requires strict fail-closed enforcement at the edge; treating missing or unparseable network constraints as permissible defaults inadvertently converts an authenticated, IP-scoped bot credential into an unconstrained access token.

## Implication

Deployments running the Caddy Web Bot Auth plugin behind reverse proxies or load balancers will now properly enforce source subnet checks, while bot operators publishing unreachable or malformed IP endpoints will see their signed requests rejected until network descriptors resolve.

## Why it matters

Edge verifiers combining identity cryptography with IP egress validation must not fail open when external network registries fail to load. This patch eliminates an authentication bypass where broken IP list lookups allowed spoofed or unauthorized IP addresses to pass signature checks.

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/240)
- Evidence ID: `web-bot-auth-repo--7472afa98ff98673`
