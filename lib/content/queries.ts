import "server-only";

import { and, asc, desc, eq, inArray, isNull, lte, ne, notInArray, sql } from "drizzle-orm";
import { alias, type AnyPgColumn } from "drizzle-orm/pg-core";
import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import type { z } from "zod";
import { getDb } from "@/db";
import {
  destinations,
  guides,
  journalCategories,
  journalPosts,
  media,
  pages,
  siteSettings,
  trekDestinations,
  trekFaqs,
  trekItineraryDays,
  treks,
} from "@/db/schema";
import { parseArticle, parseRichText, richTextToPlain } from "@/lib/rich-text/text";
import type { Article, RichText } from "@/lib/rich-text/schema";
import { pageSchemas, type PageData, type PageKey } from "./schemas/pages";
import { siteSettingsSchema, type SiteSettings } from "./schemas/site-settings";
import { tags } from "./tags";

// Public reads. Everything here is cached ('use cache') and tagged, so the
// pages prerender from the database and an admin save refreshes exactly the
// tags it touched (see ./tags.ts). Only published, non-deleted rows come back.
// Journal lists use a shorter life so scheduled posts appear within the hour.
//
// Previews: the owner can turn on draft mode (app/api/admin/draft). Cached
// functions then re-run on every request, and the single-item reads below
// also return drafts and scheduled items, never ones in the Trash.

/** True while the owner is previewing unpublished content. */
async function previewing(): Promise<boolean> {
  return (await draftMode()).isEnabled;
}

export type MediaItem = { id: string; url: string; alt: string; width: number | null; height: number | null };

// Takes the media table or an alias of it (a trek joins its cover and its
// sharing image, both from media).
type MediaColumns = Record<"id" | "url" | "alt" | "width" | "height" | "deletedAt", AnyPgColumn>;

function mediaFields(m: MediaColumns) {
  // An alias has the same column types as media; the cast restores them for select().
  return { id: m.id, url: m.url, alt: m.alt, width: m.width, height: m.height } as unknown as Pick<
    typeof media,
    "id" | "url" | "alt" | "width" | "height"
  >;
}

/** Joins a media row only while it isn't in the Trash. */
function liveMedia(m: MediaColumns, ref: AnyPgColumn) {
  return and(eq(m.id, ref), isNull(m.deletedAt));
}

// ------------------------------------------------------------- settings, pages, media

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.settings);
  const [row] = await getDb().select({ data: siteSettings.data }).from(siteSettings).where(eq(siteSettings.id, 1));
  const parsed = siteSettingsSchema.safeParse(row?.data ?? {});
  if (!parsed.success) console.error("[content] site_settings failed validation", parsed.error.issues);
  return parsed.success ? parsed.data : siteSettingsSchema.parse({});
}

export type PageContent<K extends PageKey> = {
  data: PageData<K>;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImageId: string | null;
};

export async function getPage<K extends PageKey>(key: K): Promise<PageContent<K>> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.page(key));
  const [row] = await getDb().select().from(pages).where(eq(pages.key, key));
  const schema = pageSchemas[key] as unknown as z.ZodType<PageData<K>>;
  const parsed = schema.safeParse(row?.data ?? {});
  if (!parsed.success) console.error(`[content] page "${key}" failed validation`, parsed.error.issues);
  return {
    data: parsed.success ? parsed.data : schema.parse({}),
    seoTitle: row?.seoTitle || null,
    seoDescription: row?.seoDescription || null,
    ogImageId: row?.ogImageId ?? null,
  };
}

/** Media rows by id, for images referenced from page and settings JSON. */
export async function getMediaItems(ids: (string | null | undefined)[]): Promise<Record<string, MediaItem>> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.media);
  const wanted = Array.from(new Set(ids.filter((id): id is string => !!id)));
  if (!wanted.length) return {};
  const rows = await getDb()
    .select(mediaFields(media))
    .from(media)
    .where(and(inArray(media.id, wanted), isNull(media.deletedAt)));
  return Object.fromEntries(rows.map((r) => [r.id, r]));
}

// ------------------------------------------------------------- destinations

export type DestinationSummary = {
  id: string;
  slug: string;
  name: string;
  region: string | null;
  tagline: string | null;
  hero: MediaItem | null;
};

