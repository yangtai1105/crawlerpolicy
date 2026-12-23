---
schema_version: 1
slug: rsl-standard-rsl-1-0-specification-updates-default-rights-baseline-and-conformance-rules
title: "RSL 1.0 Specification Updates Default Rights Baseline and Conformance Rules"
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
  - "Internet Licensing Collective"
  - "Cloudflare"
  - "Creative Commons"
subject: both
event_date: 2026-12-23T15:32:04.705318+00:00
published_at: 2026-12-23T15:32:04.705318+00:00
detected_at: 2026-12-23T15:32:04.705318+00:00
source_urls:
  - "https://rslstandard.org/rsl"
change_kind: material
importance: 0.72
confidence: high
evidence_ids:
  - "rsl-standard--4eded41fc1caa66c"
trend_signals:
  - standardization of machine-readable licensing
  - negative-opt-out crawling policies
  - automated pay-per-crawl protocols
development_slug: rsl-1-0-specification-updates-default-rights-baseline-and-conformance-rules
players:
  - "cloudflare"
protocols:
  - "rsl"
backfilled: false
---

## Summary

The Really Simple Licensing Technical Steering Committee published substantive revisions to the RSL 1.0 specification. The updated text clarifies the default rights position so that a license permits all uses, users, and territories by default unless restricted, while narrowing mandatory Open License Protocol server endpoint conformance. It also establishes strict rules requiring clients not to access, copy, or process digital assets designated as unlicensed beyond discovery needs.

## Key facts

- Section 3.1.3 explicitly establishes that by default, a '<license> permits all uses by all users in all territories, subject to its terms.'
- Under the updated evaluation rules, if '<prohibits type="usage">ai-train</prohibits>' is present without permits, 'AI training is prohibited. All other uses are permitted.'
- Section 4.3 mandates that a client 'MUST NOT access, copy, or process content designated as unlicensed under this specification except as necessary for license discovery or revalidation, or as authorized by an existing license covering the intended use.'
- A client that discovers an RSL license association but cannot obtain a valid RSL document must treat the affected scope as unlicensed, including all assets if the document is non-conformant.
- The payment element's 'type' attribute is now 'REQUIRED when <amount> is present, OPTIONAL otherwise', and 'subscription' is defined specifically as 'Recurring monthly payment for access.'
- Conformant implementations of the Open License Protocol (OLP) are now required at minimum to support '/token' and '/introspect', but only need to support '/key' if they implement the Encrypted Media Standard (EMS).
- The OLP '/token' request parameter 'license_type' 'MUST be application/rsl+xml if specified', removing support for unspecified alternative licensing formats.
- Copyright and trademark ownership of the specification was updated to the 'Internet Licensing Collective' (formerly referenced as 'RSL Collective').

## Insight

By shifting to a default-permissive baseline within a declared license—where omitting an explicit prohibition means all other uses are permitted—RSL formalizes negative-space declarations while strictly forbidding clients from touching assets whose licenses are invalid or unresolvable.

## Implication

AI scrapers and web crawlers evaluating RSL policies must treat unresolvable or invalid license declarations as strict zero-access blocks, while publishers can enforce paywalls or specific prohibitions without having to enumerate every allowable use case.

## Why it matters

Clarifying default permissions versus strict zero-access unlicensed scopes removes ambiguity in how automated crawlers and AI ingest pipelines interpret partial machine-readable rights declarations across the web.

## Evidence

