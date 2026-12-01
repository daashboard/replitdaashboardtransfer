// Runs before `vite dev` and `vite build`; writes public/sitemap.xml.
import { writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://averageautoshopper.com";
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "https://rllrdrinqdqycglmlvtb.supabase.co";
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsbHJkcmlucWRxeWNnbG1sdnRiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzOTg0MTgsImV4cCI6MjA4MDk3NDQxOH0.i5Dl9aJNT9yPl1laQLB8qNydBSc34W3gi1f34bHlmQE";

interface Entry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const staticEntries: Entry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/help", changefreq: "monthly", priority: "0.6" },
  { path: "/quick-start", changefreq: "monthly", priority: "0.6" },
  { path: "/quiz", changefreq: "monthly", priority: "0.5" },
  { path: "/tools", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/affordability", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/interest-rate", changefreq: "monthly", priority: "0.8" },
  { path: "/calculators/out-the-door-price", changefreq: "weekly", priority: "0.9" },
  { path: "/knowledge", changefreq: "weekly", priority: "0.8" },
  { path: "/glossary", changefreq: "monthly", priority: "0.7" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" },
  { path: "/foundations", changefreq: "monthly", priority: "0.7" },
  { path: "/upgrade", changefreq: "monthly", priority: "0.6" },
  { path: "/auth", changefreq: "yearly", priority: "0.3" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.3" },
  { path: "/legal-disclaimer", changefreq: "yearly", priority: "0.3" },
];

async function fetchBlogPosts(): Promise<Entry[]> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/blog_posts?select=slug,updated_at,published_at&published=eq.true`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } },
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{ slug: string; updated_at?: string; published_at?: string }>;
    return rows.map((r) => ({
      path: `/blog/${r.slug}`,
      lastmod: (r.updated_at || r.published_at)?.slice(0, 10),
      changefreq: "monthly",
      priority: "0.7",
    }));
  } catch {
    return [];
  }
}

async function loadStateEntries(): Promise<Entry[]> {
  try {
    const mod = await import("../src/data/stateOTDContent.ts");
    const pages = (mod as { stateOTDPages: Array<{ slug: string }> }).stateOTDPages || [];
    return pages.map((p) => ({
      path: `/calculators/otd-price/${p.slug}`,
      changefreq: "monthly",
      priority: "0.8",
    }));
  } catch {
    return [];
  }
}

async function loadKnowledgeEntries(): Promise<Entry[]> {
  try {
    const mod = await import("../src/data/knowledgeTopics.ts");
    const topics = (mod as { knowledgeTopics: Array<{ slug: string }> }).knowledgeTopics || [];
    return topics.map((t) => ({
      path: `/knowledge/${t.slug}`,
      changefreq: "monthly",
      priority: "0.7",
    }));
  } catch {
    return [];
  }
}

function renderSitemap(entries: Entry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
    ``,
  ].join("\n");
}

async function main() {
  const [blog, states, knowledge] = await Promise.all([
    fetchBlogPosts(),
    loadStateEntries(),
    loadKnowledgeEntries(),
  ]);
  const entries = [...staticEntries, ...states, ...knowledge, ...blog];
  writeFileSync(resolve("public/sitemap.xml"), renderSitemap(entries));
  console.log(`sitemap.xml written (${entries.length} entries)`);
}

main();
