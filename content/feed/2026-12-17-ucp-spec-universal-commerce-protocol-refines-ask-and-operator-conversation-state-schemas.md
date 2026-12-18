---
schema_version: 1
slug: ucp-spec-universal-commerce-protocol-refines-ask-and-operator-conversation-state-schemas
title: "Universal Commerce Protocol Refines Ask and Operator Conversation State Schemas"
source: ucp-spec
source_tier: primary
status: verified
primary_track: standards-protocols
tracks:
  - standards-protocols
  - platform-ecosystem
actors:
  - "Universal Commerce Protocol"
subject: agent
event_date: 2026-12-17T17:17:30+00:00
published_at: 2026-12-17T17:17:30+00:00
detected_at: 2026-12-18T14:43:18.491980+00:00
source_urls:
  - "https://github.com/Universal-Commerce-Protocol/ucp/pull/1247"
change_kind: material
importance: 0.60
confidence: high
evidence_ids:
  - "ucp-spec--e753b89bd7efa53f"
trend_signals:
  - agentic commerce protocol standardization
  - MCP commercial interface alignment
development_slug: universal-commerce-protocol-refines-ask-and-operator-conversation-state-schemas
protocols:
  - "mcp"
backfilled: false
---

## Summary

Pull request #1247 to the Universal Commerce Protocol updates dev.ucp.common.ask and operator specifications to improve conversation state handling, deduplication, and context propagation. The update hoists timezone to shared Context, adds an optional query_id for entry-based message deduplication, and enforces unrecoverable not_found error responses on unresolved read-only history queries. The specification also standardizes cursor recovery and human-operator escalation notice lifecycles across REST and Model Context Protocol bindings.

## Key facts

- PR #1247 hoists timezone into the shared Context schema (source/schemas/common/types/context.json) and requires Businesses to ignore unrecognized values without error.
- Adds an optional query_id field to ask_response (governed by dependentRequired on id) allowing Platforms to deduplicate queries and answers uniformly by entry id.
- Mandates that read-only history fetches targeting unknown or expired IDs return an ErrorResponse with ucp.status 'error', code 'not_found', and severity 'unrecoverable' instead of creating a new conversation.
- Registers standard Ask and Operator info codes in info_code.json, including operation_not_performed, history_unavailable, invalid_cursor, escalation_accepted, and escalation_unavailable.
- Aligns Model Context Protocol meta['idempotency-key'] behavior with REST by specifying a 24-hour retention window, duplicate replay handling, and JSON-RPC code -32000 on mismatched payloads.
- Scopes the escalation_accepted info code strictly to the accepting submission response and defines escalation_unavailable entry anchoring rules when asynchronous handoff fails.

## Insight

Conversational commerce protocols require strict boundaries between read-only synchronization and stateful turn generation; by decoupling history reads from auto-minting new conversations and providing entry-level query IDs, UCP prevents phantom conversation creation and race conditions during live agent catch-up polling.

## Implication

Autonomous agent frameworks and commerce platforms implementing UCP Ask must adapt client error handling to recognize explicit not_found errors on expired conversation IDs and implement structured cursor recovery rather than assuming implicit session creation.

## Why it matters

As automated purchasing assistants conduct sustained negotiations and inquiry threads with merchant systems, robust conversation deduplication and standardized human-escalation lifecycles are essential to avoid dropped context and broken customer handoffs.

## Evidence

- [Primary source](https://github.com/Universal-Commerce-Protocol/ucp/pull/1247)
- Evidence ID: `ucp-spec--e753b89bd7efa53f`
