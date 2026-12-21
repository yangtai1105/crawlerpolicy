---
schema_version: 1
slug: rsl-standard-rsl-1-0-specification-adds-default-rights-evaluation-rules-and-enforces-required
title: "RSL 1.0 Specification Adds Default Rights Evaluation Rules and Enforces Required Schema Attributes"
source: rsl-standard
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - licensing-monetization
  - access-controls
actors:
  - "RSL Technical Steering Committee"
subject: both
event_date: 2026-12-21T17:37:34.801954+00:00
published_at: 2026-12-21T17:37:34.801954+00:00
detected_at: 2026-12-21T17:37:34.801954+00:00
source_urls:
  - "https://rslstandard.org/rsl"
change_kind: material
importance: 0.65
confidence: high
evidence_ids:
  - "rsl-standard--97f00c024f53c0a5"
trend_signals:
  - formalization of machine-readable licensing semantics
  - fail-closed parsing norms for AI data usage
development_slug: rsl-1-0-specification-adds-default-rights-evaluation-rules-and-enforces-required
protocols:
  - "rsl"
backfilled: false
---

## Summary

The RSL Technical Steering Committee updated the Really Simple Licensing 1.0 specification with explicit rules governing default rights positions, conflict resolution, and schema conformance. The revision establishes normative behavior for unmatched permissions, mandates that the type attribute is required on permits, prohibits, and legal elements, and requires path-based asset URLs to include origin prefixes. It also clarifies that multiple license elements within a content block function as alternative licenses where a client must satisfy at least one.

## Key facts

- The specification introduces Section 3.1.3 ('Default Rights Position'), establishing that an explicit permits element limits usage exclusively to listed values, while an explicit prohibits element without permits only bans listed values without asserting terms for others.
- If a client cannot evaluate an applicable licensing declaration, it 'MUST treat the affected scope as unlicensed' and 'MUST NOT fall back to a less specific declaration that would otherwise permit the use.'
- Multiple <license> elements within the same <content> element are formally defined as alternative licenses, requiring a client to 'satisfy all terms of at least one of these licenses.'
- When multiple declarations apply to the same asset, narrower <content> scopes replace broader ones, and if more than one still applies, the client 'MUST treat the asset as unlicensed.'
- The type attribute is now designated as REQUIRED across the <permits>, <prohibits>, and <legal> elements, whereas it was previously listed as optional.
- Path-based url values on the <content> element 'MUST be prefixed with the origin of the licensed asset.'
- For RFC 3339 timestamps in the lastmod attribute, 'The characters T and Z MUST be uppercase.'
- The <custom> payment element's value was restricted from a 'valid URL or path' to strictly 'an absolute URL identifying the publisher’s licensing endpoint.'

## Insight

By codifying how parsers evaluate unstated terms and conflicting scopes, RSL closes ambiguity between permissive and restrictive interpretations of automated access rules, preventing clients from falling back to broader, more permissive declarations when parsing fails.

## Implication

Developers building RSL parsers, crawlers, and licensing engines must update validation logic to treat the type attribute on permits, prohibits, and legal declarations as mandatory, enforce strict RFC 3339 timestamp formatting, and implement fail-closed evaluation that treats invalid scopes as unlicensed.

## Why it matters

Clear evaluation precedence and fail-closed error handling prevent automated crawlers and AI agents from misinterpreting partial or invalid rights declarations as open access.

## Evidence

