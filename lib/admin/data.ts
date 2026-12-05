import "server-only";

import { and, asc, desc, eq, inArray, isNotNull, isNull, lt, sql } from "drizzle-orm";
import { del } from "@vercel/blob";
import { getDb } from "@/db";
import { destinations, guides, journalCategories, journalPosts, media, treks } from "@/db/schema";
import type { Option, FieldSpec } from "./form/spec";
import { imageRefs } from "./form/spec";
import { usedMediaIds } from "@/lib/media/usage";
import type { MediaOption, SaveResult } from "./form/types";

// Reads for the admin. None of this is cached: the owner always sees the
// database as it is. Every admin page and action calls requireOwner() or
// ownerOrLogin() before it reaches these.

export async function listMediaOptions(): Promise<MediaOption[]> {
  return getDb()
    .select({ id: media.id, url: media.url, alt: media.alt, width: media.width, height: media.height })
    .from(media)
    .where(isNull(media.deletedAt))
    .orderBy(desc(media.createdAt));
}

export type LibraryItem = MediaOption & {
  size: number;
  contentType: string;
  /** ISO date. */
  createdAt: string;
  /** Whether anything on the site uses it. */
  used: boolean;
};

/** Every image in the library (not the Trash), newest first. */
export async function listMediaLibrary(): Promise<LibraryItem[]> {
  const [rows, used] = await Promise.all([
    getDb()
      .select({
        id: media.id,
        url: media.url,
        alt: media.alt,
        width: media.width,
        height: media.height,
        size: media.size,
        contentType: media.contentType,
        createdAt: media.createdAt,
      })
      .from(media)
      .where(isNull(media.deletedAt))
      .orderBy(desc(media.createdAt)),
    usedMediaIds(),
  ]);
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), used: used.has(r.id) }));
}

/**
 * Field errors for any image that isn't in the library (or is in the Trash)
 * or has no description yet, or null when all are fine.
 */
export async function missingImages(spec: FieldSpec, value: unknown): Promise<SaveResult | null> {
  const refs = imageRefs(spec, value);
  if (!refs.length) return null;
  const ids = Array.from(new Set(refs.map((r) => r.id)));
  const rows = await getDb()
    .select({ id: media.id, alt: media.alt })
    .from(media)
    .where(and(inArray(media.id, ids), isNull(media.deletedAt)));
  const alt = new Map(rows.map((r) => [r.id, r.alt.trim()]));
  const problem = (imageId: string) =>
    !alt.has(imageId)
      ? "This image has been deleted. Choose another one."
      : !alt.get(imageId)
        ? "This image needs a description first. Add one in the image picker or in Media."
        : null;
  const errors: Record<string, string> = {};
  for (const r of refs) {
    const message = problem(r.id);
    // A text with several images shows the first problem.
    if (message && !(r.path in errors)) errors[r.path] = message;
  }
  return Object.keys(errors).length ? { ok: false, message: "Some fields need attention.", fieldErrors: errors } : null;
}

/** The Postgres error code behind a failed query (Drizzle wraps the driver's error). */
export function pgCode(error: unknown): string | undefined {
  for (let e = error as { code?: unknown; cause?: unknown } | undefined; e; e = e.cause as typeof e) {
    if (typeof e.code === "string" && /^[0-9A-Z]{5}$/.test(e.code)) return e.code;
  }
  return undefined;
}

export const UNIQUE_VIOLATION = "23505";
export const FOREIGN_KEY_VIOLATION = "23503";

// ------------------------------------------------------------- choice lists

const draftNote = (status: string) => (status === "published" ? "" : " (draft)");

export async function destinationOptions(): Promise<Option[]> {
  const rows = await getDb()
    .select({ id: destinations.id, name: destinations.name, status: destinations.status })
    .from(destinations)
    .where(isNull(destinations.deletedAt))
    .orderBy(asc(destinations.sortOrder), asc(destinations.name));
  return rows.map((r) => ({ value: r.id, label: r.name + draftNote(r.status) }));
}

