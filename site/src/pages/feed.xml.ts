import type { APIRoute } from "astro";
import { findSource } from "../lib/sources";
import { feedSection, loadFeedItems } from "../lib/feed";
import { loadNews } from "../lib/news";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = site?.toString().replace(/\/$/, "") ?? "https://crawlerpolicy.com";
  const events = (await loadFeedItems()).slice(0, 100);

  const news = loadNews().slice(0, 30).map((item) => {
    const link = `${siteUrl}/news/${item.slug}`;
    return `
    <item>
      <title>${esc(item.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(item.published_at ?? item.detected_at).toUTCString()}</pubDate>
      <category>${esc(item.source)}</category>
      <description>${esc(item.summary || `Update from ${item.source}.`)}</description>
    </item>`;
  }).join("");

  const items = events
    .map((e) => {
      const source = findSource(e.data.source);
      const link = `${siteUrl}/events/${e.data.slug}`;
      const label = e.data.backfilled
        ? "Backfilled"
        : e.data.status[0].toUpperCase() + e.data.status.slice(1);
      return `
    <item>
      <title>${esc(`[${label}] ${e.data.title}`)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${e.data.event_date.toUTCString()}</pubDate>
      <category>${esc(e.data.primary_track)}</category>
      ${e.data.tracks.map((track) => `<category>${esc(track)}</category>`).join("\n      ")}
      <category>${esc(source?.display_name ?? e.data.source)}</category>
      <description>${esc(`${feedSection(e.body, "Summary")}\n\nWhy it matters: ${feedSection(e.body, "Why it matters")}`)}</description>
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Crawler Policy Feed</title>
    <link>${siteUrl}</link>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Crawler Policy Lab news and archived web intelligence.</description>
    <language>en-US</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>${news}${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "content-type": "application/rss+xml; charset=utf-8" },
  });
};
