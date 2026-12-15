---
schema_version: 1
slug: simon-willison-simon-willison-details-yaml-driven-web-automation-in-shot-scraper-video-for-agen
title: "Simon Willison Details YAML-Driven Web Automation in shot-scraper video for Agents"
source: simon-willison
source_tier: commentary
status: signal
primary_track: platform-ecosystem
tracks:
  - platform-ecosystem
actors:
  - "Simon Willison"
  - "Datasette"
subject: agent
event_date: 2026-12-13T23:45:15+00:00
published_at: 2026-12-13T23:45:15+00:00
detected_at: 2026-12-15T04:32:54.805689+00:00
source_urls:
  - "https://simonwillison.net/2026/Dec/13/shot-scraper-video/"
change_kind: material
importance: 0.35
confidence: high
evidence_ids:
  - "simon-willison--c34b457773eca0b5"
trend_signals:
  - agentic web browsing
  - CLI tooling for AI agents
backfilled: false
---

## Summary

Simon Willison highlighted the shot-scraper video command added to his open-source CLI tool for browser interaction and automated screen recording. The command accepts a YAML format defining a sequence of actions to execute against a website while capturing video. The interface is specifically designed for software agents to generate programmatically after inspecting help documentation.

## Key facts

- Simon Willison added the shot-scraper video command to his shot-scraper CLI tool for capturing screenshots and interacting with web pages from the terminal.
- The shot-scraper video tool uses a YAML format to specify sequences of actions to execute against a target website while recording video.
- The action format is structured to allow software agents to write scripts after reading the command's --help output to learn syntax.

## Insight

Rather than relying on proprietary browser-use frameworks, tooling developers are creating lightweight, machine-readable task formats (such as YAML) structured so autonomous agents can self-discover syntax via CLI help outputs and script web interactions directly.

## Implication

Websites will increasingly encounter synthetic agent traffic operating headless browsers guided by lightweight CLI tools rather than traditional programmatic scraping libraries or direct HTTP requests.

## Why it matters

Understanding how autonomous agents script browser interactions exposes the emerging patterns of agentic access to the web, blurring the boundary between human browser sessions and machine-driven automation.

## Evidence

- [Primary source](https://simonwillison.net/2026/Dec/13/shot-scraper-video/)
- Evidence ID: `simon-willison--c34b457773eca0b5`