- [Primary source](https://rslstandard.org/rsl)
- Evidence ID: `rsl-standard--4eded41fc1caa66c`

<details><summary>View observed change</summary>

```diff
--- prev
+++ curr
@@ -493,13 +493,21 @@
 elements within the same
 <content>
 element represent alternative licenses. A Client MUST satisfy all terms of at least one of these licenses.
-When multiple declarations apply to the same asset,
+When multiple declarations apply to the same asset, a
 <content>
-elements with a narrower scope MUST replace those with a broader scope. If more than one
+element MUST replace another if its scope is a strict subset of the other’s scope. If more than one
 <content>
 element still applies, the Client MUST treat the asset as unlicensed.
-If a licensing term both permits and prohibits the same usage, user class, or capability within the effective scope, the prohibition MUST take precedence and the usage MUST be treated as not licensed.
-In all cases, RSL licenses MUST be interpreted conservatively to avoid the unintended expansion of rights. Only licensing terms defined in the RSL namespace are considered when determining the effective RSL license.
+If a
+<license>
+element both permits and prohibits the same usage, user class, or capability, the prohibition MUST take precedence and the usage MUST be treated as not licensed under that
+<license>
+.
+In all cases, RSL licenses MUST be interpreted conservatively to avoid the unintended expansion of rights. If the applicable licensing terms are invalid or cannot be determined, the Client MUST treat the affected scope as
+unlicensed
+, meaning that all uses are prohibited except as specified in
+Section 4.3
+. Only licensing terms defined in the RSL namespace are considered when determining the effective RSL license.
 3.1.2 Non-Normative Example
 ​
 The following example illustrates how overlapping declarations are evaluated.
@@ -602,7 +610,9 @@
 ​
 A
 <license>
-element MAY specify restrictions without enumerating all permitted uses or repeating the terms of an underlying license agreement. This keeps licensing declarations compact and readable while accommodating future additions to the RSL vocabulary.
+element MAY specify restrictions without enumerating all permitted uses or repeating the terms of an underlying license agreement. By default, a
+<license>
+permits all uses by all users in all territories, subject to its terms. This keeps licensing declarations compact and readable while accommodating future additions to the RSL vocabulary.
 The following rules apply when evaluating a license:
 Explicit permissions.
 If a
@@ -615,20 +625,20 @@
 <prohibits>
 element is present without a corresponding
 <permits>
-element, only the listed values are prohibited by that element. The declaration makes no assertion about other values.
+element, only the listed values are prohibited by that element.
 Unspecified terms.
 If neither element is present for a given
 type
-, the remaining licensing terms apply without additional restrictions of that type. The absence of an explicit permission or prohibition does not, by itself, imply either.
+, the remaining licensing terms apply without additional restrictions of that type.
 Invalid declarations.
-If a Client cannot evaluate an applicable licensing declaration as required by this specification, it MUST treat the affected scope as unlicensed. The Client MUST NOT fall back to a less specific declaration that would otherwise permit the use.
+If a Client cannot evaluate an applicable licensing declaration as required by this specification, it MUST treat the affected scope as unlicensed, including all assets governed by the document if the document is non-conformant. The Client MUST NOT fall back to a less specific declaration that would otherwise permit the use.
 Examples
 Licensing Terms
 Interpretation
 <permits type="usage">search</permits>
 The license applies only to search indexing and traditional search results.
 <prohibits type="usage">ai-train</prohibits>
-AI training is prohibited. Other uses are unaffected.
+AI training is prohibited. All other uses are permitted.
 <permits type="usage">all</permits>
 and
 <prohibits type="usage">ai-train</prohibits>
@@ -818,7 +828,7 @@
 server
 attribute, the combination of that License Server and the non-empty
 url
-value defines a single authoritative license entry. Path-based
+value defines a single authoritative license entry for an individual asset or a collection of assets. Path-based
 url
 values MUST be prefixed with the origin of the licensed asset.
 When
@@ -1148,7 +1158,7 @@
 <prohibits>
 forbids any AI model training, grounding, or generation using the content. The second excludes
 commercial users
-. The third restricts access within the European Union (EU) region (which might be covered by a different license), following ISO 3166-1 alpha-2 codes.
+. The third restricts access within Germany (which might be covered by a different license), following ISO 3166-1 alpha-2 codes.
 xml
 <
 license
@@ -1174,7 +1184,7 @@
 type
 =
 "geo"
->EU</
+>DE</
 prohibits
 >
 </
@@ -1210,14 +1220,18 @@
 Attribute
 Description
 type
-Optional
-. MUST be one of the following values:
+REQUIRED
+when
+<amount>
+is present,
+OPTIONAL
+otherwise. MUST be one of the following values:
 •
 purchase
 : One-time payment.
 •
 subscription
-: Recurring payment for access.
+: Recurring monthly payment for access.
 •
 training
 : Payment every time the content is used for AI training.
@@ -1595,7 +1609,9 @@
 , the Client MUST submit reports for activity authorized by the license in accordance with the identified profile. A Client that does not recognize or cannot comply with the profile MUST treat that activity as not licensed under the enclosing license.
 When multiple
 <reporting>
-elements apply to the same asset or activity, the Client MUST satisfy each applicable reporting requirement.
+elements within the same
+<license>
+element apply to the same asset or activity, the Client MUST satisfy each applicable reporting requirement.
 Example: Telemetry Reporting
 This example requires telemetry reporting for licensed AI input uses. The reporting profile defines the telemetry protocol and the meaning of the JSON configuration.
 xml
@@ -1804,7 +1820,7 @@
 <alternate>
 elements inherit the licensing terms of their parent
 <content>
-element.
+element, and publishers MUST ensure that each alternative representation contains only content covered by those terms.
 Attribute
 Description
 type
@@ -2202,8 +2218,9 @@
 attribute is present, unless the Client already holds a license covering the asset.
 Honor all specified usage, user, and geographic restrictions.
 Respect payment, attribution, and reporting requirements
-before accessing, copying, or processing the asset for any purpose other than license discovery.
-A Client that cannot obtain a valid RSL document for the asset MUST treat the asset as unlicensed for the purposes of this specification.
+before accessing, copying, or processing the asset for any purpose other than license discovery, or at such later time as specified by the applicable licensing terms or reporting profile.
+A Client that discovers an RSL license association but cannot obtain a valid RSL document MUST treat the affected scope as unlicensed.
+A Client MUST NOT access, copy, or process content designated as unlicensed under this specification except as necessary for license discovery or revalidation, or as authorized by an existing license covering the intended use.
 4.4
 robots.txt
 License Association
@@ -2420,7 +2437,9 @@
 <content>
 elements with explicit
 url
-values that identify the governed asset or asset scope. To apply the same linked RSL document to the scope established by each HTML
+values that identify the governed asset or asset scope without altering the HTML scope established by the
+<link>
+element. To apply the same linked RSL document to the scope established by each HTML
 <link>
 association, the linked RSL document MAY use
 <content url="">
@@ -2552,7 +2571,9 @@
 <item>
 and comply with its defined terms before downloading or processing the referenced asset.
 Example
-This example shows an RSS feed item that identifies the Iris dataset as a licensed asset. The
+This example shows an item in an RSS feed published at
+https://archive.ics.uci.edu/
+that identifies the Iris dataset as a licensed asset. The
 <rsl:content>
 element specifies the dataset file URL, and the nested
 <rsl:license>
@@ -2595,14 +2616,14 @@
 >
 <
 link
->https://ics.uci.edu/dataset/53/iris</
+>https://archive.ics.uci.edu/dataset/53/iris</
 link
 >
 <
 rsl:content
 url
 =
-"/public/53/iris.zip"
+"/static/public/53/iris.zip"
 >
 <
 rsl:license
@@ -2687,7 +2708,9 @@
 When multiple licenses are discoverable for the same asset (for example, both a site-wide license in
 robots.txt
 and a page-specific embedded license):
-The most specific license (e.g., page-level) replaces broader site-level licenses.
+The most specific license association (e.g., page-level or resource-specific HTTP
+Link
+header) replaces broader site-level associations.
 Multiple references to the same RSL document for the same asset scope MUST be treated as a single association.
 Publishers SHOULD ensure consistency across discovery channels to avoid ambiguity.
 4.10 Enforcement and Compliance
@@ -2710,12 +2733,12 @@
 The response SHOULD include either:
 a response body with
 Content-Type: application/rsl+xml
-containing an inline RSL license document representing a dynamic or request-specific license.
+containing an inline RSL license document representing a dynamic or request-specific license, or
 a
 Link
 header pointing to the governing RSL license (
 rel="license"; type="application/rsl+xml"
-), or
+).
 These mechanisms enable clients to discover applicable terms and proceed with license acquisition or renewal before retrying the request.
 Example Response: Inline License
 http
@@ -2822,7 +2845,7 @@
 ] and related specifications to support machine-readable licensing.
 OLP enables:
 License acquisition
-: allowing clients to obtain verifiable authorization to access or use digital assets governed by RSL licenses.
+: allowing clients to acquire a license that governs access to and use of the licensed content.
 License validation
 : enabling publishers and resource servers to confirm that a license token is valid and covers the requested asset.
 Key retrieval
@@ -2872,20 +2895,16 @@
 server
 attribute in the
 <content>
-element is set, the client sends a licensing request to that License server’s
+element is set, the client sends a licensing request to that License Server’s
 /token
 endpoint,
 unless
-it has already obtained a license, or accepted the terms of a
-<standard>
-or
-<custom>
-license that governs the asset.
+it already holds a license covering the asset.
 The License Server authenticates the Client, evaluates the request against the publisher’s terms, and issues a License Token.
 If the content is encrypted, the Client uses the
 /key
 endpoint of the License Server to obtain a decryption key governed by the license.
-This model preserves the decentralized nature of the web while ensuring that every automated interaction by a conformant Client with licensed content is traceable, auditable, and compliant with the publisher’s terms. License servers MAY support additional operational features, such as registration, billing, or reporting, but these are outside the normative scope of this specification.
+License servers MAY support additional operational features, such as registration, billing, or reporting, but these are outside the normative scope of this specification.
 All OLP communications MUST occur over HTTPS, and clients MUST authenticate according to OAuth 2.0 client authentication procedures before any license-related requests.
 5.2 Endpoints Summary
 ​
@@ -2914,7 +2933,13 @@
 Retrieve a key for decrypting an asset protected under the
 Encrypted Media Standard (EMS)
 .
-License Servers MAY provide additional implementation-specific endpoints (for example, for registration or billing), but such endpoints are non-normative and outside the scope of this specification. A conformant implementation of OLP MUST, at minimum, support all endpoints described above.
+License Servers MAY provide additional implementation-specific endpoints (for example, for registration or billing), but such endpoints are non-normative and outside the scope of this specification. A conformant implementation of OLP MUST, at minimum, support
+/token
+and
+/introspect
+and MUST also support
+/key
+if it implements EMS.
 5.3 Client Authentication
 ​
 RSL License Servers implementing the OLP API MUST authenticate all clients before issuing, validating, or disclosing license information. Authentication follows the OAuth 2.0 client authentication framework defined in [
@@ -3035,15 +3060,17 @@
 YES
 A URL-encoded
 <license>
-XML fragment describing the requested terms. Other licensing formats MAY be provided when specified by the accompanying
-license_type
-parameter.
+XML fragment describing the requested terms.
 license_type
 string
 NO
-Media type of the license parameter. Defaults to
+Media type of the
+license
+parameter. MUST be
 application/rsl+xml
-. Used to indicate support for other licensing formats.
+if specified. Defaults to
+application/rsl+xml
+.
 resource
 string
 YES
@@ -3259,7 +3286,9 @@
 resource
 string
 YES
-The UTF-8 encoded URL of the digital asset for which access is being checked.
+The absolute URL of the individual asset for which access is being checked, using its canonical RSL asset identifier as defined in
+Section 3.3.1
+.
 Example Request
 This example illustrates a request to the
 /introspect
@@ -3479,8 +3508,8 @@
 resource
 string
 YES
-The canonical RSL asset identifier for the encrypted asset, expressed as an absolute URL. Clients MUST resolve relative paths against the asset’s origin as specified in
-Section 3.3.1
+The absolute URL of the individual encrypted asset, determined as specified in
+Section 5.5.2
 .
 The client MUST submit the request body as a JSON object with the media type
 application/json
@@ -4056,7 +4085,7 @@
 endpoint before attempting to decrypt or process the file.
 7.2 Encryption and Decryption Workflow
 ​
-EMS defines a uniform workflow for publishers and clients to encrypt, distribute, and access digital assets under RSL licensing control. This workflow ensures that all encryption, key retrieval, and decryption actions are tied to valid RSL licenses issued through the Open License Protocol.
+EMS defines a uniform workflow for publishers and clients to encrypt, distribute, and access digital assets under RSL licensing control.
 7.2.1 Overview
 ​
 An EMS transaction consists of three primary phases:
@@ -4073,9 +4102,9 @@
 7.2.2 Publisher Encryption Process
 ​
 Before distributing an EMS file, the publisher or License Server MUST:
-Generate a unique symmetric key for the asset (conforming to [
+Use a unique symmetric key (conforming to [
 RFC 7517
-]).
+]) generated by the License Server for the asset.
 Encrypt the digital asset with that key using a supported symmetric cipher (algorithm choice is implementation-defined).
 Host the encrypted file at a publicly accessible URL (typically ending with
 .enc
@@ -4114,7 +4143,7 @@
 When distributing encryption keys through the Encrypted Media Standard (EMS), implementers MUST protect key material using authenticated encryption and ensure that symmetric keys are never transmitted in plaintext. Replay protection, token expiration, and clock synchronization SHOULD be implemented to reduce the risk of replay or timing attacks.
 9. Privacy Considerations
 ​
-RSL deployments may involve processing identifiers for publishers, platforms, crawlers, or end-users. Logs of license acquisition or token validation events may constitute personal data under applicable privacy regulations.
+RSL deployments may involve processing identifiers for publishers, platforms, crawlers, or end-users. Logs of license acquisition, token validation, or reporting events may constitute personal data under applicable privacy regulations.
 Operators SHOULD minimize data collection, avoid correlating identifiers across services, and apply strict data-retention limits. Where feasible, RSL tokens SHOULD be treated as opaque and non-reversible to prevent linking client activity across domains.
 License servers and resource servers SHOULD disclose their privacy practices in human-readable form and MUST comply with relevant data-protection laws. Implementations SHOULD avoid embedding personally identifiable information within license metadata or XML attributes.
 10. IANA Considerations and Normative Changes to RFCs
@@ -4165,10 +4194,10 @@
 ​
 Development of the Really Simple Licensing (RSL) standard was a collaborative effort by publishers, technologists, standards engineers, and platform operators committed to building a sustainable, rights-respecting foundation for the open web.
 The authors thank the following individuals and organizations for their substantial contributions to the design, review, and testing of this specification:
-Elisabeth Douglas (Wikihow)
+Elizabeth Douglas (wikiHow)
 Tony Stubblebine (Medium)
-Tim O'Reilly (O'Reilly Publishing)
-Doug Leeds (RSL Collective)
+Tim O'Reilly (O'Reilly Media)
+Doug Leeds (Internet Licensing Collective)
 Jonathan Roberts (People Inc.)
 Will Allen (Cloudflare)
 Timid Robot Zehta (Creative Commons)
@@ -4849,7 +4878,7 @@
 255
 256
 257
-Copyright © 2025 RSL Collective. Licensed under
+Copyright © 2025 Internet Licensing Collective. Licensed under
 CC BY-ND 4.0
 .
-“RSL” and “Really Simple Licensing” are trademarks of the RSL Collective.
+“RSL” and “Really Simple Licensing” are trademarks of the Internet Licensing Collective.
```

</details>
