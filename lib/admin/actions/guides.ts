"use server";

import { eq, max } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { guides } from "@/db/schema";
import { requireOwner } from "@/lib/auth/require-owner";
import { tags } from "@/lib/content/tags";
import { missingImages } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { invalid, type SaveResult } from "@/lib/admin/form/types";
import { guideFormSchema, slugify } from "@/lib/admin/schemas";

const guideSpec = buildSpec(guideFormSchema);

/** Creates a guide (id null) or saves an existing one. Guides have no page of their own. */
export async function saveGuide(id: string | null, input: unknown): Promise<SaveResult> {
  await requireOwner();
  if (id !== null && !z.uuid().safeParse(id).success) return { ok: false, message: "That guide doesn't exist." };

  const parsed = guideFormSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const missing = await missingImages(guideSpec, parsed.data);
  if (missing) return missing;

  const v = parsed.data;
  const db = getDb();
  const columns = {
    name: v.name || null,
    role: v.role || null,
    status: v.status,
    photoId: v.photoId,
    bio: v.bio || null,
    experienceYears: v.experienceYears,
    specialisations: v.specialisations,
    languages: v.languages,
    certifications: v.certifications,
  };
  const label = v.name || "The guide";

  if (id) {
    const [existing] = await db.select({ deletedAt: guides.deletedAt }).from(guides).where(eq(guides.id, id));
    if (!existing) return { ok: false, message: "That guide doesn't exist any more." };
    if (existing.deletedAt) return { ok: false, message: "This guide is in the Trash. Restore them before editing." };
    await db.update(guides).set(columns).where(eq(guides.id, id));
    updateTag(tags.guides);
    return { ok: true, message: `${label} saved.`, value: v };
  }

  // The slug is only an internal key, so a random suffix keeps it unique.
  const slug = `${slugify(v.name) || "guide"}-${crypto.randomUUID().slice(0, 6)}`;
  const [{ top }] = await db.select({ top: max(guides.sortOrder) }).from(guides);
  const [row] = await db
    .insert(guides)
    .values({ ...columns, slug, sortOrder: (top ?? 0) + 1 })
    .returning({ id: guides.id });
  updateTag(tags.guides);
  return { ok: true, message: `${label} added.`, value: v, redirect: `/admin/guides/${row.id}` };
}