export type DestinationDetail = DestinationSummary & {
  intro: string | null;
  landscape: string | null;
  trekking: string | null;
  culture: string | null;
  wildlife: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: MediaItem | null;
};

const destinationLive = and(eq(destinations.status, "published"), isNull(destinations.deletedAt));

export async function listDestinations(): Promise<DestinationSummary[]> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.destinations, tags.media);
  const hero = alias(media, "hero");
  return getDb()
    .select({
      id: destinations.id,
      slug: destinations.slug,
      name: destinations.name,
      region: destinations.region,
      tagline: destinations.tagline,
      hero: mediaFields(hero),
    })
    .from(destinations)
    .leftJoin(hero, liveMedia(hero, destinations.heroImageId))
    .where(destinationLive)
    .orderBy(asc(destinations.sortOrder), asc(destinations.name));
}

export async function getDestination(slug: string): Promise<DestinationDetail | null> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.destinations, tags.media);
  const hero = alias(media, "hero");
  const og = alias(media, "og");
  const [row] = await getDb()
    .select({
      id: destinations.id,
      slug: destinations.slug,
      name: destinations.name,
      region: destinations.region,
      tagline: destinations.tagline,
      intro: destinations.intro,
      landscape: destinations.landscape,
      trekking: destinations.trekking,
      culture: destinations.culture,
      wildlife: destinations.wildlife,
      seoTitle: destinations.seoTitle,
      seoDescription: destinations.seoDescription,
      hero: mediaFields(hero),
      ogImage: mediaFields(og),
    })
    .from(destinations)
    .leftJoin(hero, liveMedia(hero, destinations.heroImageId))
    .leftJoin(og, liveMedia(og, destinations.ogImageId))
    .where(and(eq(destinations.slug, slug), (await previewing()) ? isNull(destinations.deletedAt) : destinationLive));
  return row ?? null;
}

// --------------------------------------------------------------------- treks

export type TrekSummary = {
  id: string;
  slug: string;
  title: string;
  locationLabel: string | null;
  summary: string | null;
  /** The overview as plain text, for cards and the home carousel. */
  overview: string;
  difficulty: string | null;
  durationDays: number | null;
  maxAltitudeM: number | null;
  bestMonths: number[];
  destination: { id: string; slug: string; name: string } | null;
  cover: MediaItem | null;
};

export type TrekDetail = TrekSummary & {
  description: RichText;
  priceFromInr: number | null;
  groupSize: string | null;
  route: string | null;
  accommodation: string | null;
  meals: string | null;
  preparation: string | null;
  safety: string | null;
  inclusions: string[];
  exclusions: string[];
  itinerary: { dayNumber: number; title: string; description: string | null; distanceKm: string | null; altitudeM: number | null }[];
  faqs: { question: string; answer: string }[];
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: MediaItem | null;
};

const trekLive = and(eq(treks.status, "published"), isNull(treks.deletedAt));

function trekSummaryQuery() {
  const cover = alias(media, "cover");
  return getDb()
    .select({
      id: treks.id,
      slug: treks.slug,
      title: treks.title,
      locationLabel: treks.locationLabel,
      summary: treks.summary,
      description: treks.description,
      difficulty: treks.difficulty,
      durationDays: treks.durationDays,
      maxAltitudeM: treks.maxAltitudeM,
      bestMonths: treks.bestMonths,
      destination: { id: destinations.id, slug: destinations.slug, name: destinations.name },
      cover: mediaFields(cover),
    })
    .from(treks)
    .leftJoin(destinations, and(eq(destinations.id, treks.destinationId), destinationLive))
    .leftJoin(cover, liveMedia(cover, treks.coverImageId))
    .$dynamic();
}

type TrekSummaryRow = Awaited<ReturnType<ReturnType<typeof trekSummaryQuery>["execute"]>>[number];

function toSummary({ description, ...row }: TrekSummaryRow): TrekSummary {
  return { ...row, overview: richTextToPlain(parseRichText(description)) };
}

export async function listTreks(): Promise<TrekSummary[]> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.treks, tags.destinations, tags.media);
  const rows = await trekSummaryQuery().where(trekLive).orderBy(asc(treks.sortOrder), asc(treks.title));
  return rows.map(toSummary);
}

