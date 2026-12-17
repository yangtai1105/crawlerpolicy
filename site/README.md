# Crawler Policy site

The static Astro site at [crawlerpolicy.com](https://crawlerpolicy.com) presents
lab results, the crawler and agent registry, official short briefs, and the
archive of the earlier intelligence publication.

```bash
npm ci
npm run check
npm run build
npm run dev
```

## Data and routes

- The homepage and `/bots` use the controlled [identity registry](../lab/registry.json).
  The browser reads the Lab's published JSON snapshot. The page continues to
  show registry details when the snapshot is unavailable.
- `/experiments`, `/methodology`, and `/usage-controls` explain the study, evidence
  thresholds, and Google-Extended and other usage controls.
- `/news` reads the lightweight brief records in `../content/news`. New entries
  appear in `/sitemap.xml` and `/feed.xml`. Historical RSS GUIDs remain stable.
- `/archive` and `/archive/field-ledger` link to the earlier Daily Brief,
  `/intelligence`, `/fronts`, `/developments`, `/sources`, and `/reading`.
  Existing `/events/<slug>` routes retain their prior content collections.

See the [lab runbook](../lab/README.md) for production setup and public snapshot
formats.
