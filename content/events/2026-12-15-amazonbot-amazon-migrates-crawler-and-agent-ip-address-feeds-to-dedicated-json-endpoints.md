---
schema_version: 2
slug: amazon-migrates-crawler-and-agent-ip-address-feeds-to-dedicated-json-endpoints
title: "Amazon Migrates Crawler and Agent IP Address Feeds to Dedicated JSON Endpoints"
source: amazonbot
source_tier: primary
primary_track: access-controls
tracks:
  - access-controls
  - platform-ecosystem
actors:
  - "Amazon"
event_date: 2026-12-15T04:32:54.805689+00:00
published_at: 2026-12-15T04:32:54.805689+00:00
detected_at: 2026-12-15T04:32:54.805689+00:00
source_url: "https://developer.amazon.com/amazonbot"
change_kind: material
importance: 0.42
confidence: high
evidence_ids:
  - "amazonbot--978d8c2bd4a319b3"
---

## Development

Amazon updated its developer documentation to replace its HTML/directory IP address URLs for Amazonbot, Amzn-SearchBot, and Amzn-User with direct JSON feeds on a separate domain. The published addresses are now hosted as structured JSON files at amzndevresources.com rather than developer.amazon.com paths.

## Key facts

- Amazon replaced the Amazonbot IP list URL https://developer.amazon.com/amazonbot/ip-addresses/ with [https://amzndevresources.com/amazonbot/amazonbot-ip-addresses.json](https://amzndevresources.com/amazonbot/amazonbot-ip-addresses.json).
- Amazon replaced the Amzn-SearchBot IP list URL https://developer.amazon.com/amazonbot/searchbot-ip-addresses/ with [https://amzndevresources.com/amazonbot/searchbot-ip-addresses.json](https://amzndevresources.com/amazonbot/searchbot-ip-addresses.json).
- Amazon replaced the Amzn-User IP list URL https://developer.amazon.com/amazonbot/live-ip-addresses/ with [https://amzndevresources.com/amazonbot/amznuser-ip-addresses.json](https://amzndevresources.com/amazonbot/amznuser-ip-addresses.json).
- The documentation update was marked as last modified on December 14, 2026, updating the previous version from October 26, 2026.
- Amazon maintains three distinct user agents: Amazonbot for product improvements and AI model training, Amzn-SearchBot for search experiences, and Amzn-User for user-initiated live fetches.

## Why it matters

Accurate crawler verification protects websites from spoofed user agents; moving to dedicated JSON endpoints simplifies automated IP allowlisting but breaks legacy ingestion pipelines targeting the old paths.

## Trend impact

- machine-readable-ip-feeds
- crawler-verification-standardization

## Evidence

- [Primary source](https://developer.amazon.com/amazonbot)
- Evidence ID: `amazonbot--978d8c2bd4a319b3`

<details><summary>View raw diff</summary>

```diff
--- prev
+++ curr
@@ -45,7 +45,7 @@
 Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Amazonbot/0.1) Chrome/W.X.Y.Z Safari/537.36
 Published IP Addresses
 :
-https://developer.amazon.com/amazonbot/ip-addresses/
+https://amzndevresources.com/amazonbot/amazonbot-ip-addresses.json
 Amzn-SearchBot
 Amzn-SearchBot is used to improve search experiences in Amazon products and services. By permitting Amzn-SearchBot access to your website, your content is eligible to appear in search experiences such as Alexa. If robots.txt files don’t mention Amzn-SearchBot but allow other search bots, Amzn-SearchBot will crawl in accordance with the robots.txt directives given to other search bots. Amzn-SearchBot does not crawl content for generative AI model training.
 Example User Agent String
@@ -53,7 +53,7 @@
 Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Amzn-SearchBot/0.1) Chrome/W.X.Y.Z Safari/537.36
 Published IP Addresses
 :
-https://developer.amazon.com/amazonbot/searchbot-ip-addresses/
+https://amzndevresources.com/amazonbot/searchbot-ip-addresses.json
 Amzn-User
 Amzn-User supports user actions, such as responding to Alexa queries that require up-to-date information. For example, when a customer asks a question, Amzn-User may fetch live information from the web to provide accurate answers on the user’s behalf. Because actions taken by Amzn-User can be initiated by a user, it may not follow all robots.txt directives.Amzn-User does not crawl content for generative AI model training.
 Example User Agent String
@@ -61,7 +61,7 @@
 Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Amzn-User/0.1) Chrome/W.X.Y.Z Safari/537.36
 Published IP Addresses
 :
-https://developer.amazon.com/amazonbot/live-ip-addresses/
+https://amzndevresources.com/amazonbot/amznuser-ip-addresses.json
 Our Approach to Robots.txt
 Automated crawling from these listed user agents respects the
 Robots Exclusion Protocol
@@ -85,7 +85,7 @@
 contentpartners.amazon.com
 .
 Last modified on
-October 26, 2026
+December 14, 2026
 Was this page helpful?
 Yes
 No
```

</details>
