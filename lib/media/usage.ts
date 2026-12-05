import "server-only";

import { eq, or, sql, type AnyColumn } from "drizzle-orm";
import { getDb } from "@/db";
import {
  destinationImages,
  destinations,
  guides,
  journalPosts,
  pages,
  siteSettings,
  trekImages,
  treks,
} from "@/db/schema";
import { pageInfo } from "@/lib/admin/page-forms";
import type { PageKey } from "@/lib/content/schemas/pages";

// Where an image is used. Images are referenced two ways: id columns (cover
// photos, sharing images, galleries) and ids stored inside JSON (page and
// settings data, journal bodies). Both are checked before an image can be
// moved to the Trash, so nothing on the site is left pointing at it.

export type MediaUse = { label: string; href: string; inTrash?: boolean };

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;

const mentions = (column: AnyColumn, id: string) => sql<boolean>`${column}::text like ${`%"${id}"%`}`;

/** Every place one image is used, with a link to the form that uses it. */
export async function findMediaUsage(id: string): Promise<MediaUse[]> {
  const db = getDb();
  const [t, d, g, p, pg, s, tg, dg] = await Promise.all([
    db
      .select({ id: treks.id, title: treks.title, deletedAt: treks.deletedAt })
      .from(treks)
      .where(or(eq(treks.coverImageId, id), eq(treks.ogImageId, id))),
    db
      .select({ id: destinations.id, title: destinations.name, deletedAt: destinations.deletedAt })
      .from(destinations)
      .where(or(eq(destinations.heroImageId, id), eq(destinations.ogImageId, id))),
    db
      .select({ id: guides.id, title: guides.name, deletedAt: guides.deletedAt })
      .from(guides)
      .where(eq(guides.photoId, id)),
    db
      .select({ id: journalPosts.id, title: journalPosts.title, deletedAt: journalPosts.deletedAt })
      .from(journalPosts)
      .where(
        or(eq(journalPosts.coverImageId, id), eq(journalPosts.ogImageId, id), mentions(journalPosts.body, id))
      ),
    db
      .select({ key: pages.key })
      .from(pages)
      .where(or(eq(pages.ogImageId, id), mentions(pages.data, id))),
    db.select({ id: siteSettings.id }).from(siteSettings).where(mentions(siteSettings.data, id)),
    db
      .select({ id: treks.id, title: treks.title, deletedAt: treks.deletedAt })
      .from(trekImages)
      .innerJoin(treks, eq(treks.id, trekImages.trekId))
      .where(eq(trekImages.mediaId, id)),
    db
      .select({ id: destinations.id, title: destinations.name, deletedAt: destinations.deletedAt })
      .from(destinationImages)
      .innerJoin(destinations, eq(destinations.id, destinationImages.destinationId))
      .where(eq(destinationImages.mediaId, id)),
  ]);

  const uses: MediaUse[] = [
    ...s.map(() => ({ label: "Settings", href: "/admin/settings" })),
    ...pg.map((r) => ({ label: `${pageInfo[r.key as PageKey]?.title ?? r.key} page`, href: `/admin/pages/${r.key}` })),
    ...[...t, ...tg].map((r) => ({ label: `Trek: ${r.title}`, href: `/admin/treks/${r.id}`, inTrash: !!r.deletedAt })),
    ...[...d, ...dg].map((r) => ({
      label: `Destination: ${r.title}`,
      href: `/admin/destinations/${r.id}`,
      inTrash: !!r.deletedAt,
    })),
    ...g.map((r) => ({ label: `Guide: ${r.title || "Unnamed guide"}`, href: `/admin/guides/${r.id}`, inTrash: !!r.deletedAt })),
    ...p.map((r) => ({ label: `Journal: ${r.title}`, href: `/admin/journal/${r.id}`, inTrash: !!r.deletedAt })),
  ];
  // A trek that uses the image as cover and in its gallery is listed once.
  return uses.filter((u, i) => uses.findIndex((o) => o.href === u.href) === i);
}

/** The ids of every image used anywhere, for the library's "Not used" filter. */
export async function usedMediaIds(): Promise<Set<string>> {
  const db = getDb();
  const [t, d, g, p, pg, s, tg, dg] = await Promise.all([
    db.select({ a: treks.coverImageId, b: treks.ogImageId }).from(treks),
    db.select({ a: destinations.heroImageId, b: destinations.ogImageId }).from(destinations),
    db.select({ a: guides.photoId }).from(guides),
    db
      .select({ a: journalPosts.coverImageId, b: journalPosts.ogImageId, body: sql<string>`${journalPosts.body}::text` })
      .from(journalPosts),
    db.select({ b: pages.ogImageId, data: sql<string>`${pages.data}::text` }).from(pages),
    db.select({ data: sql<string>`${siteSettings.data}::text` }).from(siteSettings),
    db.select({ a: trekImages.mediaId }).from(trekImages),
    db.select({ a: destinationImages.mediaId }).from(destinationImages),
  ]);
  const ids = new Set<string>();
  const add = (v: string | null | undefined) => {
    if (v) ids.add(v);
  };
  const scan = (text: string | null | undefined) => text?.match(UUID)?.forEach((m) => ids.add(m));
  for (const r of [...t, ...d, ...tg, ...dg]) add(r.a);
  for (const r of [...t, ...d]) add(r.b);
  for (const r of g) add(r.a);
  for (const r of p) {
    add(r.a);
    add(r.b);
    scan(r.body);
  }
  for (const r of pg) {
    add(r.b);
    scan(r.data);
  }
  for (const r of s) scan(r.data);
  return ids;
}
