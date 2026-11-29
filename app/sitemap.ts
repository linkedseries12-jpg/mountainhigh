import type { MetadataRoute } from "next";
import { destinations } from "@/data/destinations";
import { treks } from "@/data/treks";
import { posts } from "@/data/journal";

const SITE = "https://mountainhigh.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/destinations`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/treks`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/guides`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/journal`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE}/booking`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  const destRoutes: MetadataRoute.Sitemap = destinations.map((d) => ({
    url: `${SITE}/destinations/${d.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const trekRoutes: MetadataRoute.Sitemap = treks.map((t) => ({
    url: `${SITE}/treks/${t.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${SITE}/journal/${p.slug}`,
    lastModified: new Date(p.dateISO),
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...destRoutes, ...trekRoutes, ...postRoutes];
}