export async function categoryOptions(): Promise<Option[]> {
  const rows = await getDb()
    .select({ id: journalCategories.id, name: journalCategories.name })
    .from(journalCategories)
    .orderBy(asc(journalCategories.sortOrder), asc(journalCategories.name));
  return rows.map((r) => ({ value: r.id, label: r.name }));
}

export async function trekOptions(): Promise<Option[]> {
  const rows = await getDb()
    .select({ id: treks.id, title: treks.title, status: treks.status })
    .from(treks)
    .where(isNull(treks.deletedAt))
    .orderBy(asc(treks.sortOrder), asc(treks.title));
  return rows.map((r) => ({ value: r.id, label: r.title + draftNote(r.status) }));
}

// ------------------------------------------------------------------ lists

export type ListRow = {
  id: string;
  title: string;
  subtitle?: string;
  status?: "draft" | "published" | "scheduled";
  /** Public address, shown when the item is published. */
  publicPath?: string;
};

export async function listTrekRows(): Promise<ListRow[]> {
  const rows = await getDb()
    .select({
      id: treks.id,
      title: treks.title,
      slug: treks.slug,
      status: treks.status,
      location: treks.locationLabel,
      destination: destinations.name,
    })
    .from(treks)
    .leftJoin(destinations, eq(destinations.id, treks.destinationId))
    .where(isNull(treks.deletedAt))
    .orderBy(asc(treks.sortOrder), asc(treks.title));
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    subtitle: r.destination ?? r.location ?? undefined,
    status: r.status,
    publicPath: `/treks/${r.slug}`,
  }));
}

export async function listDestinationRows(): Promise<ListRow[]> {
  const rows = await getDb()
    .select({
      id: destinations.id,
      name: destinations.name,
      slug: destinations.slug,
      status: destinations.status,
      region: destinations.region,
    })
    .from(destinations)
    .where(isNull(destinations.deletedAt))
    .orderBy(asc(destinations.sortOrder), asc(destinations.name));
  return rows.map((r) => ({
    id: r.id,
    title: r.name,
    subtitle: r.region ?? undefined,
    status: r.status,
    publicPath: `/destinations/${r.slug}`,
  }));
}

export async function listGuideRows(): Promise<ListRow[]> {
  const rows = await getDb()
    .select({ id: guides.id, name: guides.name, role: guides.role, status: guides.status })
    .from(guides)
    .where(isNull(guides.deletedAt))
    .orderBy(asc(guides.sortOrder), asc(guides.createdAt));
  return rows.map((r) => ({
    id: r.id,
    title: r.name || "Unnamed guide",
    subtitle: r.role ?? undefined,
    status: r.status,
    publicPath: "/guides",
  }));
}

export async function listCategoryRows(): Promise<ListRow[]> {
  const rows = await getDb()
    .select({
      id: journalCategories.id,
      name: journalCategories.name,
      posts: sql<number>`(select count(*)::int from ${journalPosts} where ${journalPosts.categoryId} = ${journalCategories.id} and ${journalPosts.deletedAt} is null)`,
    })
    .from(journalCategories)
    .orderBy(asc(journalCategories.sortOrder), asc(journalCategories.name));
  return rows.map((r) => ({ id: r.id, title: r.name, subtitle: `${r.posts} ${r.posts === 1 ? "post" : "posts"}` }));
}

const day = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
// Scheduled posts show the hour they go live too.
const dayTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export type PostRow = ListRow & { publishedAt: Date | null };

/** Journal posts, newest first; drafts without a date come first. */
export async function listPostRows(): Promise<PostRow[]> {
  const rows = await getDb()
    .select({
      id: journalPosts.id,
      title: journalPosts.title,
      slug: journalPosts.slug,
      status: journalPosts.status,
      publishedAt: journalPosts.publishedAt,
      category: journalCategories.name,
    })
    .from(journalPosts)
    .leftJoin(journalCategories, eq(journalCategories.id, journalPosts.categoryId))
    .where(isNull(journalPosts.deletedAt))
    .orderBy(sql`${journalPosts.publishedAt} desc nulls first`, desc(journalPosts.createdAt));
  const now = Date.now();
  return rows.map((r) => {
    // A scheduled post whose time has come is live.
    const status = r.status === "scheduled" && r.publishedAt && r.publishedAt.getTime() <= now ? "published" : r.status;
    const timing = !r.publishedAt
      ? null
      : status === "scheduled"
        ? `Goes live ${dayTime.format(r.publishedAt)}`
        : status === "published"
          ? day.format(r.publishedAt)
          : null;
    return {
      id: r.id,
      title: r.title,
      subtitle: [r.category, timing].filter(Boolean).join(" · ") || undefined,
      status,
      publicPath: `/journal/${r.slug}`,
      publishedAt: r.publishedAt,
    };
  });
}

