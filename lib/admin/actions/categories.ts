"use server";

import { eq, max } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { journalCategories } from "@/db/schema";
import { requireOwner } from "@/lib/auth/require-owner";
import { tags } from "@/lib/content/tags";
import { pgCode, UNIQUE_VIOLATION } from "@/lib/admin/data";
import { invalid, type SaveResult } from "@/lib/admin/form/types";
import { categoryFormSchema, slugify } from "@/lib/admin/schemas";

/** Creates a journal category (id null) or renames an existing one. */
export async function saveCategory(id: string | null, input: unknown): Promise<SaveResult> {
  await requireOwner();
  if (id !== null && !z.uuid().safeParse(id).success) return { ok: false, message: "That category doesn't exist." };

  const parsed = categoryFormSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const v = { ...parsed.data };
  v.slug = v.slug || slugify(v.name) || `category-${crypto.randomUUID().slice(0, 6)}`;
  const db = getDb();

  let newId: string | null = null;
  try {
    if (id) {
      const updated = await db
        .update(journalCategories)
        .set({ name: v.name, slug: v.slug })
        .where(eq(journalCategories.id, id))
        .returning({ id: journalCategories.id });
      if (!updated.length) return { ok: false, message: "That category doesn't exist any more." };
    } else {
      const [{ top }] = await db.select({ top: max(journalCategories.sortOrder) }).from(journalCategories);
      const [row] = await db
        .insert(journalCategories)
        .values({ name: v.name, slug: v.slug, sortOrder: (top ?? 0) + 1 })
        .returning({ id: journalCategories.id });
      newId = row.id;
    }
  } catch (error) {
    if (pgCode(error) === UNIQUE_VIOLATION) {
      return {
        ok: false,
        message: "That name or web address is taken.",
        fieldErrors: { name: "Another category already has this name or web address." },
      };
    }
    throw error;
  }

  updateTag(tags.journal);
  return newId
    ? { ok: true, message: `${v.name} created.`, value: v, redirect: "/admin/categories" }
    : { ok: true, message: `${v.name} saved.`, value: v };
}

/** Deletes a category for good. Its posts stay, without a category. */
export async function deleteCategory(id: string): Promise<SaveResult> {
  await requireOwner();
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "That category doesn't exist." };
  const deleted = await getDb()
    .delete(journalCategories)
    .where(eq(journalCategories.id, id))
    .returning({ name: journalCategories.name });
  if (!deleted.length) return { ok: false, message: "That category was already deleted." };
  updateTag(tags.journal);
  return { ok: true, message: `${deleted[0].name} deleted.`, redirect: "/admin/categories" };
}