- [Primary source](https://rslstandard.org/rsl)
- Evidence ID: `rsl-standard--97f00c024f53c0a5`

<details><summary>View observed change</summary>

```diff
--- prev
+++ curr
@@ -54,7 +54,7 @@
 ​
 This section provides non-normative examples illustrating how RSL expresses common licensing scenarios for digital publishers.
 Example: Prohibit AI Use and Search Summaries
-The publisher allows access to its site for indexing and linking in search results, but prohibits any use by AI systems, including model training or reuse of the content in grounding, retrieval, or generative search summaries.
+The publisher prohibits any use by AI systems, including model training or reuse of the content in grounding, retrieval, or generative search summaries. This restriction does not affect indexing and linking in traditional search results.
 xml
 <
 rsl
@@ -96,7 +96,7 @@
 6
 7
 Example: AI Use Requires a Custom License
-The publisher allows access to its site for indexing and linking in search results, but requires obtaining a royalty license through the publisher’s licensing endpoint for any use by AI systems, including model training or reuse of the content in grounding, retrieval, or generative search summaries.
+The publisher requires obtaining a royalty license through the publisher’s licensing endpoint for any use by AI systems, including model training or reuse of the content in grounding, retrieval, or generative search summaries.
 xml
 <
 rsl
@@ -264,7 +264,9 @@
 The accompanying Open License Protocol, Crawler Authorization Protocol, and Encrypted Media Standard protocols are OPTIONAL extensions that provide additional content rights enforcement, authorization, or encryption functions. Implementers MAY adopt RSL as a licensing and discovery framework without implementing any of these network protocols.
 For example, a publishing or hosting platform that already operates its own licensing server can expose RSL licenses to ensure its terms are discoverable and machine-readable while continuing to use its existing authorization or payment infrastructure.
 This layered approach ensures that RSL remains interoperable, incremental, and compatible with both open-web and proprietary licensing ecosystems.
-RSL documents MAY include elements, attributes, and tokens from XML namespaces other than the RSL namespace. Such constructs are considered
+RSL documents MAY include elements and attributes from XML namespaces other than the RSL namespace where permitted by the schema in
+Appendix A
+. Such constructs are considered
 extensions
 . RSL processors MUST ignore any extensions they do not recognize, including their contents, for RSL Core conformance and evaluation. Extensions MUST NOT change the meaning of elements defined in this specification. An extension profile MAY impose additional conformance requirements on RSL elements used within its extension elements.
 1.3 Versioning and Namespace Policy
@@ -308,10 +310,12 @@
 The owner or controller of digital assets who defines their RSL licensing terms.
 Asset
 Any digital work, including web pages, images, videos, datasets, and software code, that is identified by a URL and covered by an RSL license.
-The XML namespace name for this specification is:
+The XML namespace name [
+Namespaces in XML
+] for this specification is:
 https://rslstandard.org/rsl
 1
-All RSL documents MUST declare this namespace as the default namespace on the root
+Standalone RSL documents MUST declare this namespace as the default namespace on the root
 <rsl>
 element and SHOULD NOT use a prefix.
 xml
@@ -340,7 +344,7 @@
 specification and declare the RSL namespace, as described in
 Section 2.2
 .
-All RSL implementations MUST recognize the RSL namespace URI as the authoritative identifier for the standard. Only elements and attributes defined in this namespace participate in RSL license evaluation; outside an extension that the processor does not recognize, any unknown element or attribute in the RSL namespace MUST render the document non-conformant, and elements from other namespaces MUST be ignored for RSL Core evaluation.
+All RSL implementations MUST recognize the RSL namespace URI as the authoritative identifier for the standard. Only elements and attributes defined by this specification participate in RSL license evaluation; outside an extension that the processor does not recognize, any unknown element or attribute in the RSL namespace MUST render the document non-conformant, and elements from other namespaces MUST be ignored for RSL Core evaluation.
 Example
 xml
 <
@@ -484,8 +488,16 @@
 and
 <license>
 elements, as well as multiple licensing terms, that apply to the same asset or request. The order in which these elements or terms appear in the document MUST NOT affect their interpretation.
-An RSL processor MUST evaluate all applicable licensing terms together to determine the effective license.
-When multiple declarations apply to the same scope, more specific declarations, such as those with narrower asset scope or more constrained usage or user classes, MUST take precedence over less specific declarations.
+Multiple
+<license>
+elements within the same
+<content>
+element represent alternative licenses. A Client MUST satisfy all terms of at least one of these licenses.
+When multiple declarations apply to the same asset,
+<content>
+elements with a narrower scope MUST replace those with a broader scope. If more than one
+<content>
+element still applies, the Client MUST treat the asset as unlicensed.
 If a licensing term both permits and prohibits the same usage, user class, or capability within the effective scope, the prohibition MUST take precedence and the usage MUST be treated as not licensed.
 In all cases, RSL licenses MUST be interpreted conservatively to avoid the unintended expansion of rights. Only licensing terms defined in the RSL namespace are considered when determining the effective RSL license.
 3.1.2 Non-Normative Example
@@ -586,19 +598,64 @@
 1
 2
 the prohibition would take precedence, and AI training would be treated as not licensed.
+3.1.3 Default Rights Position
+​
+A
+<license>
+element MAY specify restrictions without enumerating all permitted uses or repeating the terms of an underlying license agreement. This keeps licensing declarations compact and readable while accommodating future additions to the RSL vocabulary.
+The following rules apply when evaluating a license:
+Explicit permissions.
+If a
+<permits>
+element is present for a given
+type
+, only the listed values are permitted under that license, subject to any applicable prohibitions.
+Explicit prohibitions.
+If a
+<prohibits>
+element is present without a corresponding
+<permits>
+element, only the listed values are prohibited by that element. The declaration makes no assertion about other values.
+Unspecified terms.
+If neither element is present for a given
+type
+, the remaining licensing terms apply without additional restrictions of that type. The absence of an explicit permission or prohibition does not, by itself, imply either.
+Invalid declarations.
+If a Client cannot evaluate an applicable licensing declaration as required by this specification, it MUST treat the affected scope as unlicensed. The Client MUST NOT fall back to a less specific declaration that would otherwise permit the use.
+Examples
+Licensing Terms
+Interpretation
+<permits type="usage">search</permits>
+The license applies only to search indexing and traditional search results.
+<prohibits type="usage">ai-train</prohibits>
+AI training is prohibited. Other uses are unaffected.
+<permits type="usage">all</permits>
+and
+<prohibits type="usage">ai-train</prohibits>
+All automated uses except AI training are permitted.
+<permits type="usage">ai-all</permits>
+and
+<prohibits type="usage">ai-train</prohibits>
+The license permits AI uses except training, which is explicitly prohibited.
+<payment><standard>…</standard></payment>
+All uses are subject to the referenced license.
+<payment><custom>…</custom></payment>
+All uses require a license obtained through the specified custom licensing process.
 3.2
 <rsl>
 : Root Element
 ​
 The
 <rsl>
-element is the top-level container for all RSL documents. It defines the namespace and encloses one or more
+element is the
+top-level container
+for all RSL documents. It defines the namespace and encloses one or more
 <content>
-elements to declare the document as an RSL license and establish scope for all contained licensing information.
+elements, extension elements, or both, which establish the scope of the licensing information they contain.
 Attribute
 Description
 xmlns
-Required
+Required for standalone RSL documents
 . Must be set to
 https://rslstandard.org/rsl
 .
@@ -622,7 +679,7 @@
 3
 3.2.1 Revalidation of RSL Documents and License Associations
 ​
-RSL documents are not permanent grants, and their licensing terms or governing associations may change over time. Clients MUST ensure that the RSL document and license association they rely on are revalidated in accordance with the
+RSL documents are machine-readable declarations of licensing terms that may be updated or withdrawn at any time. They do not constitute permanent grants or transfers of rights. Clients MUST ensure that the RSL document and license association they rely on are revalidated in accordance with the
 max-age
 attribute, which defines how long a Client MAY treat the RSL document and the license association mechanism used to discover it as authoritative.
 max-age
@@ -685,7 +742,7 @@
 Section 4.8
 , this value MUST be a path conforming to the rules defined in [
 RFC 9309
-], including the use of wildcards (
+], including the use of special characters (
 *
 ,
 $
@@ -696,9 +753,7 @@
 Open License Protocol (OLP)
 . If this attribute is present, the
 url
-attribute MUST be non-empty, and clients MUST obtain a license from this server for the specified asset before access, even if the license type is
-free
-.
+attribute MUST be non-empty, and Clients MUST obtain a license from this server for the specified asset before access, unless they already hold a license covering the asset.
 encrypted
 Optional
 . Boolean (
@@ -718,7 +773,11 @@
 Optional
 . [
 RFC 3339
-] timestamp indicating the date and time the asset was last modified.
+] timestamp indicating the date and time the asset was last modified. The characters
+T
+and
+Z
+MUST be uppercase.
 Example
 xml
 <
@@ -758,7 +817,9 @@
 server
 attribute, the combination of that License Server and the non-empty
 url
-value defines a single authoritative license entry.
+value defines a single authoritative license entry. Path-based
+url
+values MUST be prefixed with the origin of the licensed asset.
 When
 url=""
 is permitted by an association mechanism, the empty value identifies the scope established by that association mechanism rather than a separately identified asset URL. Such association-defined scopes MUST be interpreted only as provided by the applicable association mechanism.
@@ -891,15 +952,17 @@
 <license>
 elements MAY appear within the same
 <content>
-to express distinct term sets. This element establishes the legal framework for the use of the digital asset by defining the scope of a licensable work (web page, image, dataset, etc.) and connecting it to its governing license and metadata.
+element to express alternative licenses. This element establishes the legal framework for the use of the digital asset by defining the scope of a licensable work (web page, image, dataset, etc.) and connecting it to its governing license and metadata.
 3.4.1 Licensing Vocabularies
 ​
-RSL defines standard vocabularies for expressing categories of restrictions and permissions that govern how automated processing systems may access or use digital assets, including categories of use and the classes of users or operators under which such use is authorized or restricted.
+RSL defines standard vocabularies for expressing categories of restrictions and permissions that govern how automated processing systems may access or use digital assets, including categories of use and the classes of users or operators under which such use is authorized or restricted. The
+geo
+type identifies the geographic territories in which a use is permitted or prohibited under the applicable license agreement.
 The vocabularies defined in this section are normative and are used by the
 <permits>
 and
 <prohibits>
-elements to express authorization, restriction, and scope. Tokens from extension namespaces MAY appear but MUST NOT be interpreted unless explicitly recognized and supported by the processor.
+elements to express authorization, restriction, and scope.
 3.4.1.1 Usage Vocabulary
 ​
 The
@@ -972,22 +1035,21 @@
 <permits>
 element exists for a given
 type
-, only the listed values, separated by one or more spaces, are allowed. This element positively enumerates what a Client MAY do with the content, overriding implicit restrictions.
-Attribute
+, only the listed values, separated by one or more spaces, are allowed under this license. This element positively enumerates what a Client MAY do with the content, overriding implicit restrictions. The
+type
+attribute is REQUIRED and MUST have one of the following values.
+Value
 Description
-type="usage"
-Optional
-. Defines categories of automated use for the digital asset that are explicitly permitted. The allowed values and their normative definitions are specified in
+usage
+Defines categories of automated use for the digital asset that are explicitly permitted. The allowed values and their normative definitions are specified in
 Section 3.4.1.1 (Usage Vocabulary)
 .
-type="user"
-Optional
-. Restricts license to certain classes of end users. The allowed values and their normative definitions are specified in
+user
+Restricts the license to specified user classes. The allowed values and their normative definitions are specified in
 Section 3.4.1.2 (User Vocabulary)
 .
-type="geo"
-Optional
-. Restricts usage to within specified
+geo
+Restricts usage to within specified
 ISO 3166-1 alpha-2
 country or region codes (e.g.,
 US
@@ -1036,7 +1098,9 @@
 5
 The first
 <permits>
-element authorizes AI input uses (e.g., retrieval-augmented generation or grounding) and prohibits all other uses. The second limits access to non-commercial and educational users. The third restricts the license to U.S. and German jurisdictions, using ISO 3166-1 alpha-2 country codes.
+element limits the license to
+AI input
+uses (e.g., retrieval-augmented generation or grounding). The second limits access to non-commercial and educational users. The third restricts the license to U.S. and German jurisdictions, using ISO 3166-1 alpha-2 country codes.
 3.6
 <prohibits>
 : Disallowed Uses
@@ -1055,22 +1119,21 @@
 <prohibits>
 appear for the same
 type
-, prohibitions take precedence.
-Attribute
+, prohibitions take precedence. The
+type
+attribute is REQUIRED and MUST have one of the following values.
+Value
 Description
-type="usage"
-Optional
-. Defines categories of automated use for the digital asset that are explicitly prohibited. The allowed values and their normative definitions are specified in
+usage
+Defines categories of automated use for the digital asset that are explicitly prohibited. The allowed values and their normative definitions are specified in
 Section 3.4.1.1 (Usage Vocabulary)
 .
-type="user"
-Optional
-. Restricts license to exclude certain classes of end users. The allowed values and their normative definitions are specified in
+user
+Excludes specified user classes. The allowed values and their normative definitions are specified in
 Section 3.4.1.2 (User Vocabulary)
 .
-type="geo"
-Optional
-. Restricts usage by excluding specified
+geo
+Restricts usage by excluding specified
 ISO 3166-1 alpha-2
 country or region codes (e.g.,
 US
@@ -1082,7 +1145,9 @@
 <prohibits>
 element explicitly forbids certain uses, user types, and geographic regions—even when other activities are permitted under the license. The first
 <prohibits>
-forbids any AI model training, grounding, or generation using the content. The second excludes commercial users, limiting access to non-commercial or educational contexts. The third restricts access within the European Union (EU) region (which might be covered by a different license), following ISO 3166-1 alpha-2 codes.
+forbids any AI model training, grounding, or generation using the content. The second excludes
+commercial users
+. The third restricts access within the European Union (EU) region (which might be covered by a different license), following ISO 3166-1 alpha-2 codes.
 xml
 <
 license
@@ -1131,14 +1196,16 @@
 <content>
 element defines a
 server
-attribute, clients MUST obtain a license from the License Server,
+attribute, Clients MUST obtain a license from the License Server as specified in
+Section 3.3
+,
 regardless of the payment
 type
 , including when
 type="free"
 or
 type="attribution"
-. This requirement allows the License Server to maintain a consistent registry of licensees and usage events for all licensed content.
+.
 Attribute
 Description
 type
@@ -1289,7 +1356,7 @@
 <custom>
 identifies the location or path of a publisher-specific license endpoint (e.g., a contact form or license agreement page). The value of
 <custom>
-MUST be a valid URL or path identifying the publisher’s licensing endpoint.
+MUST be an absolute URL identifying the publisher’s licensing endpoint.
 The
 <custom>
 element enables publishers to maintain direct control over licensing terms while preserving compatibility with RSL’s machine-readable format. This element is typically used when licensing terms:
@@ -1611,12 +1678,13 @@
 warranty
 ) MAY appear no more than once within a given
 <license>
-element.
-Attribute
+element. The
+type
+attribute is REQUIRED and MUST have one of the following values.
+Value
 Description
-type="warranty"
-Optional
-. Declares warranties made by the licensor about the asset. Entities must be one or more of the following values, separated by one or more spaces:
+warranty
+Declares warranties made by the licensor about the asset. MUST be one or more of the following values, separated by one or more spaces:
 •
 ownership
 : Licensor owns/controls copyright or exclusive licensing rights.
@@ -1632,9 +1700,8 @@
 •
 no-malware
 : Asset is free from malicious code and does not intentionally impair systems.
-type="disclaimer"
-Optional
-. Declares disclaimers that qualify or negate warranties or liability. Entities must be one or more of the following values, separated by one or more spaces:
+disclaimer
+Declares disclaimers that qualify or negate warranties or liability. MUST be one or more of the following values, separated by one or more spaces:
 •
 as-is
 : Asset provided "as is".
@@ -1647,9 +1714,8 @@
 •
 no-indemnity
 : Licensor does not provide indemnification.
-type="attestation"
-Optional
-. Boolean (
+attestation
+Boolean (
 true
 /
 false
@@ -1659,14 +1725,12 @@
 true
 , declares:
 “The party responsible for the declaration affirms that they own, administer, or are authorized to assert the rights described in this declaration, and that appropriate documentation or authority is on file”.
-type="contact"
-Optional
-. A single, valid URL (including
+contact
+A single, valid URL (including
 mailto:
 ) or email address where others can reach the rights holder or their representative with questions, verification requests, or disputes.
-type="proof"
-Optional
-. One or more absolute URIs (space-separated) referencing cryptographically verifiable evidence that this license was issued or endorsed by the asserted authority. Examples include transparency-log entries, verifiable credentials, or blockchain transaction pages published by official rights registries, law firms, or other trusted entities that maintain verified records of ownership or representation. This element does not replace
+proof
+One or more absolute URIs (space-separated) referencing cryptographically verifiable evidence that this license was issued or endorsed by the asserted authority. Examples include transparency-log entries, verifiable credentials, or blockchain transaction pages published by official rights registries, law firms, or other trusted entities that maintain verified records of ownership or representation. This element does not replace
 attestation
 or
 contact
@@ -2063,14 +2127,18 @@
 8
 4. Associating RSL Licenses with Digital Assets
 ​
-An RSL license defines the machine-readable usage, licensing, and legal terms of service that govern access to a digital asset. Every digital asset covered by this specification MUST have an explicit or discoverable association with its corresponding RSL license.
+An RSL license defines the machine-readable usage, licensing, and legal terms of service that govern access to a digital asset. Every digital asset covered by this specification MUST have an explicit or discoverable association with its corresponding RSL license. Clients MAY retrieve and parse an asset to the extent necessary to discover and evaluate its associated RSL license.
 Any crawler, agent, or automated system that requests, retrieves, or processes a digital asset covered by an RSL license MUST:
 Locate
-the associated license using one of the discovery mechanisms described below.
+all applicable licenses using the discovery mechanisms described in
+Section 4.2
+.
 Retrieve and parse
-the RSL license before accessing or processing the asset.
+each RSL license before accessing or processing the asset for any purpose other than license discovery.
 Comply
-with the terms and restrictions defined in that license.
+with the terms and restrictions of the effective license determined under
+Section 4.9
+.
 Obtain a valid license token
 or authorization, if required, from the designated License Server.
 Failure to do so constitutes non-conformance with the terms of service governing the digital asset.
@@ -2091,7 +2159,7 @@
 HTTP
 Link
 header
-Link: <license-URL>; rel="license"
+Link: <license-URL>; rel="license"; type="application/rsl+xml"
 Attaches the license relationship at the HTTP protocol level.
 HTML
 <link>
@@ -2105,16 +2173,18 @@
 <item>
 Declares licensing terms for content distributed through RSS or syndication feeds.
 Media or data file
-File metadata (e.g., XMP, ID3, EPUB
-<metadata>
-)
+File metadata (e.g., XMP, ID3, EPUB metadata records)
 Embeds the license in the digital asset so that licensing metadata travels with the file.
 Clients MUST check all available association points and MAY cache previously retrieved licenses according to standard caching semantics.
 4.3 Normative Behavior for Clients
 ​
 A conformant client accessing any web resource or asset MUST:
-Identify the governing RSL license using one of the supported discovery methods.
-Retrieve or extract the referenced license file.
+Identify all applicable RSL licenses
+by checking all available association points as described in
+Section 4.2
+.
+Retrieve or extract
+each applicable RSL document.
 Validate its XML structure and confirm that it conforms to the RSL namespace.
 Interpret all
 <permits>
@@ -2125,12 +2195,14 @@
 , and
 <reporting>
 elements to determine permitted uses and applicable obligations.
-Obtain a license token from the associated License Server if required (
+Obtain a license
+from the associated License Server if a
 server
-attribute present).
+attribute is present, unless the Client already holds a license covering the asset.
 Honor all specified usage, user, and geographic restrictions.
-Respect payment, attribution, and reporting requirements before accessing, copying, or processing the asset.
-A Client that cannot obtain a valid RSL document for the asset MUST treat the asset as unlicensed.
+Respect payment, attribution, and reporting requirements
+before accessing, copying, or processing the asset for any purpose other than license discovery.
+A Client that cannot obtain a valid RSL document for the asset MUST treat the asset as unlicensed for the purposes of this specification.
 4.4
 robots.txt
 License Association
@@ -2142,13 +2214,9 @@
 , that associates a website or section of a website with one or more governing RSL license documents.
 The
 License
-directive MAY be specified either:
-globally (outside any
-User-agent
-group), in which case it applies to all clients, or
-within a
-User-agent
-group, in which case it applies only to clients that select that group under REP group selection rules.
+directive is global and applies to all clients regardless of its placement in the
+robots.txt
+file.
 4.4.1 Syntax
 ​
 The
@@ -2163,7 +2231,7 @@
 =
 "License"
 ":"
-OWS absolute-URI OWS
+*WSP absolute-URI *WSP
 1
 The value MUST be an absolute URI.
 Comments (
@@ -2179,35 +2247,6 @@
 The
 License
 directive declares the location(s) of one or more RSL license documents that define the licensing terms for content under the website’s control.
-Scope is determined by placement:
-Group-scoped
-: A
-License
-directive that appears within a
-User-agent
-group applies only to clients that select that group under [
-RFC 9309
-].
-Global
-: A
-License
-directive that appears outside any
-User-agent
-group applies to all clients.
-If a client selects a
-User-agent
-group that contains one or more
-License
-directives, the client MUST treat those group-scoped directives as the candidate license set for that client, and MUST ignore any global
-License
-directives.
-If the selected
-User-agent
-group contains no
-License
-directives, the client MUST use any global
-License
-directives as the candidate license set.
 The
 License
 directive does not modify the access permissions expressed by
@@ -2219,14 +2258,9 @@
 ​
 If multiple
 License
-directives are present in the applicable scope (group-scoped for the selected
-User-agent
-group, otherwise global), clients MAY retrieve each listed license document. The effective license for any given resource is determined according to
+directives are present, clients MUST retrieve each listed license document. The effective license for any given resource is determined according to
 Section 4.9
 .
-If no valid License directive exists, Clients SHOULD attempt other discovery mechanisms (
-Section 4.2
-). If none succeed, the resource MUST be treated as unlicensed for the purposes of this specification.
 4.4.4 Examples
 ​
 In this example, all crawlers accessing any resource under
@@ -2289,20 +2323,19 @@
 6
 7
 8
-In this example,
-ExampleBot
-MUST first retrieve and interpret
-https://example.com/examplebot-license.xml
-. All other crawlers MUST first retrieve and interpret
-https://example.com/default-license.xml
-.
+In this example, the
+License
+directive applies to all crawlers, regardless of the
+User-agent
+group they select.
 robots.txt
+plaintext
 User-agent: ExampleBot
-Allow: /
-License: https://example.com/examplebot-license.xml
+Disallow: /private/
 User-agent: *
 Allow: /
-License: https://example.com/default-license.xml
+Sitemap: https://example.com/sitemap.xml
+License: https://example.com/license.xml
 1
 2
 3
@@ -2310,11 +2343,14 @@
 5
 6
 7
+8
 4.5 HTTP Header License Association
 ​
 Servers MAY associate a returned resource with its governing RSL license using the HTTP
 Link
-header. The
+header [
+RFC 8288
+]. The
 Link
 header
 rel
@@ -2413,6 +2449,10 @@
 type="application/rsl+xml"
 to associate an HTML element and its descendants with a complete embedded RSL license document. The embedded RSL document MUST include exactly one
 <content>
+element. Publishers MUST ensure that embedded RSL documents do not contain literal
+</script>
+sequences that would prematurely terminate the enclosing HTML
+<script>
 element.
 The embedded RSL document MAY specify a non-empty
 url
@@ -2535,6 +2575,16 @@
 title
 >
 <
+link
+>https://archive.ics.uci.edu/</
+link
+>
+<
+description
+>UCI Machine Learning Repository datasets</
+description
+>
+<
 item
 >
 <
@@ -2576,137 +2626,6 @@
 >
 </
 rss
->
-1
-2
-3
-4
-5
-6
-7
-8
-9
-10
-11
-12
-13
-14
-RSL licenses MAY be embedded directly in the metadata facility of media or data files. Embedded media and data file association applies RSL licensing terms to the containing file.
-The embedded RSL document MUST specify a stable canonical URL in the
-url
-attribute of the
-<rsl:content>
-element. This value identifies the containing file for license evaluation, license acquisition, caching, and provenance across locations, copies, or syndicated uses.
-An embedded RSL license fragment MUST:
-Be valid XML in the
-https://rslstandard.org/rsl
-namespace.
-Be enclosed in an
-<rsl:rsl>
-element that declares
-xmlns:rsl="https://rslstandard.org/rsl"
-, with all child elements namespace-qualified (for example,
-rsl:content
-,
-rsl:license
-) when embedded in a non-RSL container.
-Include exactly one
-<rsl:content>
-element.
-Specify a non-empty, stable canonical URL in the
-url
-attribute of the
-<rsl:content>
-element.
-Conform to all structural and processing requirements of this specification.
-Be stored in a metadata facility appropriate to the container format (e.g., EPUB
-<metadata>
-, XMP for image/PDF, ID3/atoms for audio/video, PNG
-iTXt
-, or equivalent).
-EPUB Example
-This example shows an embedded RSL license in an EPUB document that applies licensing terms for AI training to the EPUB document. The
-url
-attribute of the
-<rsl:content>
-element specifies
-https://press.example.com/example-book.epub
-as the canonical RSL asset identifier for the document, allowing the license to remain associated with the same asset regardless of the location from which the EPUB file is retrieved and preserving provenance for the associated content.
-xml
-<
-package
-version
-=
-"3.0"
-xmlns
-=
-"http://www.idpf.org/2007/opf"
-xmlns:dc
-=
-"http://purl.org/dc/elements/1.1/"
-xmlns:rsl
-=
-"https://rslstandard.org/rsl"
->
-<
-metadata
->
-<
-dc:title
->Scaling People: Tactics for Company Building</
-dc:title
->
-<
-rsl:rsl
->
-<
-rsl:content
-url
-=
-"https://press.example.com/example-book.epub"
-server
-=
-"https://api.example.com"
->
-<
-rsl:license
->
-<
-rsl:permits
-type
-=
-"usage"
->ai-train</
-rsl:permits
->
-<
-rsl:payment
-type
-=
-"crawl"
->
-<
-rsl:standard
->https://example.com/license</
-rsl:standard
->
-</
-rsl:payment
->
-</
-rsl:license
->
-</
-rsl:content
->
-</
-rsl:rsl
->
-</
-metadata
->
-</
-package
 >
 1
 2
@@ -2724,25 +2643,51 @@
 14
 15
 16
-17
-18
-19
+RSL licenses MAY be embedded directly in the metadata of media or data files or stored as linked metadata records within the same file. Embedded media and data file association applies RSL licensing terms to the containing file.
+The embedded RSL document MUST specify a stable canonical URL in the
+url
+attribute of the
+<rsl:content>
+element. This value identifies the containing file for license evaluation, license acquisition, caching, and provenance across locations, copies, or syndicated uses.
+An embedded RSL license MUST:
+Be valid XML in the
+https://rslstandard.org/rsl
+namespace.
+Be enclosed in an
+<rsl:rsl>
+element with all RSL elements namespace-qualified using the
+rsl:
+prefix when embedded directly in a non-RSL XML document.
+Include exactly one
+<rsl:content>
+element.
+Specify a non-empty, stable canonical URL in the
+url
+attribute of the
+<rsl:content>
+element.
+Conform to all structural and processing requirements of this specification.
+Be stored in a metadata facility appropriate to the container format (e.g., EPUB metadata records, XMP for image/PDF, ID3/atoms for audio/video, PNG
+iTXt
+, or equivalent).
+EPUB Example
+This example shows an embedded RSL license in an EPUB document that applies licensing terms for AI training to the EPUB document. The
+<link>
+element in the EPUB package metadata references an RSL document stored within the EPUB file.
+The
+url
+attribute of the
+<content>
+element specifies
+https://press.example.com/example-book.epub
+as the canonical RSL asset identifier for the document, allowing the license to remain associated with the same asset regardless of the location from which the EPUB file is retrieved and preserving provenance for the associated content.
 4.9 Precedence and Specificity
 ​
 When multiple licenses are discoverable for the same asset (for example, both a site-wide license in
 robots.txt
 and a page-specific embedded license):
-For
-robots.txt
-associations, a group-scoped
-License
-directive for the selected
-User-agent
-group takes precedence over a global
-License
-directive.
-The most specific license (e.g., page-level) takes precedence over broader site-level licenses.
-If two licenses define conflicting terms, clients MUST honor the most restrictive combination of rights.
+The most specific license (e.g., page-level) replaces broader site-level licenses.
+Multiple references to the same RSL document for the same asset scope MUST be treated as a single association.
 Publishers SHOULD ensure consistency across discovery channels to avoid ambiguity.
 4.10 Enforcement and Compliance
 ​
@@ -2776,8 +2721,8 @@
 HTTP
 /
 1.1
-401
-Unauthorized
+402
+Payment Required
 Content-Type
 :
 application/rsl+xml
@@ -2907,7 +2852,7 @@
 Client
 Automated agent/crawler requesting access to digital assets under a license.
 OAuth Client
-(confidential or public)
+(confidential)
 License Server
 Implements the Open License Protocol (OLP) to issue license tokens and enforces payment requirements on behalf of Publishers.
 Authorization Server (AS)
@@ -2939,18 +2884,21 @@
 If the content is encrypted, the Client uses the
 /key
 endpoint of the License Server to obtain a decryption key governed by the license.
-This model preserves the decentralized nature of the web while ensuring that every automated interaction with licensed content is traceable, auditable, and compliant with the publisher’s terms. License servers MAY support additional operational features, such as registration, billing, or reporting, but these are outside the normative scope of this specification.
+This model preserves the decentralized nature of the web while ensuring that every automated interaction by a conformant Client with licensed content is traceable, auditable, and compliant with the publisher’s terms. License servers MAY support additional operational features, such as registration, billing, or reporting, but these are outside the normative scope of this specification.
 All OLP communications MUST occur over HTTPS, and clients MUST authenticate according to OAuth 2.0 client authentication procedures before any license-related requests.
 5.2 Endpoints Summary
 ​
 An RSL License Server implementing the OLP API MUST expose a set of standardized HTTPS endpoints that together provide the core licensing functionality described in this section, using the
 server
-attribute value as the base URL.
+attribute value as the base URL. Clients MUST append each endpoint path to the
+server
+URL, omitting any trailing slash from the base URL.
 Each endpoint follows REST-style semantics and uses conventional HTTP methods and status codes. Unless otherwise noted, all requests and responses MUST use UTF-8 encoding and the
 application/json
 or
 application/x-www-form-urlencoded
 media type, as appropriate to the operation.
+Form-encoded request bodies in the following examples include extra line breaks for display purposes only.
 Endpoint
 Method
 Description
@@ -2985,13 +2933,13 @@
 client_id:client_secret
 . The
 client_id
-value MUST first be form-URL-encoded as specified in [
+and
+client_secret
+values MUST each be form-URL-encoded as specified in [
 RFC 6749
 ] before concatenation with
 ":"
-and the
-client_secret
-.
+as the separator.
 Example Request
 http
 POST
@@ -3016,11 +2964,26 @@
 ​
 If the
 Authorization
-header is missing, malformed, or invalid, the License Server MUST respond with HTTP 401 and an
+header is missing, malformed, or invalid, the License Server MUST respond with HTTP 401, a
+WWW-Authenticate
+header using the
+Basic
+scheme, and an
 invalid_client
 JSON error object.
 Example Response
-json
+http
+HTTP
+/
+1.1
+401
+Unauthorized
+WWW-Authenticate
+:
+Basic realm="OLP"
+Content-Type
+:
+application/json
 {
 "error"
 :
@@ -3034,6 +2997,10 @@
 2
 3
 4
+5
+6
+7
+8
 5.4 License Acquisition (
 /token
 )
@@ -3065,9 +3032,9 @@
 license
 string
 YES
-A complete
+A URL-encoded
 <license>
-XML element describing the requested terms. The XML MUST be well-formed, conform to the RSL namespace, and be URL-encoded. Other licensing formats MAY be provided when specified by the accompanying
+XML fragment describing the requested terms. Other licensing formats MAY be provided when specified by the accompanying
 license_type
 parameter.
 license_type
@@ -3079,9 +3046,7 @@
 resource
 string
 YES
-The value of the
-url
-attribute of the parent
+The absolute URL of the parent
 <content>
 element for the
 <license>
@@ -3157,9 +3122,13 @@
 Content-Type
 :
 application/x-www-form-urlencoded
-grant_type=client_credentials&
-license=%3Clicense%3E%3Cpermits%20type%3D%22usage%22%3Esearch%3C%2Fpermits%3E%3C%2Flicense%3E&
-resource=https%3A%2F%2Fexample.com%2F
+grant_type=client_credentials
+&
+license=
+%3Clicense%3E%3Cpermits%20type%3D%22usage%22%3Esearch%3C%2Fpermits%3E%3C%2Flicense%3E
+&
+resource=
+https%3A%2F%2Fexample.com%2F
 1
 2
 3
@@ -3178,7 +3147,11 @@
 Description
 access_token
 string
-A token representing the acquired RSL license.
+A token representing the acquired RSL license that MUST conform to the
+b64token
+syntax defined in
+RFC 6750, Section 2.1
+.
 token_type
 string
 Always
@@ -3188,13 +3161,13 @@
 integer
 Lifetime of the token in seconds. A value of
 0
-indicates a non-expiring license.
+indicates a non-expiring token.
 Example Response
 json
 {
 "access_token"
 :
-"rsl_cnNsLWNsaWVudC0xMjM6czNjcjN0S0VZ"
+"rsl_7xK9mP2vQ8"
 ,
 "token_type"
 :
@@ -3240,7 +3213,9 @@
 grant_type
 value is not recognized or supported.
 server_error
-The server encountered an unexpected condition that prevented completion of the request.
+The server encountered an unexpected condition that prevented completion of the request (HTTP
+5xx
+).
 Example Error Response
 json
 {
@@ -3265,7 +3240,9 @@
 endpoint enables a client or resource server to verify the status and scope of a License Token previously issued by a License Server. This operation confirms whether the token is valid, active, and grants access to a specific digital asset. The endpoint conforms to the OAuth 2.0 Token Introspection specification [
 RFC 7662
 ] with RSL-specific extensions.
-A License Server implementing this endpoint acts as the authoritative source of truth for the validity and scope of issued tokens. Resource servers and clients MUST rely on the introspection response when determining whether access to an asset is permitted.
+A License Server implementing this endpoint acts as the authoritative source of truth for the validity and scope of issued tokens. Resource Servers MAY validate License Tokens locally or through introspection. Resource Servers and Clients MAY cache introspection responses in accordance with [
+RFC 7662
+].
 5.5.1 Endpoint
 ​
 5.5.2 Request Parameters
@@ -3305,7 +3282,7 @@
 Content-Type
 :
 application/x-www-form-urlencoded
-token=rsl_cnNsLWNsaWVudC0xMjM6czNjcjN0S0VZ\
+token=rsl_7xK9mP2vQ8
 &
 resource=
 https%3A%2F%2Fexample.com%2Farticle%2Fabc
@@ -3318,7 +3295,9 @@
 7
 5.5.3 Successful Response
 ​
-If the token is recognized and valid, the License Server MUST return a JSON object containing token metadata and authorization status.
+If the token is recognized and valid, the License Server MUST return a JSON object containing token metadata and authorization status. If the token is expired, revoked, or unrecognized, the License Server MUST return a JSON object containing only
+"active": false
+.
 Field
 Type
 Description
@@ -3332,12 +3311,12 @@
 .
 license
 string
-The RSL
+The
 <license>
-XML element represented by the token.
+XML fragment represented by the token.
 resource
 string
-The URL of the digital asset covered by the license.
+The URL of the digital asset for which access is being checked.
 permitted
 boolean
 Indicates whether the license permits access to the specified resource.
@@ -3383,7 +3362,7 @@
 5
 6
 7
-Example Response: Denied License
+Example Response: Denied License for a Different Resource
 json
 {
 "active"
@@ -3436,19 +3415,23 @@
 ​
 If the request is malformed or unauthorized, the License Server MUST return an appropriate HTTP status code (
 400
-or
+,
 401
+, or
+403
 ) and a JSON error object.
 Error Code
 Description
 invalid_request
 The request is missing a required parameter or contains invalid syntax.
-invalid_token
-The token is expired, revoked, or unrecognized.
+invalid_client
+Client authentication failed (e.g., bad credentials or unrecognized client).
 unauthorized_client
-Client authentication failed or is not permitted to use this endpoint.
+The authenticated client is not permitted to use this endpoint.
 server_error
-The server encountered an unexpected condition.
+The server encountered an unexpected condition (HTTP
+5xx
+).
 Example Response
 json
 {
@@ -3495,7 +3478,9 @@
 resource
 string
 YES
-The absolute URL of the encrypted asset file for which the key is being requested.
+The canonical RSL asset identifier for the encrypted asset, expressed as an absolute URL. Clients MUST resolve relative paths against the asset’s origin as specified in
+Section 3.3.1
+.
 The client MUST submit the request body as a JSON object with the media type
 application/json
 .
@@ -3525,7 +3510,7 @@
 {
 "token"
 :
-"rsl_cnNsLWNsaWVudC0xMjM6czNjcjN0S0VZ"
+"rsl_4nR8wT6jL3"
 ,
 "resource"
 :
@@ -3542,7 +3527,11 @@
 9
 5.6.3 Successful Response
 ​
-If the request is valid, authorized, and the license permits key access, the License Server MUST respond with a JSON object containing a JSON Web Key (JWK) and initialization vector (IV). The key.k and iv values MUST use base64url encoding without padding characters.
+If the request is valid, authorized, and the license permits key access, the License Server MUST respond with a JSON object containing a JSON Web Key (JWK) and, if required by the encryption algorithm, an initialization vector (IV). The
+key.k
+and
+iv
+values MUST use base64url encoding without padding characters.
 Field
 Type
 Description
@@ -3562,7 +3551,9 @@
 kty
 ) MUST be
 "oct"
-.
+[
+RFC 7518, Section 6.4
+].
 Example Response
 json
 {
@@ -3615,45 +3606,13 @@
 11
 12
 Clients receiving a valid key MAY use it to decrypt or encrypt the specified asset according to the terms of the governing RSL license.
-5.6.4 Example Usage
-​
-A client might use the following
-OpenSSL
-command to decrypt an AES-256-GCM encrypted EMS file using the returned
-key
-and
-iv
-values:
-sh
-openssl
-enc
--d
--aes-256-gcm
-\
--in
-episode-1.mp4.enc
--out
-episode-1.mp4
-\
--K
-1a7d9af3c8e2b8f7e1a6c0b3d5e8f2a1c6b9d4e7f8a3b2c1d0e9f6
-\
--iv
-f1e2d3c4b5a6987867564534
-1
-2
-3
-4
-This example is informative and provided only for interoperability reference.
-5.6.5 Error Responses
-​
-If the license token is invalid, expired, or does not permit access to the requested resource, the License Server MUST return an appropriate HTTP status code (
+5.6.4 Error Responses
+​
+The License Server MUST return a JSON error object with HTTP
 400
-,
-401
-, or
+for an invalid or expired License Token or HTTP
 403
-) and a JSON error object.
+for a valid License Token that does not permit access to the requested resource.
 Error Code
 Description
 invalid_token
@@ -3666,10 +3625,14 @@
 or
 resource
 parameter.
+invalid_client
+Client authentication failed (e.g., bad credentials or unrecognized client).
 unauthorized_client
-Client authentication failed.
+The authenticated client is not permitted to use this endpoint.
 server_error
-The server encountered an unexpected condition.
+The server encountered an unexpected condition (HTTP
+5xx
+).
 Example Error
 json
 {
@@ -3715,7 +3678,7 @@
 application layer
 and focuses exclusively on verifying license compliance. To fully protect digital assets from unauthorized access, CAP SHOULD be paired with a bot management or [
 Web Bot Auth
-] service that identifies crawlers at the network or transport layer. Together, these mechanisms provide layered defense against unauthorized crawlers or agents: identity validation through network-level services, and rights enforcement through CAP.
+] service that authenticates crawlers or agents. Together, these mechanisms provide layered defense against unauthorized access through identity validation and license enforcement.
 6.1 Protocol Architecture
 ​
 CAP defines the interaction between three entities:
@@ -3731,9 +3694,9 @@
 The client discovers the RSL license governing a digital asset using one of the discovery mechanisms defined in
 Section 4
 .
-Unless the client has already licensed the asset, it obtains a License Token with
-token_type = "License"
-from the associated License Server via the OLP
+Unless the Client already holds a valid License Token for the asset, it
+obtains
+one from the associated License Server via the OLP
 /token
 endpoint.
 The client requests the content from the Resource Server, including the License Token value in the HTTP
@@ -3742,13 +3705,9 @@
 The Resource Server validates the token, either locally or by calling the License Server’s
 /introspect
 endpoint, and verifies that the license terms permit access to the requested resource.
-If the token is valid and the license authorizes the request, the Resource Server serves the content. Otherwise, it returns a
-401 Unauthorized
-or
-402 Payment Required
-response with a
-Link
-header referencing the governing RSL license.
+If the token is valid and the license authorizes the request, the Resource Server serves the content. Otherwise, it returns an error response as specified in
+Section 6.3
+.
 This architecture enables interoperable, verifiable enforcement of RSL license terms across automated web clients while remaining fully compatible with existing HTTP infrastructure and preserving the decentralized, permission-based design of the web.
 6.2 The
 License
@@ -3794,7 +3753,7 @@
 data.example.com
 Authorization
 :
-License rsl_cnNsLWNsaWVudC0xMjM6czNjcjN0S0VZ
+License rsl_9bF3kH7sD5
 1
 2
 3
@@ -3821,7 +3780,7 @@
 Returned when a license has not been acquired or payment terms are unmet.
 403 Forbidden
 The provided license does not grant permission for the requested operation.
-Returned when the requested use is explicitly prohibited under the license.
+Returned when the license does not authorize the requested use.
 503 Service Unavailable
 Temporary validation or introspection failure.
 Returned when the License Server is unreachable or validation cannot be completed.
@@ -3885,7 +3844,7 @@
 Unauthorized
 WWW-Authenticate
 :
-License error="invalid_token", error_description="License token missing, expired, revoked, or malformed"
+License error="invalid_token", error_description="License token expired, revoked, or malformed"
 Link
 :
 <https://example.com/license.xml>; rel="license"; type="application/rsl+xml"
@@ -3901,7 +3860,7 @@
 Payment Required
 WWW-Authenticate
 :
-License error="invalid_token", error_description="License token missing, expired, revoked, or malformed"
+License
 Content-Type
 :
 application/rsl+xml
@@ -3981,7 +3940,9 @@
 encrypted="true"
 attribute on the
 <content>
-element. When this attribute is present, clients MUST obtain both (a) a valid RSL license from the designated License Server, and (b) an associated decryption key retrieved through the OLP
+element. When
+encrypted="true"
+, Clients MUST obtain both (a) a valid RSL license from the designated License Server, and (b) an associated decryption key retrieved through the OLP
 /key
 endpoint (
 Section 5.6
@@ -3995,7 +3956,7 @@
 It integrates with OLP for key retrieval and license validation.
 It interoperates with CAP for token-based crawler authorization and access enforcement.
 It provides a standardized method for encrypting any media type referenced by RSL, including HTML, JSON, XML, audio, video, and dataset files.
-EMS enables a unified framework for protecting licensable assets on the open web, combining discoverability, machine-readable licensing, and encryption-based access control. By binding encryption and access control to the same licensing framework, EMS ensures that digital assets remain protected, traceable, and licensable throughout their full lifecycle: from creation and encryption to discovery, licensing, and lawful access.
+EMS enables a unified framework for protecting licensable assets on the open web, combining discoverability, machine-readable licensing, and encryption-based access control. By binding encryption and access control to the same licensing framework, EMS helps ensure that digital assets remain protected, traceable, and licensable throughout their full lifecycle: from creation and encryption to discovery, licensing, and lawful access.
 7.1 Encrypted Asset Identification
 ​
 An RSL license identifies encrypted assets through the use of the
@@ -4026,7 +3987,7 @@
 content
 url
 =
-"https://example.com/books/book1.epub.enc"
+"/books/book1.epub.enc"
 encrypted
 =
 "true"
@@ -4123,24 +4084,6 @@
 and
 server="..."
 identifying the key authority.
-Example Encryption Command (informative)
-bash
-openssl
-enc
--aes-256-gcm
--in
-episode-1.mp4
--out
-episode-1.mp4.enc
-\
--K
-1a7d9af3c8e2b8f7e1a6c0b3d5e8f2a1c6b9d4e7f8a3b2c1d0e9f6
-\
--iv
-f1e2d3c4b5a6987867564534
-1
-2
-3
 The resulting
 .enc
 file may be distributed through a CDN or content-delivery service. Only clients presenting a valid License Token can subsequently obtain the decryption key.
@@ -4157,28 +4100,9 @@
 /key
 endpoint with the token and the asset URL.
 Decrypt the asset locally using the returned JWK and (if provided) initialization vector (iv).
-Example Decryption Command (informative)
-bash
-openssl
-enc
--d
--aes-256-gcm
--in
-episode-1.mp4.enc
--out
-episode-1.mp4
-\
--K
-1a7d9af3c8e2b8f7e1a6c0b3d5e8f2a1c6b9d4e7f8a3b2c1d0e9f6
-\
--iv
-f1e2d3c4b5a6987867564534
-1
-2
-3
 8. Security Considerations
 ​
-RSL license documents can influence automated access-control and payment decisions. Implementations MUST retrieve RSL files and related license metadata only over HTTPS to ensure authenticity and confidentiality. Clients SHOULD validate integrity where digital signatures or authenticated transport mechanisms are available.
+RSL license documents can influence automated access-control and payment decisions. Implementations MUST retrieve RSL files and related license metadata only over HTTPS to ensure authenticity and confidentiality. Clients SHOULD validate integrity where digital signatures or authenticated transport mechanisms are available. Implementations MUST disable DTD processing and external entity resolution when parsing RSL documents.
 License servers and resource servers MUST authenticate clients before issuing or honoring license tokens. Endpoints that provide
 /token
 ,
@@ -4197,9 +4121,9 @@
 This section registers new protocol elements and proposes normative updates to existing RFCs required for the implementation of the Really Simple Licensing (RSL) standard. Unless otherwise specified, all IANA actions defined in this section are
 permanent
 .
-IANA is requested to register the following media type in the
+IANA is requested to register the following media type under the
 application
-tree defined by [
+top-level type defined by [
 RFC 6838
 ]:
 Type & Subtype name
@@ -4270,6 +4194,12 @@
 ”,
 RFC 3986
 , January 2005.
+[RFC 5234]
+D. Crocker and P. Overell, “
+Augmented BNF for Syntax Specifications: ABNF
+”,
+RFC 5234
+, January 2008.
 [RFC 6749]
 D. Hardt, “
 The OAuth 2.0 Authorization Framework
@@ -4277,16 +4207,28 @@
 RFC 6749
 , October 2012.
 [RFC 6750]
-M. B. Jones, D. Hardt, and D. Recordon, “
+M. Jones and D. Hardt, “
 The OAuth 2.0 Authorization Framework: Bearer Token Usage
 ”,
 RFC 6750
 , October 2012.
+[RFC 6838]
+N. Freed, J. Klensin, and T. Hansen, “
+Media Type Specifications and Registration Procedures
+”,
+RFC 6838
+, January 2013.
 [RFC 7517]
 M. Jones, “
 JSON Web Key (JWK)
 ”,
 RFC 7517
+, May 2015.
+[RFC 7518]
+M. Jones, “
+JSON Web Algorithms (JWA)
+”,
+RFC 7518
 , May 2015.
 [RFC 7617]
 J. Reschke,
@@ -4300,6 +4242,18 @@
 ”,
 RFC 7662
 , October 2015.
+[RFC 8174]
+B. Leiba, “
+Ambiguity of Uppercase vs Lowercase in RFC 2119 Key Words
+”, BCP 14,
+RFC 8174
+, May 2017.
+[RFC 8288]
+M. Nottingham, “
+Web Linking
+”,
+RFC 8288
+, October 2017.
 [RFC 9110]
 R. Fielding, M. Nottingham, J. Reschke “
 HTTP Semantics
@@ -4307,17 +4261,23 @@
 RFC 9110
 , June 2022.
 [RFC 9309]
-M. D. Brown and E. B. Klein, “
+M. Koster, G. Illyes, H. Zeller, and L. Sassman, “
 Robots Exclusion Protocol
 ”,
 RFC 9309
-, August 2022.
+, September 2022.
 [ISO 3166-1]
 ISO,
 "
 Codes for the representation of names of countries and their subdivisions — Part 1: Country code
 "
 , ISO 3166-1:2020, 2020.
+[ISO 4217]
+ISO,
+"
+Codes for the representation of currencies
+"
+, ISO 4217:2015, 2015.
 [Content Signals]
 Cloudflare,
 "
@@ -4325,7 +4285,29 @@
 "
 , September 2025.
 [RELAX NG]
-M. Murata, et al., “RELAX NG Specification”, OASIS, December 2001.
+J. Clark and M. Murata, Eds.,
+“
+RELAX NG Specification
+”
+, OASIS, December 2001.
+[RELAX NG Compact Syntax]
+J. Clark, Ed.,
+“
+RELAX NG Compact Syntax
+”
+, OASIS Committee Specification, 21 November 2002.
+[XML 1.0]
+W3C,
+“
+Extensible Markup Language (XML) 1.0 (Fifth Edition)
+”
+, W3C Recommendation, 26 November 2008.
+[Namespaces in XML]
+T. Bray, D. Hollander, A. Layman, R. Tobin, and H. S. Thompson, Eds.,
+“
+Namespaces in XML 1.0 (Third Edition)
+”
+, W3C Recommendation, 8 December 2009.
 12.2 Informative References
 ​
 [RSS]
@@ -4344,26 +4326,26 @@
 P. Keller and M. Thomson, "
 A Vocabulary For Expressing AI Usage Preferences
 ",
-IETF Draft
+draft-ietf-aipref-vocab-04
 , October 2025.
 [x402]
 x402 Foundation,
 "
-x402 payments protocol
+x402
 "
-, October 2025.
+.
 [Web Bot Auth]
-T. Meunier, "
-HTTP Message Signatures for automated traffic Architecture
+T. Meunier and S. Major, "
+HTTP Message Signatures for automated traffic
 ",
-IETF Draft
-, October 2025.
+draft-ietf-webbotauth-httpsig-protocol-01
+, October 2026.
 [Dublin Core]
-DCMI,
+Dublin Core Metadata Initiative,
 "
-Dublin Core Metadata Initiative
+Dublin Core™
 "
-, January 2020.
+, January 2022.
 [Schema.org]
 Schema.org,
 "
@@ -4373,9 +4355,9 @@
 [Creative Commons]
 Creative Commons,
 "
-CC Licenses
+Sharing Openly, Sharing Globally
 "
-, 2019.
+, April 2026.
 [RightsML]
 IPTC,
 "
@@ -4390,46 +4372,43 @@
 , February 2018.
 Appendix A. RSL Relax NG Compact Schema
 ​
-This Relax NG schema defines the XML structure of RSL documents and explicitly excludes elements in the RSL namespace that are not defined in this revision of the specification.
-All elements and attributes are in the
-https://rslstandard.org/rsl
-namespace unless otherwise noted.
+This Relax NG schema [
+RELAX NG Compact Syntax
+] defines the XML structure of RSL documents and explicitly excludes elements in the RSL namespace that are not defined in this revision of the specification. Extension points are explicitly limited to prevent errors in licensing declarations from being interpreted as extensions.
 text
 # RELAX NG Compact Syntax Grammar for RSL Version 1.0 (STRICT)
 default namespace = "https://rslstandard.org/rsl"
 namespace rsl = "https://rslstandard.org/rsl"
 namespace xsd = "http://www.w3.org/2001/XMLSchema-datatypes"
+namespace local = ""
 # Namespace extensions
 foreignAttribute =
+attribute * - (rsl:* | local:*) { text }
+foreignElementAttribute =
 attribute * - rsl:* { text }
 foreignElement =
-element * - rsl:* {
-(attribute * { text } | text | foreignElementContent)*
+element * - (rsl:* | local:*) {
+(foreignElementAttribute | text | foreignElementContent)*
 }
+# Descendants of a foreign element are opaque to RSL Core.
 foreignElementContent =
 element * {
 (attribute * { text } | text | foreignElementContent)*
 }
-qnameToken = xsd:token {
-pattern = "[A-Za-z_][A-Za-z0-9_.-]*:[A-Za-z_][A-Za-z0-9_.-]*"
-}
 # Primitives
 boolLower = "true" | "false"
 iso4217 = xsd:string { pattern = "[A-Z]{3}" }
-geoToken = xsd:token { pattern = "([A-Z]{2}|EU)" }
-absoluteURI = xsd:anyURI { pattern = "[A-Za-z][A-Za-z0-9+.-]*:.*" }
+geoToken = xsd:token { pattern = "[A-Z]{2}" }
+absoluteURI = xsd:anyURI { pattern = "[A-Za-z][A-Za-z0-9+.\-]*:.*" }
 httpsURI = xsd:anyURI { pattern = "https://.+" }
 # Vocabularies
-rslUsageToken = "all" | "ai-all" | "ai-train" |
+usageToken = "all" | "ai-all" | "ai-train" |
 "ai-input" | "ai-index" | "search"
-usageToken = rslUsageToken | qnameToken
-rslUserToken = "commercial" | "non-commercial" |
+userToken = "commercial" | "non-commercial" |
 "education" | "government" | "personal"
-userToken = rslUserToken | qnameToken
-rslPaymentToken = "purchase" | "subscription" | "training" |
+paymentToken = "purchase" | "subscription" | "training" |
 "crawl" | "use" | "contribution" |
 "attribution" | "free"
-paymentToken = rslPaymentToken | qnameToken
 reportingToken = "telemetry" | "provenance" | "audit"
 warrantyToken = "ownership" | "authority" | "no-infringement" |
 "privacy-consent" | "no-malware"
@@ -4466,23 +4445,37 @@
 # License Element
 license =
 element license {
-( permitsUsage? & permitsUser? & permitsGeo? &
-prohibitsUsage? & prohibitsUser? & prohibitsGeo? &
+( permitsTypes? & prohibitsTypes? &
 payment? &
 reporting* &
-legalWarranty? & legalDisclaimer? &
-legalAttestation? & legalContact? & legalProof? &
+legalTypes? &
 foreignElement*
 )
 }
+# RELAX NG interleave operands must have disjoint element names.
+# Choose one type at a time, leaving only unused types in any order.
 # Permits Types
 permitsUsage = element permits { attribute type { "usage" }, usageList }
 permitsUser = element permits { attribute type { "user" }, userList }
 permitsGeo = element permits { attribute type { "geo" }, geoList }
+permitsUsageUser = (permitsUsage, permitsUser?) | (permitsUser, permitsUsage?)
+permitsUsageGeo = (permitsUsage, permitsGeo?) | (permitsGeo, permitsUsage?)
+permitsUserGeo = (permitsUser, permitsGeo?) | (permitsGeo, permitsUser?)
+permitsTypes =
+(permitsUsage, permitsUserGeo?)
+| (permitsUser, permitsUsageGeo?)
+| (permitsGeo, permitsUsageUser?)
 # Prohibits Types
 prohibitsUsage = element prohibits { attribute type { "usage" }, usageList }
 prohibitsUser = element prohibits { attribute type { "user" }, userList }
 prohibitsGeo = element prohibits { attribute type { "geo" }, geoList }
+prohibitsUsageUser = (prohibitsUsage, prohibitsUser?) | (prohibitsUser, prohibitsUsage?)
+prohibitsUsageGeo = (prohibitsUsage, prohibitsGeo?) | (prohibitsGeo, prohibitsUsage?)
+prohibitsUserGeo = (prohibitsUser, prohibitsGeo?) | (prohibitsGeo, prohibitsUser?)
+prohibitsTypes =
+(prohibitsUsage, prohibitsUserGeo?)
+| (prohibitsUser, prohibitsUsageGeo?)
+| (prohibitsGeo, prohibitsUsageUser?)
 # Payment Element
 payment =
 element payment {
@@ -4500,7 +4493,7 @@
 # Standard Element
 standard = element standard { absoluteURI }
 # Custom Element
-custom = element custom { xsd:anyURI }
+custom = element custom { absoluteURI }
 # Amount Element
 amount =
 element amount {
@@ -4521,9 +4514,61 @@
 legalAttestation =
 element legal { attribute type { "attestation" }, boolLower }
 legalContact =
-element legal { attribute type { "contact" }, xsd:anyURI | xsd:string }
+element legal { attribute type { "contact" }, (xsd:anyURI | xsd:string) }
 legalProof =
 element legal { attribute type { "proof" }, list { absoluteURI+ } }
+# Suffixes list remaining types: W warranty, D disclaimer, A attestation, C contact, P proof.
+legalWD = (legalWarranty, legalDisclaimer?) | (legalDisclaimer, legalWarranty?)
+legalWA = (legalWarranty, legalAttestation?) | (legalAttestation, legalWarranty?)
+legalWC = (legalWarranty, legalContact?) | (legalContact, legalWarranty?)
+legalWP = (legalWarranty, legalProof?) | (legalProof, legalWarranty?)
+legalDA = (legalDisclaimer, legalAttestation?) | (legalAttestation, legalDisclaimer?)
+legalDC = (legalDisclaimer, legalContact?) | (legalContact, legalDisclaimer?)
+legalDP = (legalDisclaimer, legalProof?) | (legalProof, legalDisclaimer?)
+legalAC = (legalAttestation, legalContact?) | (legalContact, legalAttestation?)
+legalAP = (legalAttestation, legalProof?) | (legalProof, legalAttestation?)
+legalCP = (legalContact, legalProof?) | (legalProof, legalContact?)
+legalWDA = (legalWarranty, legalDA?) | (legalDisclaimer, legalWA?) | (legalAttestation, legalWD?)
+legalWDC = (legalWarranty, legalDC?) | (legalDisclaimer, legalWC?) | (legalContact, legalWD?)
+legalWDP = (legalWarranty, legalDP?) | (legalDisclaimer, legalWP?) | (legalProof, legalWD?)
+legalWAC = (legalWarranty, legalAC?) | (legalAttestation, legalWC?) | (legalContact, legalWA?)
+legalWAP = (legalWarranty, legalAP?) | (legalAttestation, legalWP?) | (legalProof, legalWA?)
+legalWCP = (legalWarranty, legalCP?) | (legalContact, legalWP?) | (legalProof, legalWC?)
+legalDAC = (legalDisclaimer, legalAC?) | (legalAttestation, legalDC?) | (legalContact, legalDA?)
+legalDAP = (legalDisclaimer, legalAP?) | (legalAttestation, legalDP?) | (legalProof, legalDA?)
+legalDCP = (legalDisclaimer, legalCP?) | (legalContact, legalDP?) | (legalProof, legalDC?)
+legalACP = (legalAttestation, legalCP?) | (legalContact, legalAP?) | (legalProof, legalAC?)
+legalWDAC =
+(legalWarranty, legalDAC?)
+| (legalDisclaimer, legalWAC?)
+| (legalAttestation, legalWDC?)
+| (legalContact, legalWDA?)
+legalWDAP =
+(legalWarranty, legalDAP?)
+| (legalDisclaimer, legalWAP?)
+| (legalAttestation, legalWDP?)
+| (legalProof, legalWDA?)
+legalWDCP =
+(legalWarranty, legalDCP?)
+| (legalDisclaimer, legalWCP?)
+| (legalContact, legalWDP?)
+| (legalProof, legalWDC?)
+legalWACP =
+(legalWarranty, legalACP?)
+| (legalAttestation, legalWCP?)
+| (legalContact, legalWAP?)
+| (legalProof, legalWAC?)
+legalDACP =
+(legalDisclaimer, legalACP?)
+| (legalAttestation, legalDCP?)
+| (legalContact, legalDAP?)
+| (legalProof, legalDAC?)
+legalTypes =
+(legalWarranty, legalDACP?)
+| (legalDisclaimer, legalWACP?)
+| (legalAttestation, legalWDCP?)
+| (legalContact, legalWDAP?)
+| (legalProof, legalWDAC?)
 # Alternate Element
 alternate =
 element alternate {
@@ -4533,8 +4578,8 @@
 # Schema Element
 schema =
 element schema {
-attribute type { "application/ld+json" }?,
-( xsd:anyURI | text )
+xsd:anyURI |
+(attribute type { "application/ld+json" }, text)
 }
 # Copyright Element
 copyright =
@@ -4730,6 +4775,79 @@
 182
 183
 184
+185
+186
+187
+188
+189
+190
+191
+192
+193
+194
+195
+196
+197
+198
+199
+200
+201
+202
+203
+204
+205
+206
+207
+208
+209
+210
+211
+212
+213
+214
+215
+216
+217
+218
+219
+220
+221
+222
+223
+224
+225
+226
+227
+228
+229
+230
+231
+232
+233
+234
+235
+236
+237
+238
+239
+240
+241
+242
+243
+244
+245
+246
+247
+248
+249
+250
+251
+252
+253
+254
+255
+256
+257
 Copyright © 2025 RSL Collective. Licensed under
 CC BY-ND 4.0
 .
```

</details>
