import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const siteRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = resolve(siteRoot, "..");
const feedDir = resolve(repoRoot, "content/feed");
const newsDir = resolve(repoRoot, "content/news");
const newsFixture = resolve(newsDir, "lab-update-publication-fixture.json");
const fixtures = [
  ["reported-feed-item.md", "2026-08-30-test-source-agent-access-market.md"],
  ["verified-backfilled-item.md", "2026-07-28-older-verified-protocol-release.md"],
];
const feedItems = fixtures.map(([, destination]) => resolve(feedDir, destination));
const derivedFixtures = [
  ["daily-brief.json", resolve(repoRoot, "data/daily/2099-12-31.json")],
  ["insight-threads.json", resolve(repoRoot, "data/insight-threads.json")],
];
const originalDerived = new Map();

before(async () => {
  await mkdir(feedDir, { recursive: true });
  await mkdir(newsDir, { recursive: true });
  await mkdir(resolve(repoRoot, "data/daily"), { recursive: true });
  await Promise.all(
    fixtures.map(async ([source, destination], index) => {
      const fixture = await readFile(resolve(siteRoot, "test/fixtures", source), "utf8");
      const publishedAt = `2099-12-${25 - index}T12:00:00+00:00`;
      await writeFile(resolve(feedDir, destination), fixture.replace(/^published_at: .+$/m, `published_at: ${publishedAt}`));
    }),
  );
  await writeFile(newsFixture, JSON.stringify({
    id: "lab-update-publication-fixture",
    slug: "lab-update-publication-fixture",
    title: "Official bot policy update",
    summary: "Evidence summary from a primary source.",
    source: "Example vendor",
    source_url: "https://example.test/news",
    summary_kind: "source",
    published_at: null,
    detected_at: "2099-12-22T00:00:00Z",
  }));
  for (const [fixture, destination] of derivedFixtures) {
    try {
      originalDerived.set(destination, await readFile(destination));
    } catch {
      originalDerived.set(destination, null);
    }
    await cp(resolve(siteRoot, "test/fixtures", fixture), destination);
  }
  const build = spawnSync("npm", ["run", "build"], {
    cwd: siteRoot,
    encoding: "utf8",
  });
  assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
});

after(async () => {
  await Promise.all(feedItems.map((feedItem) => rm(feedItem, { force: true })));
  await rm(newsFixture, { force: true });
  for (const [, destination] of derivedFixtures) {
    const original = originalDerived.get(destination);
    if (original === null) await rm(destination, { force: true });
    else await writeFile(destination, original);
  }
});

test("reported feed item is readable without becoming a verified development", async () => {
  const ledger = await readFile(resolve(siteRoot, "dist/archive/field-ledger/index.html"), "utf8");
  const detail = await readFile(
    resolve(siteRoot, "dist/events/test-source-agent-access-market/index.html"),
    "utf8",
  );
  const olderDetail = await readFile(
    resolve(siteRoot, "dist/events/older-verified-protocol-release/index.html"),
    "utf8",
  );
  const developments = await readFile(
    resolve(siteRoot, "dist/developments/index.html"),
    "utf8",
  );
  const rss = await readFile(resolve(siteRoot, "dist/feed.xml"), "utf8");

  assert.match(ledger, /Agent access develops a market layer/);
  assert.match(ledger, /Field Ledger/);
  assert.match(ledger, /Original publication/);
  assert.match(ledger, /Backfilled/);
  assert.ok(
    ledger.indexOf("Agent access develops a market layer") <
      ledger.indexOf("Older verified protocol release"),
    "newer reported item must appear before an older high-importance item",
  );
  assert.match(ledger, /\breported\b/i);
  assert.match(ledger, /Daily Brief/);
  assert.match(ledger, /September 3, 2026/);
  assert.match(ledger, /Developing insights/);
  assert.match(ledger, /Verifiable Agent Identity/);
  assert.match(ledger, /1 verified development/);
  assert.match(ledger, /Latest from the field/);
  assert.doesNotMatch(ledger, /&lt;a href=/);
  assert.doesNotMatch(ledger, /\]\(https?:\/\//);
  assert.ok(
    ledger.indexOf("Daily Brief") < ledger.indexOf("Latest from the field"),
    "the dated daily brief must precede the historical feed",
  );
  assert.match(ledger, />Overview</);
  assert.match(ledger, />Bot directory</);
  assert.match(detail, /Crawler control is expanding beyond allow and block decisions/);
  assert.match(detail, /Why it matters/);
  assert.match(olderDetail, /Backfilled/);
  assert.match(olderDetail, /datetime="2026-07-28T16:47:49.000Z"/);
  assert.match(olderDetail, /Original publication December 24, 2099/);
  assert.doesNotMatch(developments, /Agent access develops a market layer/);
  assert.match(rss, /\[Backfilled\] Agent access develops a market layer/);
  assert.match(rss, /\[Backfilled\] Older verified protocol release/);
  assert.match(rss, /<guid isPermaLink="true">https:\/\/crawlerpolicy\.com\/events\/test-source-agent-access-market<\/guid>/);
});

test("lightweight news has static experiment links and appears in RSS and the sitemap", async () => {
  const root = await readFile(resolve(siteRoot, "dist/index.html"), "utf8");
  const article = await readFile(resolve(siteRoot, "dist/news/lab-update-publication-fixture/index.html"), "utf8");
  const rss = await readFile(resolve(siteRoot, "dist/feed.xml"), "utf8");
  const sitemap = await readFile(resolve(siteRoot, "dist/sitemap.xml"), "utf8");

  assert.match(root, /Which bots follow/);
  assert.match(root, /Official bot policy update/);
  assert.match(article, /href="https:\/\/wild\.crawlerpolicy\.com"/);
  assert.match(article, /href="https:\/\/named\.crawlerpolicy\.com"/);
  assert.match(article, /href="https:\/\/example\.test\/news"/);
  assert.match(article, /Source description/);
  assert.match(article, /Date unavailable/);
  assert.match(rss, /<guid isPermaLink="true">https:\/\/crawlerpolicy\.com\/news\/lab-update-publication-fixture<\/guid>/);
  assert.match(sitemap, /<loc>https:\/\/crawlerpolicy\.com\/news\/lab-update-publication-fixture<\/loc>/);
});
