"use server";

import { and, eq, max, notInArray, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { updateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { pages, trekDestinations, trekFaqs, trekItineraryDays, treks } from "@/db/schema";
import { requireOwner } from "@/lib/auth/require-owner";
import { homePageSchema } from "@/lib/content/schemas/pages";
import { tags } from "@/lib/content/tags";
import { FOREIGN_KEY_VIOLATION, missingImages, pgCode, UNIQUE_VIOLATION } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { invalid, type SaveResult } from "@/lib/admin/form/types";
import { slugify, trekFormSchema } from "@/lib/admin/schemas";

const trekSpec = buildSpec(trekFormSchema);
const FEATURED_MAX = 12;

/** Creates a trek (id null) or saves an existing one, with its days, FAQs and destinations. */
export async function saveTrek(id: string | null, input: unknown): Promise<SaveResult> {
  await requireOwner();
  if (id !== null && !z.uuid().safeParse(id).success) return { ok: false, message: "That trek doesn't exist." };

  const parsed = trekFormSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const missing = await missingImages(trekSpec, parsed.data);
  if (missing) return missing;

  const v = { ...parsed.data };
  v.slug = v.slug || slugify(v.title) || `trek-${crypto.randomUUID().slice(0, 8)}`;
  const db = getDb();

  if (id) {
    const [existing] = await db.select({ deletedAt: treks.deletedAt }).from(treks).where(eq(treks.id, id));
    if (!existing) return { ok: false, message: "That trek doesn't exist any more." };
    if (existing.deletedAt) return { ok: false, message: "This trek is in the Trash. Restore it before editing." };
  }
  const trekId = id ?? crypto.randomUUID();

  // The home page carousel is the one list of featured treks.
  const [homeRow] = await db.select({ data: pages.data }).from(pages).where(eq(pages.key, "home"));
  const home = homePageSchema.parse(homeRow?.data ?? {});
  const featuredIds = home.featured.trekIds;
  const isFeatured = featuredIds.includes(trekId);
  let nextFeatured: string[] | null = null;
  if (v.featured && !isFeatured) {
    if (featuredIds.length >= FEATURED_MAX) {
      return { ok: false, message: "The home page carousel is full.", fieldErrors: { featured: `The carousel holds up to ${FEATURED_MAX} treks. Remove one in Pages → Home first.` } };
    }
    nextFeatured = [...featuredIds, trekId];
  } else if (!v.featured && isFeatured) {
    nextFeatured = featuredIds.filter((t) => t !== trekId);
  }

  const columns = {
    slug: v.slug,
    title: v.title,
    status: v.status,
    destinationId: v.destinationId,
    locationLabel: v.locationLabel || null,
    summary: v.summary || null,
    description: v.description,
    coverImageId: v.coverImageId,
    difficulty: v.facts.difficulty,
    durationDays: v.facts.durationDays,
    maxAltitudeM: v.facts.maxAltitudeM,
    bestMonths: v.facts.bestMonths,
    priceFromInr: v.facts.priceFromInr,
    groupSize: v.facts.groupSize || null,
    route: v.details.route || null,
    accommodation: v.details.accommodation || null,
    meals: v.details.meals || null,
    preparation: v.details.preparation || null,
    safety: v.details.safety || null,
    inclusions: v.details.inclusions,
    exclusions: v.details.exclusions,
    seoTitle: v.seo.seoTitle || null,
    seoDescription: v.seo.seoDescription || null,
    ogImageId: v.seo.ogImageId,
  };

  const extra = Array.from(new Set(v.alsoShowOn)).filter((d) => d !== v.destinationId);
  let sortOrder = 0;
  if (!id) {
    const [{ top }] = await db.select({ top: max(treks.sortOrder) }).from(treks);
    sortOrder = (top ?? 0) + 1;
  }

  try {
    await db.batch([
      id
        ? db.update(treks).set(columns).where(eq(treks.id, trekId))
        : db.insert(treks).values({ id: trekId, sortOrder, ...columns }),
      db.delete(trekItineraryDays).where(eq(trekItineraryDays.trekId, trekId)),
      ...(v.itinerary.days.length
        ? [
            db.insert(trekItineraryDays).values(
              v.itinerary.days.map((d, i) => ({
                trekId,
                dayNumber: d.dayNumber,
                title: d.title,
                description: d.description || null,
                distanceKm: d.distanceKm == null ? null : String(d.distanceKm),
                altitudeM: d.altitudeM,
                sortOrder: i,
              }))
            ),
          ]
        : []),
      db.delete(trekFaqs).where(eq(trekFaqs.trekId, trekId)),
      ...(v.faqs.items.length
        ? [db.insert(trekFaqs).values(v.faqs.items.map((f, i) => ({ trekId, question: f.question, answer: f.answer, sortOrder: i })))]
        : []),
      // Destinations it stays on keep their place in those lists; new ones join at the end.
      db
        .delete(trekDestinations)
        .where(and(eq(trekDestinations.trekId, trekId), extra.length ? notInArray(trekDestinations.destinationId, extra) : undefined)),
      ...(extra.length
        ? [
            db
              .insert(trekDestinations)
              .values(
                extra.map((destinationId) => ({
                  trekId,
                  destinationId,
                  sortOrder: sql`(select coalesce(max(${trekDestinations.sortOrder}), 0) + 1 from ${trekDestinations} where ${trekDestinations.destinationId} = ${destinationId})`,
                }))
              )
              .onConflictDoNothing(),
          ]
        : []),
      ...(nextFeatured
        ? [
            db
              .insert(pages)
              .values({ key: "home", data: { ...home, featured: { ...home.featured, trekIds: nextFeatured } } })
              .onConflictDoUpdate({
                target: pages.key,
                set: { data: { ...home, featured: { ...home.featured, trekIds: nextFeatured } } },
              }),
          ]
        : []),
    ] as [BatchItem<"pg">, ...BatchItem<"pg">[]]);
  } catch (error) {
    const code = pgCode(error);
    if (code === UNIQUE_VIOLATION) {
      return {
        ok: false,
        message: "That web address is taken.",
        fieldErrors: { slug: "Another trek already uses this web address. Check the Trash too." },
      };
    }
    if (code === FOREIGN_KEY_VIOLATION) {
      return { ok: false, message: "A destination you picked was deleted. Reload the page and try again." };
    }
    throw error;
  }

  updateTag(tags.treks);
  if (nextFeatured) updateTag(tags.page("home"));
  return id
    ? { ok: true, message: `${v.title} saved.`, value: v }
    : { ok: true, message: `${v.title} created.`, value: v, redirect: `/admin/treks/${trekId}` };
}
