"use server";

import { eq, max } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { destinations } from "@/db/schema";
import { requireOwner } from "@/lib/auth/require-owner";
import { tags } from "@/lib/content/tags";
import { missingImages, pgCode, UNIQUE_VIOLATION } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { invalid, type SaveResult } from "@/lib/admin/form/types";
import { destinationFormSchema, slugify } from "@/lib/admin/schemas";

const destinationSpec = buildSpec(destinationFormSchema);

/** Creates a destination (id null) or saves an existing one. */
export async function saveDestination(id: string | null, input: unknown): Promise<SaveResult> {
  await requireOwner();
  if (id !== null && !z.uuid().safeParse(id).success) return { ok: false, message: "That destination doesn't exist." };

  const parsed = destinationFormSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const missing = await missingImages(destinationSpec, parsed.data);
  if (missing) return missing;

  const v = { ...parsed.data };
  v.slug = v.slug || slugify(v.name) || `destination-${crypto.randomUUID().slice(0, 8)}`;
  const db = getDb();

  if (id) {
    const [existing] = await db.select({ deletedAt: destinations.deletedAt }).from(destinations).where(eq(destinations.id, id));
    if (!existing) return { ok: false, message: "That destination doesn't exist any more." };
    if (existing.deletedAt) return { ok: false, message: "This destination is in the Trash. Restore it before editing." };
  }

  const columns = {
    slug: v.slug,
    name: v.name,
    status: v.status,
    region: v.region || null,
    tagline: v.tagline || null,
    heroImageId: v.heroImageId,
    intro: v.intro || null,
    landscape: v.sections.landscape || null,
    trekking: v.sections.trekking || null,
    culture: v.sections.culture || null,
    wildlife: v.sections.wildlife || null,
    seoTitle: v.seo.seoTitle || null,
    seoDescription: v.seo.seoDescription || null,
    ogImageId: v.seo.ogImageId,
  };

  let newId: string | null = null;
  try {
    if (id) {
      await db.update(destinations).set(columns).where(eq(destinations.id, id));
    } else {
      const [{ top }] = await db.select({ top: max(destinations.sortOrder) }).from(destinations);
      const [row] = await db
        .insert(destinations)
        .values({ ...columns, sortOrder: (top ?? 0) + 1 })
        .returning({ id: destinations.id });
      newId = row.id;
    }
  } catch (error) {
    if (pgCode(error) === UNIQUE_VIOLATION) {
      return {
        ok: false,
        message: "That web address is taken.",
        fieldErrors: { slug: "Another destination already uses this web address. Check the Trash too." },
      };
    }
    throw error;
  }

  updateTag(tags.destinations);
  return newId
    ? { ok: true, message: `${v.name} created.`, value: v, redirect: `/admin/destinations/${newId}` }
    : { ok: true, message: `${v.name} saved.`, value: v };
}
