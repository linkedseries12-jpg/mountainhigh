import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/content/metadata";
import { listSitemapEntries } from "@/lib/content/queries";

// Fixed pages plus every published destination, trek and journal post.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { destinations, treks, posts } = await listSitemapEntries();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/destinations`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/treks`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/guides`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/journal`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/booking`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/yoga`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
  ];

  const entry = (path: string, updatedAt: Date | string, changeFrequency: "monthly" | "yearly", priority: number) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(updatedAt),
    changeFrequency,
    priority,
  });

  return [
    ...staticRoutes,
    ...destinations.map((d) => entry(`/destinations/${d.slug}`, d.updatedAt, "monthly", 0.8)),
    ...treks.map((t) => entry(`/treks/${t.slug}`, t.updatedAt, "monthly", 0.8)),
    ...posts.map((p) => entry(`/journal/${p.slug}`, p.updatedAt, "yearly", 0.6)),
  ];
}