// ------------------------------------------------------------------ trash

export const TRASH_DAYS = 30;

export type TrashRow = {
  type: "trek" | "destination" | "guide" | "post" | "media";
  id: string;
  title: string;
  /** A small preview, for images. */
  thumb?: string;
  deletedAt: Date;
  /** Whole days until it is deleted for good. */
  daysLeft: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export async function listTrash(): Promise<TrashRow[]> {
  const db = getDb();
  const [t, d, g, p, m] = await Promise.all([
    db.select({ id: treks.id, title: treks.title, deletedAt: treks.deletedAt }).from(treks).where(isNotNull(treks.deletedAt)),
    db
      .select({ id: destinations.id, title: destinations.name, deletedAt: destinations.deletedAt })
      .from(destinations)
      .where(isNotNull(destinations.deletedAt)),
    db.select({ id: guides.id, title: guides.name, deletedAt: guides.deletedAt }).from(guides).where(isNotNull(guides.deletedAt)),
    db
      .select({ id: journalPosts.id, title: journalPosts.title, deletedAt: journalPosts.deletedAt })
      .from(journalPosts)
      .where(isNotNull(journalPosts.deletedAt)),
    db
      .select({ id: media.id, title: media.alt, url: media.url, deletedAt: media.deletedAt })
      .from(media)
      .where(isNotNull(media.deletedAt)),
  ]);
  const now = Date.now();
  const daysLeft = (at: Date) => Math.max(0, Math.ceil((at.getTime() + TRASH_DAYS * DAY_MS - now) / DAY_MS));
  return [
    ...t.map((r) => ({ type: "trek" as const, id: r.id, title: r.title, deletedAt: r.deletedAt! })),
    ...d.map((r) => ({ type: "destination" as const, id: r.id, title: r.title, deletedAt: r.deletedAt! })),
    ...g.map((r) => ({ type: "guide" as const, id: r.id, title: r.title || "Unnamed guide", deletedAt: r.deletedAt! })),
    ...p.map((r) => ({ type: "post" as const, id: r.id, title: r.title, deletedAt: r.deletedAt! })),
    ...m.map((r) => ({
      type: "media" as const,
      id: r.id,
      title: r.title || "Image without a description",
      thumb: r.url,
      deletedAt: r.deletedAt!,
    })),
  ]
    .map((r) => ({ ...r, daysLeft: daysLeft(r.deletedAt) }))
    .sort((a, b) => b.deletedAt.getTime() - a.deletedAt.getTime());
}

/** Deletes for good anything that has been in the Trash longer than TRASH_DAYS. */
export async function purgeExpiredTrash(): Promise<void> {
  const cutoff = new Date(Date.now() - TRASH_DAYS * DAY_MS);
  const db = getDb();
  const [, , , , images] = await db.batch([
    db.delete(treks).where(lt(treks.deletedAt, cutoff)),
    db.delete(destinations).where(lt(destinations.deletedAt, cutoff)),
    db.delete(guides).where(lt(guides.deletedAt, cutoff)),
    db.delete(journalPosts).where(lt(journalPosts.deletedAt, cutoff)),
    db.delete(media).where(lt(media.deletedAt, cutoff)).returning({ url: media.url }),
  ]);
  // The rows are gone; now the files. A file that can't be deleted is only
  // wasted space, so a failure is logged rather than undoing the purge.
  await Promise.all(
    images.map((img) => del(img.url).catch((error) => console.error("[media] couldn't delete blob", img.url, error)))
  );
}
