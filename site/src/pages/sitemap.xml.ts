import type { APIRoute } from "astro";
import { registry } from "../lib/lab";
import { loadNews } from "../lib/news";

export const GET: APIRoute = ({ site }) => {
  const origin = site?.origin ?? "https://crawlerpolicy.com";
  const pages = ["/", "/bots", "/experiments", "/usage-controls", "/methodology", "/news", "/archive"];
  const paths = pages.concat(
    registry.operators.map(({ id }) => `/bots/${encodeURIComponent(id)}`),
    loadNews().map(({ slug }) => `/news/${encodeURIComponent(slug)}`),
  );
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}\n</urlset>\n`, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
};
