---
schema_version: 1
slug: google-extended-google-drops-storebot-google-from-common-crawlers-documentation
title: "Google Drops Storebot-Google from Common Crawlers Documentation"
source: google-extended
source_tier: primary
status: verified
primary_track: access-controls
tracks:
  - access-controls
  - search-discovery
actors:
  - "Google"
subject: crawler
event_date: 2026-12-04T16:40:00.398471+00:00
published_at: 2026-12-04T16:40:00.398471+00:00
detected_at: 2026-12-04T16:40:00.398471+00:00
source_urls:
  - "https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers"
change_kind: material
importance: 0.68
confidence: high
evidence_ids:
  - "google-extended--81725c6cada86bb6"
trend_signals:
  - crawler-consolidation
  - e-commerce-crawling
development_slug: google-drops-storebot-google-from-common-crawlers-documentation
players:
  - "google"
protocols:
  - "robots-txt"
position_claims:
  - player: "google"
    protocol: "robots-txt"
    status: shipped
backfilled: false
---

## Summary

Google has removed the Storebot-Google crawler from its official documentation listing common web crawlers and user agents. The deleted entry previously provided robots.txt directives and HTTP user-agent strings used to govern crawling for Google Shopping. Other documented crawlers, including Googlebot and GoogleOther variants, remain on the list.

## Key facts

- Google removed the entire entry for Storebot-Google from its list of common crawlers and user agents.
- The deleted entry specified desktop and mobile HTTP user-agent strings containing 'Storebot-Google/1.0'.
- The documentation previously designated 'Storebot-Google' as the robots.txt user-agent token for controlling crawls across 'all surfaces of Google Shopping (for example, the Shopping tab in Google Search and Google Shopping)'.
- The documentation maintains listings for other Google crawlers, including Googlebot, Googlebot-Image, Googlebot-Video, Googlebot-News, Google-InspectionTool, GoogleOther, GoogleOther-Image, GoogleOther-Video, Google-CloudVertexBot, and Google-Extended.

## Insight

By delisting Storebot-Google, Google signals a shift in how shopping-related content is retrieved or managed in robots.txt, potentially consolidating shopping crawls under general Googlebot tokens or retiring the dedicated crawler identifier.

## Implication

E-commerce webmasters and publishers who configured granular robots.txt rules specifically targeting the Storebot-Google user-agent token may need to verify whether Google Shopping crawls now default to general Googlebot access rules.

## Why it matters

Webmasters relying on dedicated Storebot-Google directives to partition search visibility from commerce shopping crawls risk operating on obsolete access control assumptions if Google has retired or merged the crawler token.

## Evidence

- [Primary source](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers)
- Evidence ID: `google-extended--81725c6cada86bb6`

<details><summary>View observed change</summary>

```diff
--- prev
+++ curr
@@ -113,32 +113,6 @@
 Google News app.
 User-Agent in HTTP requests
 Desktop agent
-Mozilla/5.0 (X11; Linux x86_64; Storebot-Google/1.0) AppleWebKit/537.36 (KHTML, like Gecko)
-Chrome/
-W.X.Y.Z
-Safari/537.36
-Mobile agent
-Mozilla/5.0 (Linux; Android 8.0; Pixel 2 Build/OPD3.170816.012; Storebot-Google/1.0) AppleWebKit/537.36 (KHTML, like Gecko)
-Chrome/
-W.X.Y.Z
-Mobile Safari/537.36
-robots.txt
-User-agent token in robots.txt
-Storebot-Google
-Example robots.txt group
-user-agent:
-Storebot-Google
-allow: /archive/1Q84
-disallow: /archive/konbini
-Affected products
-Crawling preferences addressed to the
-Storebot-Google
-user agent affect
-all surfaces of Google Shopping (for example, the Shopping tab in Google Search and
-Google Shopping
-).
-User-Agent in HTTP requests
-Desktop agent
 Mozilla/5.0 (compatible; Google-InspectionTool/1.0)
 Mobile agent
 Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko)
@@ -276,11 +250,3 @@
 If you are searching your logs or filtering your server for a user agent with this pattern, use
 wildcards for the version number rather than specifying an exact version number.
 Send feedback
-Except as otherwise noted, the content of this page is licensed under the
-Creative Commons Attribution 4.0 License
-, and code samples are licensed under the
-Apache 2.0 License
-. For details, see the
-Google Developers Site Policies
-. Java is a registered trademark of Oracle and/or its affiliates.
-Last updated 2026-11-24 UTC.
```

</details>
