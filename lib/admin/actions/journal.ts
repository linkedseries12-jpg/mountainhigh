"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { journalPosts } from "@/db/schema";
import { requireOwner } from "@/lib/auth/require-owner";
import { tags } from "@/lib/content/tags";
import { wordCount } from "@/lib/rich-text/text";
import { FOREIGN_KEY_VIOLATION, missingImages, pgCode, UNIQUE_VIOLATION } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { invalid, type SaveResult } from "@/lib/admin/form/types";
import { postFormSchema, slugify } from "@/lib/admin/schemas";

const postSpec = buildSpec(postFormSchema);

/**
 * Creates a journal post (id null) or saves one. Publishing without a date
 * stamps it with the current time; a scheduled post goes live by itself when
 * its date passes (the public journal checks the date on every refresh).
 */
export async function savePost(id: string | null, input: unknown): Promise<SaveResult> {
  await requireOwner();
  if (id !== null && !z.uuid().safeParse(id).success) return { ok: false, message: "That post doesn't exist." };

  const parsed = postFormSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const missing = await missingImages(postSpec, parsed.data);
  if (missing) return missing;

  const v = { ...parsed.data };
  v.slug = v.slug || slugify(v.title) || `post-${crypto.randomUUID().slice(0, 8)}`;
  if (v.status === "published" && !v.publishedAt) v.publishedAt = new Date().toISOString();
  const db = getDb();

  if (id) {
    const [existing] = await db.select({ deletedAt: journalPosts.deletedAt }).from(journalPosts).where(eq(journalPosts.id, id));
    if (!existing) return { ok: false, message: "That post doesn't exist any more." };
    if (existing.deletedAt) return { ok: false, message: "This post is in the Trash. Restore it before editing." };
  }

  const columns = {
    slug: v.slug,
    title: v.title,
    status: v.status,
    publishedAt: v.publishedAt ? new Date(v.publishedAt) : null,
    categoryId: v.categoryId,
    authorName: v.authorName || null,
    excerpt: v.excerpt || null,
    coverImageId: v.coverImageId,
    body: v.body,
    wordCount: wordCount(v.body),
    seoTitle: v.seo.seoTitle || null,
    seoDescription: v.seo.seoDescription || null,
    ogImageId: v.seo.ogImageId,
  };

  let newId: string | null = null;
  try {
    if (id) {
      await db.update(journalPosts).set(columns).where(eq(journalPosts.id, id));
    } else {
      const [row] = await db.insert(journalPosts).values(columns).returning({ id: journalPosts.id });
      newId = row.id;
    }
  } catch (error) {
    const code = pgCode(error);
    if (code === UNIQUE_VIOLATION) {
      return {
        ok: false,
        message: "That web address is taken.",
        fieldErrors: { slug: "Another post already uses this web address. Check the Trash too." },
      };
    }
    if (code === FOREIGN_KEY_VIOLATION) {
      return {
        ok: false,
        message: "Some fields need attention.",
        fieldErrors: { categoryId: "That category was deleted. Choose another one." },
      };
    }
    throw error;
  }

  updateTag(tags.journal);
  const verb = v.status === "scheduled" ? "scheduled" : v.status === "published" ? "published" : "saved as a draft";
  return newId
    ? { ok: true, message: `“${v.title}” ${verb}.`, value: v, redirect: `/admin/journal/${newId}` }
    : { ok: true, message: `“${v.title}” ${verb}.`, value: v };
}
