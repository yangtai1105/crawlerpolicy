---
schema_version: 1
slug: ietf-webbotauth-wg-ietf-web-bot-auth-wg-drops-expired-domain-root-ai-discovery-draft
title: "IETF Web Bot Auth WG Drops Expired Domain-Root AI Discovery Draft"
source: ietf-webbotauth-wg
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - search-discovery
actors:
  - "IETF Web Bot Auth Working Group"
  - "IETF"
subject: crawler
event_date: 2026-12-08T20:02:39.460118+00:00
published_at: 2026-12-08T20:02:39.460118+00:00
detected_at: 2026-12-08T20:02:39.460118+00:00
source_urls:
  - "https://datatracker.ietf.org/group/webbotauth/"
change_kind: material
importance: 0.38
confidence: high
evidence_ids:
  - "ietf-webbotauth-wg--7c6641616553d807"
trend_signals:
  - standards pruning
  - crawler identity discovery
development_slug: ietf-web-bot-auth-wg-drops-expired-domain-root-ai-discovery-draft
players:
  - "ietf"
protocols:
  - "web-bot-auth"
backfilled: false
---

## Summary

The IETF Web Bot Auth Working Group removed draft-popov-webbotauth-semantic-anchor-00 from its related documents listing. The 5-page proposal, titled 'Identity Anchor for Domain-Root AI Discovery (Semantic Anchor),' lapsed after reaching the standard six-month expiration mark without a revision. Its removal reduces the working group's tracked related drafts from 15 to 14.

## Key facts

- The IETF Web Bot Auth Working Group related documents listing decreased from 15 hits to 14 hits.
- The 5-page document 'draft-popov-webbotauth-semantic-anchor-00', titled 'Identity Anchor for Domain-Root AI Discovery (Semantic Anchor)', was removed from the group tracker.
- The expired draft was dated June 5, 2026, and was previously listed with an 'Expires soon' status before crossing the six-month expiration threshold without an update.
- The working group continues to maintain 1 active WG document ('draft-ietf-webbotauth-httpsig-protocol-01') and 14 related drafts covering message signatures, attestation, reporting, and IP registries.

## Insight

Draft expirations highlight which peripheral concepts fail to maintain author activity or WG consensus, filtering out standalone discovery mechanisms while the group concentrates momentum on cryptographic message signing, verification reporting, and conduct attestations.

## Implication

Proponents of domain-level identity discovery anchors will need to revive and revise the submission if they intend for root-level semantic anchoring to be considered alongside existing Web Bot Auth specifications.

## Why it matters

Monitoring document lifecycles separates active standardization efforts with WG traction from abandoned exploratory drafts, guiding engineers on which crawler authentication proposals warrant implementation planning.

## Evidence

- [Primary source](https://datatracker.ietf.org/group/webbotauth/)
- Evidence ID: `ietf-webbotauth-wg--7c6641616553d807`

<details><summary>View observed change</summary>

```diff
--- prev
+++ curr
@@ -20,7 +20,7 @@
 2026-10-29
 I-D Exists
 WG Document
-Related Internet-Drafts and RFCs (15 hits)
+Related Internet-Drafts and RFCs (14 hits)
 6 pages
 draft-farzdusa-webbot-datacollection-01
 Best Practices for Responsible Web Data Collection
@@ -64,12 +64,6 @@
 Registry and Signature Agent card for Web bot auth
 2026-10-27
 I-D Exists
-5 pages
-draft-popov-webbotauth-semantic-anchor-00
-Identity Anchor for Domain-Root AI Discovery (Semantic Anchor)
-2026-06-05
-Expires soon
-I-D Exists
 16 pages
 draft-rescorla-anonymous-webbotauth-01
 Anonymous Bot Authentication: Authorization and Rate Limiting for Web Agents
```

</details>