/** Treks based in a destination, then the ones also shown on it. */
export async function listDestinationTreks(destinationId: string): Promise<TrekSummary[]> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.treks, tags.destinations, tags.media);
  const own = await trekSummaryQuery()
    .where(and(trekLive, eq(treks.destinationId, destinationId)))
    .orderBy(asc(treks.sortOrder), asc(treks.title));
  const extra = await trekSummaryQuery()
    .innerJoin(trekDestinations, eq(trekDestinations.trekId, treks.id))
    .where(
      and(
        trekLive,
        eq(trekDestinations.destinationId, destinationId),
        own.length ? notInArray(treks.id, own.map((t) => t.id)) : undefined
      )
    )
    .orderBy(asc(trekDestinations.sortOrder), asc(treks.sortOrder));
  return [...own, ...extra].map(toSummary);
}

/** Day titles for the home carousel's detail sheet. */
export async function getTrekPlans(trekIds: string[]): Promise<Record<string, { day: number; title: string }[]>> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.treks);
  if (!trekIds.length) return {};
  const rows = await getDb()
    .select({ trekId: trekItineraryDays.trekId, day: trekItineraryDays.dayNumber, title: trekItineraryDays.title })
    .from(trekItineraryDays)
    .where(inArray(trekItineraryDays.trekId, trekIds))
    .orderBy(asc(trekItineraryDays.sortOrder), asc(trekItineraryDays.dayNumber));
  const plans: Record<string, { day: number; title: string }[]> = {};
  for (const r of rows) (plans[r.trekId] ??= []).push({ day: r.day, title: r.title });
  return plans;
}

export async function getTrek(slug: string): Promise<TrekDetail | null> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.treks, tags.destinations, tags.media);
  const db = getDb();
  const live = (await previewing()) ? isNull(treks.deletedAt) : trekLive;
  const [row] = await trekSummaryQuery().where(and(live, eq(treks.slug, slug)));
  if (!row) return null;
  const og = alias(media, "og");
  const [[extra], itinerary, faqs] = await Promise.all([
    db
      .select({
        priceFromInr: treks.priceFromInr,
        groupSize: treks.groupSize,
        route: treks.route,
        accommodation: treks.accommodation,
        meals: treks.meals,
        preparation: treks.preparation,
        safety: treks.safety,
        inclusions: treks.inclusions,
        exclusions: treks.exclusions,
        seoTitle: treks.seoTitle,
        seoDescription: treks.seoDescription,
        ogImage: mediaFields(og),
      })
      .from(treks)
      .leftJoin(og, liveMedia(og, treks.ogImageId))
      .where(eq(treks.id, row.id)),
    db
      .select({
        dayNumber: trekItineraryDays.dayNumber,
        title: trekItineraryDays.title,
        description: trekItineraryDays.description,
        distanceKm: trekItineraryDays.distanceKm,
        altitudeM: trekItineraryDays.altitudeM,
      })
      .from(trekItineraryDays)
      .where(eq(trekItineraryDays.trekId, row.id))
      .orderBy(asc(trekItineraryDays.sortOrder), asc(trekItineraryDays.dayNumber)),
    db
      .select({ question: trekFaqs.question, answer: trekFaqs.answer })
      .from(trekFaqs)
      .where(eq(trekFaqs.trekId, row.id))
      .orderBy(asc(trekFaqs.sortOrder)),
  ]);
  return { ...toSummary(row), ...extra, description: parseRichText(row.description), itinerary, faqs };
}

// -------------------------------------------------------------------- guides

export type GuideCard = {
  id: string;
  name: string | null;
  role: string | null;
  bio: string | null;
  photo: MediaItem | null;
  specialisations: string[];
  experienceYears: number | null;
  languages: string[];
  certifications: string[];
};

export async function listGuides(): Promise<GuideCard[]> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.guides, tags.media);
  const photo = alias(media, "photo");
  return getDb()
    .select({
      id: guides.id,
      name: guides.name,
      role: guides.role,
      bio: guides.bio,
      photo: mediaFields(photo),
      specialisations: guides.specialisations,
      experienceYears: guides.experienceYears,
      languages: guides.languages,
      certifications: guides.certifications,
    })
    .from(guides)
    .leftJoin(photo, liveMedia(photo, guides.photoId))
    .where((await previewing()) ? isNull(guides.deletedAt) : and(eq(guides.status, "published"), isNull(guides.deletedAt)))
    .orderBy(asc(guides.sortOrder));
}

