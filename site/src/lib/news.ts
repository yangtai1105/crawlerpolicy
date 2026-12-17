import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  source: string;
  source_url: string;
  published_at: string | null;
  detected_at: string;
  summary_kind: "gemini" | "source";
}

export function loadNews(): NewsItem[] {
  const directory = resolve(process.cwd(), "..", "content", "news");
  if (!existsSync(directory)) return [];

  return readdirSync(directory)
    .filter((filename) => /^[a-z0-9][a-z0-9-]*\.json$/.test(filename))
    .map((filename) => {
      const item = JSON.parse(readFileSync(resolve(directory, filename), "utf-8")) as NewsItem;
      if (filename !== `${item.slug}.json` || !item.title || !item.source || !item.id || !Number.isFinite(Date.parse(item.detected_at)) || (item.published_at !== null && !Number.isFinite(Date.parse(item.published_at))) || !["gemini", "source"].includes(item.summary_kind) || new URL(item.source_url).protocol !== "https:") {
        throw new Error(`Invalid news item: ${filename}`);
      }
      return item;
    })
    .sort((a, b) => Date.parse(b.published_at ?? b.detected_at) - Date.parse(a.published_at ?? a.detected_at) || a.slug.localeCompare(b.slug));
}

export function formatNewsDate(date: string): string {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(date));
}
