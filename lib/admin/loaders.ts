import "server-only";

import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  destinations,
  guides,
  journalCategories,
  journalPosts,
  pages,
  siteSettings,
  trekDestinations,
  trekFaqs,
  trekItineraryDays,
  treks,
} from "@/db/schema";
import { homePageSchema, type PageKey } from "@/lib/content/schemas/pages";
import { siteSettingsSchema } from "@/lib/content/schemas/site-settings";
import { pageFormSchema } from "./page-forms";
import {
  categoryFormSchema,
  destinationFormSchema,
  guideFormSchema,
  postFormSchema,
  trekFormSchema,
  type CategoryForm,
  type DestinationForm,
  type GuideForm,
  type PostForm,
  type TrekForm,
} from "./schemas";

// Database rows → form values. Each value goes through its form schema, so a
// field added since the row was written arrives with its default.

const seoOf = (row: { seoTitle: string | null; seoDescription: string | null; ogImageId: string | null }) => ({
  seoTitle: row.seoTitle ?? "",
  seoDescription: row.seoDescription ?? "",
  ogImageId: row.ogImageId,
});

/** Parses, falling back to the schema's defaults if a stored value no longer fits. */
function load<T>(schema: { safeParse(v: unknown): { success: boolean; data?: T } ; parse(v: unknown): T }, value: unknown, what: string): T {
  const parsed = schema.safeParse(value);
  if (parsed.success) return parsed.data as T;
  console.error(`[admin] stored ${what} failed validation; showing defaults where it doesn't fit`);
  return schema.parse({});
}

export async function loadSettings() {
  const [row] = await getDb().select({ data: siteSettings.data }).from(siteSettings).where(eq(siteSettings.id, 1));
  return load(siteSettingsSchema, row?.data ?? {}, "site settings");
}

export async function loadPage(key: PageKey): Promise<Record<string, unknown>> {
  const [row] = await getDb().select().from(pages).where(eq(pages.key, key));
  const schema = pageFormSchema(key);
  const value = { ...((row?.data as object) ?? {}), ...(key === "intro" ? {} : { seo: row ? seoOf(row) : {} }) };
  return load(schema, value, `page "${key}"`) as Record<string, unknown>;
}

export type Loaded<T> = { value: T; slug: string; status: string; deleted: boolean } | null;

export async function loadTrek(id: string): Promise<Loaded<TrekForm>> {
  const db = getDb();
  const [row] = await db.select().from(treks).where(eq(treks.id, id));
  if (!row) return null;
  const [days, faqs, extra, home] = await Promise.all([
    db.select().from(trekItineraryDays).where(eq(trekItineraryDays.trekId, id)).orderBy(asc(trekItineraryDays.sortOrder), asc(trekItineraryDays.dayNumber)),
    db.select().from(trekFaqs).where(eq(trekFaqs.trekId, id)).orderBy(asc(trekFaqs.sortOrder)),
    db.select().from(trekDestinations).where(eq(trekDestinations.trekId, id)).orderBy(asc(trekDestinations.sortOrder)),
    db.select({ data: pages.data }).from(pages).where(eq(pages.key, "home")),
  ]);
  const featuredIds = homePageSchema.safeParse(home[0]?.data ?? {}).data?.featured.trekIds ?? [];
  const value = load(
    trekFormSchema,
    {
      title: row.title,
      slug: row.slug,
      status: row.status === "published" ? "published" : "draft",
      featured: featuredIds.includes(row.id),
      destinationId: row.destinationId,
      alsoShowOn: extra.map((e) => e.destinationId),
      locationLabel: row.locationLabel ?? "",
      summary: row.summary ?? "",
      coverImageId: row.coverImageId,
      description: row.description ?? undefined,
      facts: {
        difficulty: row.difficulty,
        durationDays: row.durationDays,
        maxAltitudeM: row.maxAltitudeM,
        bestMonths: row.bestMonths,
        priceFromInr: row.priceFromInr,
        groupSize: row.groupSize ?? "",
      },
      details: {
        route: row.route ?? "",
        accommodation: row.accommodation ?? "",
        meals: row.meals ?? "",
        preparation: row.preparation ?? "",
        safety: row.safety ?? "",
        inclusions: row.inclusions,
        exclusions: row.exclusions,
      },
      itinerary: {
        days: days.map((d) => ({
          dayNumber: d.dayNumber,
          title: d.title,
          description: d.description ?? "",
          distanceKm: d.distanceKm == null ? null : Number(d.distanceKm),
          altitudeM: d.altitudeM,
        })),
      },
      faqs: { items: faqs.map((f) => ({ question: f.question, answer: f.answer })) },
      seo: seoOf(row),
    },
    `trek ${row.slug}`
  );
  return { value, slug: row.slug, status: row.status, deleted: !!row.deletedAt };
}

export async function loadDestination(id: string): Promise<Loaded<DestinationForm>> {
  const [row] = await getDb().select().from(destinations).where(eq(destinations.id, id));
  if (!row) return null;
  const value = load(
    destinationFormSchema,
    {
      name: row.name,
      slug: row.slug,
      status: row.status === "published" ? "published" : "draft",
      region: row.region ?? "",
      tagline: row.tagline ?? "",
      heroImageId: row.heroImageId,
      intro: row.intro ?? "",
      sections: {
        landscape: row.landscape ?? "",
        trekking: row.trekking ?? "",
        culture: row.culture ?? "",
        wildlife: row.wildlife ?? "",
      },
      seo: seoOf(row),
    },
    `destination ${row.slug}`
  );
  return { value, slug: row.slug, status: row.status, deleted: !!row.deletedAt };
}

export async function loadGuide(id: string): Promise<Loaded<GuideForm>> {
  const [row] = await getDb().select().from(guides).where(eq(guides.id, id));
  if (!row) return null;
  // A stored draft may lack a name, which the schema only requires for publishing.
  const value = load(
    guideFormSchema,
    {
      name: row.name ?? "",
      role: row.role ?? "",
      status: row.status === "published" ? "published" : "draft",
      photoId: row.photoId,
      bio: row.bio ?? "",
      experienceYears: row.experienceYears,
      specialisations: row.specialisations,
      languages: row.languages,
      certifications: row.certifications,
    },
    `guide ${row.slug}`
  );
  return { value, slug: row.slug, status: row.status, deleted: !!row.deletedAt };
}

export async function loadCategory(id: string): Promise<Loaded<CategoryForm>> {
  const [row] = await getDb().select().from(journalCategories).where(eq(journalCategories.id, id));
  if (!row) return null;
  const value = load(categoryFormSchema, { name: row.name, slug: row.slug }, `category ${row.slug}`);
  return { value, slug: row.slug, status: "published", deleted: false };
}

export async function loadPost(id: string): Promise<Loaded<PostForm>> {
  const [row] = await getDb().select().from(journalPosts).where(eq(journalPosts.id, id));
  if (!row) return null;
  // A scheduled post whose time has come is live, so the form says Published.
  const live = row.status === "scheduled" && !!row.publishedAt && row.publishedAt.getTime() <= Date.now();
  const status = live ? "published" : row.status;
  const value = load(
    postFormSchema,
    {
      title: row.title,
      slug: row.slug,
      status,
      publishedAt: row.publishedAt?.toISOString() ?? "",
      categoryId: row.categoryId,
      authorName: row.authorName ?? "",
      excerpt: row.excerpt ?? "",
      coverImageId: row.coverImageId,
      body: row.body ?? undefined,
      seo: seoOf(row),
    },
    `journal post ${row.slug}`
  );
  return { value, slug: row.slug, status, deleted: !!row.deletedAt };
}