// ------------------------------------------------------------------- journal

export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: { id: string; name: string } | null;
  cover: MediaItem | null;
  /** ISO timestamp. */
  publishedAt: string;
  wordCount: number;
};

export type PostDetail = PostSummary & {
  body: Article;
  authorName: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: MediaItem | null;
};

// Published, or scheduled and past its time.
const postLive = and(
  inArray(journalPosts.status, ["published", "scheduled"]),
  lte(journalPosts.publishedAt, sql`now()`),
  isNull(journalPosts.deletedAt)
);

function postSummaryQuery() {
  const cover = alias(media, "cover");
  return getDb()
    .select({
      id: journalPosts.id,
      slug: journalPosts.slug,
      title: journalPosts.title,
      excerpt: journalPosts.excerpt,
      category: { id: journalCategories.id, name: journalCategories.name },
      cover: mediaFields(cover),
      publishedAt: journalPosts.publishedAt,
      wordCount: journalPosts.wordCount,
    })
    .from(journalPosts)
    .leftJoin(journalCategories, eq(journalCategories.id, journalPosts.categoryId))
    .leftJoin(cover, liveMedia(cover, journalPosts.coverImageId))
    .$dynamic();
}

type PostSummaryRow = Awaited<ReturnType<ReturnType<typeof postSummaryQuery>["execute"]>>[number];

function toPost(row: PostSummaryRow): PostSummary {
  // postLive guarantees a publication date; an undated draft in preview shows today.
  return { ...row, publishedAt: (row.publishedAt ?? new Date()).toISOString() };
}

export async function listPosts(): Promise<PostSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.journal, tags.media);
  const rows = await postSummaryQuery().where(postLive).orderBy(desc(journalPosts.publishedAt));
  return rows.map(toPost);
}

export async function getPost(slug: string): Promise<PostDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.journal, tags.media);
  const live = (await previewing()) ? isNull(journalPosts.deletedAt) : postLive;
  const [row] = await postSummaryQuery().where(and(live, eq(journalPosts.slug, slug)));
  if (!row) return null;
  const og = alias(media, "og");
  const [extra] = await getDb()
    .select({
      body: journalPosts.body,
      authorName: journalPosts.authorName,
      seoTitle: journalPosts.seoTitle,
      seoDescription: journalPosts.seoDescription,
      ogImage: mediaFields(og),
    })
    .from(journalPosts)
    .leftJoin(og, liveMedia(og, journalPosts.ogImageId))
    .where(eq(journalPosts.id, row.id));
  return { ...toPost(row), ...extra, body: parseArticle(extra?.body) };
}

/** Other posts in the same category, newest first. */
export async function listRelatedPosts(categoryId: string, excludeSlug: string, limit = 3): Promise<PostSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.journal, tags.media);
  const rows = await postSummaryQuery()
    .where(and(postLive, eq(journalPosts.categoryId, categoryId), ne(journalPosts.slug, excludeSlug)))
    .orderBy(desc(journalPosts.publishedAt))
    .limit(limit);
  return rows.map(toPost);
}

export async function listJournalCategories(): Promise<{ id: string; name: string }[]> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.journal);
  return getDb()
    .select({ id: journalCategories.id, name: journalCategories.name })
    .from(journalCategories)
    .orderBy(asc(journalCategories.sortOrder), asc(journalCategories.name));
}

// ------------------------------------------------------------------- sitemap

export async function listSitemapEntries() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.destinations, tags.treks, tags.journal);
  const db = getDb();
  const [destinationRows, trekRows, postRows] = await Promise.all([
    db.select({ slug: destinations.slug, updatedAt: destinations.updatedAt }).from(destinations).where(destinationLive),
    db.select({ slug: treks.slug, updatedAt: treks.updatedAt }).from(treks).where(trekLive),
    db.select({ slug: journalPosts.slug, updatedAt: journalPosts.updatedAt }).from(journalPosts).where(postLive),
  ]);
  return { destinations: destinationRows, treks: trekRows, posts: postRows };
}
