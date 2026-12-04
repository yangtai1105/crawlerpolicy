---
schema_version: 1
slug: google-user-triggered-fetchers-google-documents-dedicated-google-lens-user-agent-for-search-fetching
title: "Google Documents Dedicated 'Google-Lens' User-Agent for Search Fetching"
source: google-user-triggered-fetchers
source_tier: primary
status: verified
primary_track: access-controls
tracks:
  - access-controls
  - search-discovery
actors:
  - "Google"
subject: agent
event_date: 2026-12-04T16:40:00.398471+00:00
published_at: 2026-12-04T16:40:00.398471+00:00
detected_at: 2026-12-04T16:40:00.398471+00:00
source_urls:
  - "https://developers.google.com/search/docs/crawling-indexing/google-user-triggered-fetchers"
change_kind: material
importance: 0.55
confidence: high
evidence_ids:
  - "google-user-triggered-fetchers--6e859c6ff76a181d"
trend_signals:
  - Granular user-agent attribution for multi-modal and visual search features
  - Carve-outs from robots.txt enforcement for user-directed real-time fetching
development_slug: google-documents-dedicated-google-lens-user-agent-for-search-fetching
players:
  - "google"
protocols:
  - "robots-txt"
backfilled: false
---

## Summary

Google has updated its documentation of user-triggered fetchers to include a dedicated user agent for Google Lens. The fetcher identifies as Google-Lens when retrieving URLs provided by users during searches in Google Lens and Google Search, such as when an image URL is supplied as input. Like other user-triggered fetchers documented by Google, it operates upon explicit user demand and generally ignores robots.txt rules.

## Key facts

- Google added 'Google Lens' to its official list of user-triggered fetchers.
- The fetcher uses the HTTP User-Agent string 'Google-Lens'.
- Google-Lens requests URLs that users provide when searching with Google Lens and Google Search, such as submitting an image URL as input.
- Google states that because fetches are requested by a user, user-triggered fetchers 'generally ignore robots.txt rules.'
- IP ranges for Google user-triggered fetchers are published across 'user-triggered-fetchers.json', 'user-triggered-fetchers-google.json', and 'user-triggered-agents.json'.

## Insight

By assigning Google Lens its own distinct user-agent token rather than routing fetches under generic Googlebot or generic proxy agents, Google gives server operators log visibility into user-initiated visual search queries.

## Implication

Web administrators and CDNs monitoring origin traffic can now isolate and attribute requests triggered by user searches in Google Lens, though standard robots.txt exclusion directives will not stop these requests.

## Why it matters

When users paste third-party asset URLs into Google Lens or visual search, sites receive inbound requests that ignore robots.txt; recognizing the Google-Lens string allows server owners to distinguish these user queries from background web crawling or scraping.

## Evidence

- [Primary source](https://developers.google.com/search/docs/crawling-indexing/google-user-triggered-fetchers)
- Evidence ID: `google-user-triggered-fetchers--6e859c6ff76a181d`

<details><summary>View observed change</summary>

```diff
--- prev
+++ curr
@@ -116,6 +116,14 @@
 opens them (for example,
 images in emails on Gmail
 to protect users from image-based security and privacy risks).
+Google Lens
+User-Agent in HTTP requests
+Google-Lens
+Associated products
+The
+Google-Lens
+fetcher requests URLs that users provide when searching
+with Google Lens and Google Search (for example, submitting an image URL as input).
 Google Messages
 User-Agent in HTTP requests
 GoogleMessages
@@ -183,11 +191,3 @@
 pagespeed.web.dev
 ).
 Send feedback
-Except as otherwise noted, the content of this page is licensed under the
-Creative Commons Attribution 4.0 License
-, and code samples are licensed under the
-Apache 2.0 License
-. For details, see the
-Google Developers Site Policies
-. Java is a registered trademark of Oracle and/or its affiliates.
-Last updated 2026-11-23 UTC.
```

</details>
