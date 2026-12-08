---
schema_version: 1
slug: web-bot-auth-repo-cloudflare-web-bot-auth-pins-dependencies-and-adds-ci-for-caddy-verifier-plugin
title: "Cloudflare Web Bot Auth Pins Dependencies and Adds CI for Caddy Verifier Plugin"
source: web-bot-auth-repo
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - platform-ecosystem
actors:
  - "Cloudflare"
  - "Caddy"
subject: crawler
event_date: 2026-12-08T08:36:19+00:00
published_at: 2026-12-08T08:36:19+00:00
detected_at: 2026-12-08T20:02:39.460118+00:00
source_urls:
  - "https://github.com/cloudflare/web-bot-auth/pull/221"
change_kind: material
importance: 0.38
confidence: high
evidence_ids:
  - "web-bot-auth-repo--68591c7d811baa38"
trend_signals:
  - reference-implementation-conformance
  - cryptographic-bot-verification
development_slug: cloudflare-web-bot-auth-pins-dependencies-and-adds-ci-for-caddy-verifier-plugin
players:
  - "cloudflare"
protocols:
  - "web-bot-auth"
backfilled: false
---

## Summary

Cloudflare's Web Bot Auth repository resolved build failures in its Caddy plugin example by pinning dependency versions for quic-go, go-jose/v4, go.step.sm/crypto, and smallstep/cli-utils to match Caddy v2.11.9 requirements. The pull request adds a dedicated test-go continuous integration workflow covering build, vet, and test commands to prevent unverified dependency bumps from breaking the integration. The underlying Caddy plugin code remains unchanged.

## Key facts

- A pull request pinned quic-go, go-jose/v4, go.step.sm/crypto, and smallstep/cli-utils to the versions required by Caddy v2.11.9 in examples/caddy-plugin.
- Builds of examples/caddy-plugin had failed since dependency bump commit ce5e54f on 14 November 2026.
- The build failure occurred because quic-go v0.65.0 dropped h3qlog.DefaultConnectionTracer used by Caddy v2.11.9, and go.step.sm/crypto v0.92.0 failed to build smallstep/certificates v0.30.2.
- The repository pull request workflow previously lacked a Go job, allowing an automated Dependabot pull request to pass despite the broken build.
- The update added a test-go continuous integration job executing build, vet, and test steps for the Caddy example plugin.
- The Caddy plugin code remained unchanged, with local build, vet, and tests passing and govulncheck reporting no reachable vulnerabilities.
- The issue was discovered during conformance testing of implementations listed in the draft specification against its current text, documented in [conformance test findings](https://github.com/frostyhand/webbotauth-conformance/blob/main/results/2026-12/FINDINGS.md).

## Insight

Reference integrations for emerging bot verification standards are vulnerable to silent build breakages from upstream dependency updates unless protected by language-specific continuous integration workflows.

## Implication

Server operators deploying or testing Web Bot Auth through Caddy can compile against a stable dependency set, while the repository's automated CI prevents future dependency bumps from silently breaking the reference verifier.

## Why it matters

Web server plugins like Caddy are primary deployment targets for cryptographic crawler verification at the edge, and functional reference implementations are necessary for cross-implementation conformance testing against evolving draft specifications.

## Evidence

- [Primary source](https://github.com/cloudflare/web-bot-auth/pull/221)
- Evidence ID: `web-bot-auth-repo--68591c7d811baa38`
