// Imports the site's pre-CMS content into Neon and its photos into Vercel Blob.
//
//   npx tsx scripts/seed.ts           add whatever is missing, change nothing else
//   npx tsx scripts/seed.ts --force   also overwrite rows that already exist
//
// Safe to re-run. Photos are matched on media.source_url, so each is uploaded
// once. Content rows are matched on slug (pages on key), and without --force an
// existing row is left alone, so edits made in the admin survive a re-run.
// Page and settings JSON is checked against its Zod schema before it's written.

import { config } from "dotenv";
import { put } from "@vercel/blob";
import { eq, inArray } from "drizzle-orm";
import sharp from "sharp";
import { getDb } from "../db";
import {
  destinations as destinationsTable,
  guides as guidesTable,
  journalCategories,
  journalPosts,
  media,
  pages,
  siteSettings,
  trekDestinations,
  treks as treksTable,
} from "../db/schema";
import { siteSettingsSchema } from "../lib/content/schemas/site-settings";
import { pageKeys, pageSchemas } from "../lib/content/schemas/pages";
import { isAllowedImageType, MAX_IMAGE_BYTES, mediaPathFor } from "../lib/media/rules";
import { paragraphsToRichText, wordCount } from "../lib/rich-text/text";
import { destinations } from "./seed-data/destinations";
import { guides } from "./seed-data/guides";
import { posts } from "./seed-data/journal";
import { treks } from "./seed-data/treks";
import { seedImageFor, seedImages } from "./seed-data/images";
import { pagesSeed, siteSettingsSeed } from "./seed-data/pages";

config({ path: ".env.local", quiet: true });

const force = process.argv.includes("--force");
const db = getDb();
const log = (msg: string) => console.log(`[seed] ${msg}`);

// ------------------------------------------------------------------ images

const mediaIds = new Map<string, string | null>();

