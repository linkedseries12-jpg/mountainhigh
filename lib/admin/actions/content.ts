"use server";

import { and, eq, isNotNull, isNull } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { updateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { destinations, guides, journalCategories, treks } from "@/db/schema";
import { requireOwner } from "@/lib/auth/require-owner";
import { tags } from "@/lib/content/tags";
import { purgeExpiredTrash } from "@/lib/admin/data";
import type { SaveResult } from "@/lib/admin/form/types";

// Ordering, the Trash and permanent deletes, shared by the content types.
// Journal categories can be reordered but skip the Trash (they're deleted
// directly, in ./categories.ts).

const trashable = { trek: treks, destination: destinations, guide: guides } as const;
const sortable = { ...trashable, category: journalCategories } as const;

const tagFor = {
  trek: tags.treks,
  destination: tags.destinations,
  guide: tags.guides,
  category: tags.journal,
} as const;

const nouns = { trek: "Trek", destination: "Destination", guide: "Guide", category: "Category" } as const;

const sortableType = z.enum(["trek", "destination", "guide", "category"]);
const trashableType = z.enum(["trek", "destination", "guide"]);
const id = z.uuid();

/** Saves a new order: `ids` in the order they should appear. */
export async function reorder(type: string, ids: unknown): Promise<SaveResult> {
  await requireOwner();
  const t = sortableType.safeParse(type);
  const list = z.array(id).min(1).max(500).safeParse(ids);
  if (!t.success || !list.success) return { ok: false, message: "Couldn't save the new order." };
  const table = sortable[t.data];
  const db = getDb();
  await db.batch(
    list.data.map((rowId, i) => db.update(table).set({ sortOrder: i }).where(eq(table.id, rowId))) as unknown as [
      BatchItem<"pg">,
      ...BatchItem<"pg">[],
    ]
  );
  updateTag(tagFor[t.data]);
  return { ok: true, message: "Order saved." };
}

export async function moveToTrash(type: string, rowId: string): Promise<SaveResult> {
  await requireOwner();
  const t = trashableType.safeParse(type);
  if (!t.success || !id.safeParse(rowId).success) return { ok: false, message: "That item doesn't exist." };
  const table = trashable[t.data];
  const moved = await getDb()
    .update(table)
    .set({ deletedAt: new Date() })
    .where(and(eq(table.id, rowId), isNull(table.deletedAt)))
    .returning({ id: table.id });
  if (!moved.length) return { ok: false, message: "That item is already in the Trash." };
  await purgeExpiredTrash();
  updateTag(tagFor[t.data]);
  return { ok: true, message: `${nouns[t.data]} moved to the Trash. You can restore it for 30 days.` };
}

export async function restoreFromTrash(type: string, rowId: string): Promise<SaveResult> {
  await requireOwner();
  const t = trashableType.safeParse(type);
  if (!t.success || !id.safeParse(rowId).success) return { ok: false, message: "That item doesn't exist." };
  const table = trashable[t.data];
  const restored = await getDb()
    .update(table)
    .set({ deletedAt: null })
    .where(and(eq(table.id, rowId), isNotNull(table.deletedAt)))
    .returning({ id: table.id });
  if (!restored.length) return { ok: false, message: "That item isn't in the Trash any more." };
  updateTag(tagFor[t.data]);
  return { ok: true, message: `${nouns[t.data]} restored.` };
}

/** Deletes an item that is already in the Trash, for good. */
export async function deleteForever(type: string, rowId: string): Promise<SaveResult> {
  await requireOwner();
  const t = trashableType.safeParse(type);
  if (!t.success || !id.safeParse(rowId).success) return { ok: false, message: "That item doesn't exist." };
  const table = trashable[t.data];
  const deleted = await getDb()
    .delete(table)
    .where(and(eq(table.id, rowId), isNotNull(table.deletedAt)))
    .returning({ id: table.id });
  if (!deleted.length) return { ok: false, message: "Only items in the Trash can be deleted for good." };
  updateTag(tagFor[t.data]);
  return { ok: true, message: `${nouns[t.data]} deleted for good.` };
}
