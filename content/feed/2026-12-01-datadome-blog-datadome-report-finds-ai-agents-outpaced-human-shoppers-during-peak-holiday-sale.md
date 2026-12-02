---
schema_version: 1
slug: datadome-blog-datadome-report-finds-ai-agents-outpaced-human-shoppers-during-peak-holiday-sale
title: "DataDome Report Finds AI Agents Outpaced Human Shoppers During Peak Holiday Sales"
source: datadome-blog
source_tier: specialist
status: reported
primary_track: measurement-economics
tracks:
  - measurement-economics
  - access-controls
  - platform-ecosystem
actors:
  - "DataDome"
  - "Meta"
  - "Anthropic"
  - "OpenAI"
  - "Google"
subject: agent
event_date: 2026-12-01T13:59:47+00:00
published_at: 2026-12-01T13:59:47+00:00
detected_at: 2026-12-02T05:26:09.282587+00:00
source_urls:
  - "https://datadome.co/threat-research/ai-agents-outpaced-humans-during-black-friday-2026/"
change_kind: material
importance: 0.72
confidence: high
evidence_ids:
  - "datadome-blog--1ec24dcf4ccabb25"
trend_signals:
  - agentic commerce shift toward checkout endpoints
  - divergence between AI discovery referrals and AI transactional execution
  - adoption of cryptographic agent authentication protocols over robots.txt
players:
  - "datadome"
  - "meta"
  - "anthropic"
  - "openai"
  - "google"
protocols:
  - "robots-txt"
  - "web-bot-auth"
backfilled: false
---

## Summary

During Black Friday 2026, AI agent requests on retail sites grew 47% compared to 28% for human traffic, with checkout page activity surging 77%. Meta's Muse and Anthropic's Claude accounted for the majority of transactional cart and checkout requests, while OpenAI's ChatGPT dominated upstream AI referral traffic. The empirical data highlights a operational shift from passive web scraping toward automated transactional execution during peak retail periods.

## Key facts

- AI agent traffic on retail sites grew 47% against baseline on Black Friday 2026, compared to 28% growth for human traffic.
- AI agent requests on checkout and payment pages surged 77% on Black Friday and 52% on Cyber Monday.
- Meta's Muse generated nearly 53% of overall AI agent traffic on retail sites and 49% of agent cart and checkout requests on Black Friday, rising to 58% over the following weekend.
- Anthropic's Claude represented 27% of Black Friday and 30% of Cyber Monday agent cart and checkout requests, despite accounting for only 15% of overall Cyber Monday agent traffic.
- OpenAI accounted for about a fifth of total agent requests but dropped under a tenth (7.5% on Cyber Monday) at cart and checkout.
- AI-referred shopping sessions increased 44% on Black Friday, with ChatGPT driving 95.3% of referrals and Google Gemini accounting for 3.8% after growing 6.5x from early November.
- DataDome recommended retailers evaluate agent identity using published IP ranges and identity standards such as Web Bot Auth rather than relying solely on user-agent strings.

## Insight

Traffic volume does not correlate with transactional intent: while ChatGPT dominates referral navigation (95.3%), transactional agent behavior is led by Meta's Muse (49%–58% of cart/checkout requests) and Anthropic's Claude (27%–30%), exposing the inadequacy of uniform site-wide bot policies.

## Implication

Retailers will need to bifurcate crawler and agent policies between informational pages and transactional endpoints, shifting enforcement from passive mechanisms like robots.txt to behavioral scoring and cryptographic verification protocols such as Web Bot Auth.

## Why it matters

Conventional bot management and robots.txt files govern content scraping rather than transactional delegation, leaving retailers vulnerable to capacity strain and fraud at the point of purchase as agentic commerce scales.

## Evidence

- [Primary source](https://datadome.co/threat-research/ai-agents-outpaced-humans-during-black-friday-2026/)
- Evidence ID: `datadome-blog--1ec24dcf4ccabb25`