async function importImage(img: (typeof seedImages)[number]) {
  if (img.broken) {
    mediaIds.set(img.source, null);
    log(`skip (broken upstream): ${img.source}`);
    return;
  }
  const [existing] = await db.select({ id: media.id }).from(media).where(eq(media.sourceUrl, img.source));
  if (existing) {
    mediaIds.set(img.source, existing.id);
    return;
  }

  const res = await fetch(img.download);
  if (!res.ok) {
    mediaIds.set(img.source, null);
    log(`skip (download failed, ${res.status}): ${img.source}`);
    return;
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(buffer).metadata();
  const contentType = `image/${meta.format}`;
  if (!isAllowedImageType(contentType)) throw new Error(`${img.source} is ${contentType}, which isn't allowed`);
  if (buffer.byteLength > MAX_IMAGE_BYTES) throw new Error(`${img.source} is larger than 10 MB`);

  const blob = await put(mediaPathFor(contentType), buffer, {
    access: "public",
    contentType,
    addRandomSuffix: false,
    allowOverwrite: false,
  });
  const [row] = await db
    .insert(media)
    .values({
      url: blob.url,
      pathname: blob.pathname,
      contentType,
      size: buffer.byteLength,
      width: meta.width ?? null,
      height: meta.height ?? null,
      alt: img.alt,
      sourceUrl: img.source,
    })
    .returning({ id: media.id });
  mediaIds.set(img.source, row.id);
  log(`uploaded ${img.source} → ${blob.pathname}`);
}

/** The media id for an image URL from the old data files (null when it was skipped). */
function imageId(url: string): string | null {
  const img = seedImageFor(url);
  if (!img) throw new Error(`No seed image registered for ${url}`);
  return mediaIds.get(img.source) ?? null;
}

// ------------------------------------------------------------- helpers

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function idsBySlug(table: typeof destinationsTable | typeof treksTable, slugs: string[]) {
  const rows = await db.select({ id: table.id, slug: table.slug }).from(table).where(inArray(table.slug, slugs));
  return new Map(rows.map((r) => [r.slug, r.id]));
}

// ----------------------------------------------------------------- main

async function main() {
  log(force ? "mode: --force (existing rows are overwritten)" : "mode: add missing rows only");

  await Promise.all(seedImages.map(importImage));

  // Destinations
  for (const [i, d] of destinations.entries()) {
    const values = {
      slug: d.slug,
      name: d.name,
      region: d.region,
      tagline: d.tagline,
      intro: d.intro,
      landscape: d.landscape,
      trekking: d.trekking,
      culture: d.culture,
      wildlife: d.wildlife,
      heroImageId: imageId(d.image),
      sortOrder: i,
      status: "published" as const,
    };
    const insert = db.insert(destinationsTable).values(values);
    await (force
      ? insert.onConflictDoUpdate({ target: destinationsTable.slug, set: values })
      : insert.onConflictDoNothing({ target: destinationsTable.slug }));
  }
  const destinationIds = await idsBySlug(destinationsTable, destinations.map((d) => d.slug));
  log(`destinations: ${destinationIds.size}`);

  // Treks
  for (const [i, t] of treks.entries()) {
    const values = {
      slug: t.slug,
      title: t.name,
      destinationId: destinationIds.get(t.destinationSlug) ?? null,
      locationLabel: t.location,
      summary: t.summary,
      description: paragraphsToRichText([t.overview]),
      difficulty: t.difficulty,
      durationDays: t.durationDays,
      maxAltitudeM: t.maxAltitudeM,
      route: t.route,
      accommodation: t.accommodation,
      meals: t.meals,
      preparation: t.preparation,
      safety: t.safety,
      inclusions: t.inclusions,
      exclusions: t.exclusions,
      coverImageId: imageId(t.image),
      sortOrder: i,
      status: "published" as const,
    };
    const insert = db.insert(treksTable).values(values);
    await (force
      ? insert.onConflictDoUpdate({ target: treksTable.slug, set: values })
      : insert.onConflictDoNothing({ target: treksTable.slug }));
  }
  const trekIds = await idsBySlug(treksTable, treks.map((t) => t.slug));
  log(`treks: ${trekIds.size}`);

  // "Also show on": a destination's related treks that are based elsewhere,
  // in the order the old data listed them.
  for (const d of destinations) {
    for (const [order, slug] of d.relatedTrekSlugs.entries()) {
      const trek = treks.find((t) => t.slug === slug);
      const trekId = trekIds.get(slug);
      const destinationId = destinationIds.get(d.slug);
      if (!trek || !trekId || !destinationId || trek.destinationSlug === d.slug) continue;
      const insert = db.insert(trekDestinations).values({ trekId, destinationId, sortOrder: order });
      await (force
        ? insert.onConflictDoUpdate({
            target: [trekDestinations.trekId, trekDestinations.destinationId],
            set: { sortOrder: order },
          })
        : insert.onConflictDoNothing());
    }
  }

  // Guides: no names yet, so they start as drafts and stay off the site.
  for (const [i, g] of guides.entries()) {
    const values = {
      slug: g.slug,
      name: g.name,
      role: g.role,
      photoId: imageId(g.image),
      bio: g.bio,
      specialisations: g.specializations,
      experienceYears: g.experienceYears,
      languages: g.languages,
      certifications: g.certifications,
      sortOrder: i,
      status: "draft" as const,
    };
    const insert = db.insert(guidesTable).values(values);
    await (force
      ? insert.onConflictDoUpdate({ target: guidesTable.slug, set: values })
      : insert.onConflictDoNothing({ target: guidesTable.slug }));
  }
  log(`guides: ${guides.length} (drafts)`);

  // Journal categories, in the order the journal's filter showed them.
  const categoryNames = [
    "Trekking Guides",
    "Himalayan Destinations",
    "Travel Stories",
    "Local Culture",
    "Wildlife and Birdwatching",
    "Responsible Tourism",
    "Trail Discoveries",
  ];
  for (const [i, name] of categoryNames.entries()) {
    const values = { name, slug: slugify(name), sortOrder: i };
    const insert = db.insert(journalCategories).values(values);
    await (force
      ? insert.onConflictDoUpdate({ target: journalCategories.slug, set: values })
      : insert.onConflictDoNothing({ target: journalCategories.slug }));
  }
  const categories = await db.select({ id: journalCategories.id, name: journalCategories.name }).from(journalCategories);
  const categoryIds = new Map(categories.map((c) => [c.name, c.id]));

  // Journal posts. Reading time now comes from the word count (plan D6).
  for (const p of posts) {
    const body = paragraphsToRichText(p.body);
    const values = {
      slug: p.slug,
      title: p.title,
      categoryId: categoryIds.get(p.category) ?? null,
      excerpt: p.excerpt,
      coverImageId: imageId(p.image),
      body,
      wordCount: wordCount(body),
      publishedAt: new Date(`${p.dateISO}T00:00:00Z`),
      status: "published" as const,
    };
    const insert = db.insert(journalPosts).values(values);
    await (force
      ? insert.onConflictDoUpdate({ target: journalPosts.slug, set: values })
      : insert.onConflictDoNothing({ target: journalPosts.slug }));
  }
  log(`journal posts: ${posts.length}`);

  // Site settings (one row).
  const settings = siteSettingsSchema.parse(siteSettingsSeed(imageId));
  const settingsInsert = db.insert(siteSettings).values({ id: 1, data: settings });
  await (force
    ? settingsInsert.onConflictDoUpdate({ target: siteSettings.id, set: { data: settings } })
    : settingsInsert.onConflictDoNothing({ target: siteSettings.id }));
  log("site settings");

  // Fixed pages. Home stats are today's counts, typed in so the owner can edit them (D10).
  const countries = Array.from(new Set(destinations.map((d) => (d.region.includes("India") ? "India" : d.region))));
  const stats = [
    { value: String(treks.length), label: "Treks we know well" },
    { value: String(destinations.length), label: "Regions we walk" },
    { value: String(countries.length), label: `Countries — ${countries.join(", ")}` },
    { value: "4 of 5", label: "Tallest peaks, seen from Sandakphu" },
  ];
  const featuredTrekIds = treks
    .filter((t) => t.featured)
    .slice(0, 6)
    .map((t) => trekIds.get(t.slug))
    .filter((id): id is string => !!id);

  const seeds = pagesSeed(imageId, featuredTrekIds, stats);
  for (const key of pageKeys) {
    const seed = seeds[key];
    const data = pageSchemas[key].parse(seed.data);
    const values = { key, data, seoTitle: seed.seoTitle, seoDescription: seed.seoDescription };
    const insert = db.insert(pages).values(values);
    await (force
      ? insert.onConflictDoUpdate({ target: pages.key, set: values })
      : insert.onConflictDoNothing({ target: pages.key }));
  }
  log(`pages: ${pageKeys.join(", ")}`);
  log("done");
}

main().catch((error) => {
  console.error("[seed] failed:", error);
  process.exit(1);
});
