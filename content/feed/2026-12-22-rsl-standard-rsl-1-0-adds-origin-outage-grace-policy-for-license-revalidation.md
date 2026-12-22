---
schema_version: 1
slug: rsl-standard-rsl-1-0-adds-origin-outage-grace-policy-for-license-revalidation
title: "RSL 1.0 Adds Origin Outage Grace Policy for License Revalidation"
source: rsl-standard
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - licensing-monetization
  - access-controls
actors:
  - "Really Simple Licensing"
  - "RSL Technical Steering Committee"
subject: both
event_date: 2026-12-22T15:35:10.569278+00:00
published_at: 2026-12-22T15:35:10.569278+00:00
detected_at: 2026-12-22T15:35:10.569278+00:00
source_urls:
  - "https://rslstandard.org/rsl"
change_kind: material
importance: 0.48
confidence: high
evidence_ids:
  - "rsl-standard--78c7c7b8b8267b32"
trend_signals:
  - licensing-resilience
  - protocol-formalization
development_slug: rsl-1-0-adds-origin-outage-grace-policy-for-license-revalidation
protocols:
  - "rsl"
  - "robots-txt"
backfilled: false
---

## Summary

The Really Simple Licensing Technical Steering Committee updated Section 3.2.1 of the RSL 1.0 Specification to address origin server downtime. If an outage at the origin prevents revalidation of an RSL document or its license association, the last validated document and association now remain authoritative until service is restored.

## Key facts

- The specification added a rule stating: "If an outage at the origin prevents revalidation, the last validated RSL document and license association remain authoritative until service is restored."
- The update modifies Section 3.2.1, "Revalidation of RSL Documents and License Associations", in the RSL 1.0 Specification.
- RSL documents default to a max-age revalidation requirement of 30 days if no explicit positive integer max-age attribute is declared.
- Revalidation requirements apply both to RSL documents and their discovery bindings, including robots.txt "License:" directives, HTTP Link headers with rel="license", HTML elements, and RSS associations.

## Insight

By establishing a stale-on-error model for machine-readable rights, the specification prevents transient infrastructure failures from inadvertently stripping automated crawlers and AI clients of their active licensing permissions.

## Implication

Clients evaluating RSL policies must maintain cached validation state and continue applying previously confirmed permissions or restrictions rather than defaulting to an unlicensed or indeterminate state during origin outages.

## Why it matters

Clarifying crawler behavior during origin outages eliminates ambiguity around automated data ingestion, ensuring temporary network or hosting failures do not disrupt lawful crawling or trigger premature access halts.

## Evidence

- [Primary source](https://rslstandard.org/rsl)
- Evidence ID: `rsl-standard--78c7c7b8b8267b32`

<details><summary>View observed change</summary>

```diff
--- prev
+++ curr
@@ -713,6 +713,7 @@
 <rsl:content>
 associations
 If a Client determines that the discovery mechanism now references a different RSL document, it MUST retrieve and re-evaluate the newly referenced document before relying on its licensing terms.
+If an outage at the origin prevents revalidation, the last validated RSL document and license association remain authoritative until service is restored.
 3.3
 <content>
 : Digital Asset Definition
```

</details>
