---
schema_version: 1
slug: ietf-webbotauth-wg-ietf-web-bot-auth-working-group-receives-provider-initiation-assertions-draft
title: "IETF Web Bot Auth Working Group Receives Provider Initiation Assertions Draft"
source: ietf-webbotauth-wg
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - identity-authorization
actors:
  - "IETF Web Bot Auth Working Group"
subject: both
event_date: 2026-12-07T21:27:20.230979+00:00
published_at: 2026-12-07T21:27:20.230979+00:00
detected_at: 2026-12-07T21:27:20.230979+00:00
source_urls:
  - "https://datatracker.ietf.org/group/webbotauth/"
change_kind: material
importance: 0.48
confidence: high
evidence_ids:
  - "ietf-webbotauth-wg--5f7577cbc6052fe1"
trend_signals:
  - Standardizing provider initiation and provenance mechanisms for automated web clients
  - Continued proliferation of modular specification drafts within the IETF Web Bot Auth WG
development_slug: ietf-web-bot-auth-working-group-receives-provider-initiation-assertions-draft
backfilled: false
---

## Summary

A new individual submission titled "Provider Initiation Assertions for Web Bot Auth" has been submitted to the IETF Web Bot Auth Working Group. The 13-page document, designated draft-kunstmann-webbotauth-initiation-assertion-00, was dated December 6, 2026. Its introduction expands the working group's related Internet-Draft tracker to 15 items alongside active work on cryptographic traffic authentication.

## Key facts

- A new Internet-Draft titled "Provider Initiation Assertions for Web Bot Auth" was submitted under the designation draft-kunstmann-webbotauth-initiation-assertion-00.
- The document is 13 pages long and bears a date of 2026-12-06.
- The draft was registered with status "New" and "I-D Exists" under the related documents list of the IETF Web Bot Auth Working Group.
- With this submission, the count of related Internet-Drafts and RFCs tracked on the webbotauth datatracker page increased from 14 to 15 hits.
- The working group's active working group document remains draft-ietf-webbotauth-httpsig-protocol-01 ("HTTP Message Signatures for automated traffic").

## Insight

The introduction of provider initiation assertions indicates an evolving focus on how automated sessions originate, complementing ongoing working group efforts around message signatures, identity anchors, and capacity management.

## Implication

If adopted or developed further, provider initiation assertions may provide origins and intermediary proxies with a standardized cryptographic assertion format to verify the entity or infrastructure initiating automated bot requests.

## Why it matters

As web operators shift from blunt IP filtering toward granular, cryptographically attested bot policies, standardized initiation assertions offer another structural component for verifying crawler provenance at request time.

## Evidence

- [Primary source](https://datatracker.ietf.org/group/webbotauth/)
- Evidence ID: `ietf-webbotauth-wg--5f7577cbc6052fe1`

<details><summary>View observed change</summary>

```diff
--- prev
+++ curr
@@ -20,7 +20,7 @@
 2026-10-29
 I-D Exists
 WG Document
-Related Internet-Drafts and RFCs (14 hits)
+Related Internet-Drafts and RFCs (15 hits)
 6 pages
 draft-farzdusa-webbot-datacollection-01
 Best Practices for Responsible Web Data Collection
@@ -40,6 +40,12 @@
 draft-kelley-webbotauth-sail-00
 SAIL: Source Address Identity List
 2026-10-22
+I-D Exists
+13 pages
+draft-kunstmann-webbotauth-initiation-assertion-00
+Provider Initiation Assertions for Web Bot Auth
+2026-12-06
+New
 I-D Exists
 16 pages
 draft-mckenna-webbotauth-collection-attestation-03
```

</details>
