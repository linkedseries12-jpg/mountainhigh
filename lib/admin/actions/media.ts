"use server";

import { and, eq, isNull } from "drizzle-orm";
import { del } from "@vercel/blob";
import { updateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { media } from "@/db/schema";
import { requireOwner } from "@/lib/auth/require-owner";
import { tags } from "@/lib/content/tags";
import { pgCode, purgeExpiredTrash, UNIQUE_VIOLATION } from "@/lib/admin/data";
import type { MediaOption, SaveResult } from "@/lib/admin/form/types";
import { isMediaPath, MAX_IMAGE_BYTES } from "@/lib/media/rules";
import { findMediaUsage, type MediaUse } from "@/lib/media/usage";
import { inspectImage } from "@/lib/media/verify";

// The media library. Files go from the browser straight to Vercel Blob (with
// a token from /api/admin/upload); registerMedia then checks what actually
// arrived before the image joins the library.

const id = z.uuid();

/** A description for screen readers and search engines. Every image needs one before it can be used. */
const altText = z
  .string()
  .trim()
  .min(1, "Describe the image in a few words.")
  .max(300, "Keep this to 300 characters or fewer.");

const Registration = z.object({
  url: z.url({ protocol: /^https$/ }).max(500),
  pathname: z.string().max(120).refine(isMediaPath),
  alt: z.string().trim().max(300).default(""),
});

const isBlobHost = (host: string) => host.endsWith(".public.blob.vercel-storage.com");

const removeBlob = (url: string) =>
  del(url).catch((error) => console.error("[media] couldn't delete blob", url, error));

/**
 * Adds an uploaded file to the library. The file's own bytes decide whether
 * it's an image: anything that isn't a real JPEG, PNG, WebP or AVIF is
 * deleted from storage again.
 */
export async function registerMedia(input: unknown): Promise<SaveResult> {
  await requireOwner();
  const parsed = Registration.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That upload couldn't be added." };
  const { url, pathname, alt } = parsed.data;
  const address = new URL(url);
  if (!isBlobHost(address.hostname) || address.pathname !== `/${pathname}`) {
    return { ok: false, message: "That upload couldn't be added." };
  }

  const response = await fetch(url, { cache: "no-store" }).catch(() => null);
  if (!response?.ok) return { ok: false, message: "The upload didn't finish. Try again." };
  const bytes = new Uint8Array(await response.arrayBuffer());
  const image = bytes.byteLength <= MAX_IMAGE_BYTES ? inspectImage(bytes) : null;
  if (!image) {
    await removeBlob(url);
    return { ok: false, message: "That file isn't a JPEG, PNG, WebP or AVIF photo, so it wasn't added." };
  }

  try {
    const [row] = await getDb()
      .insert(media)
      .values({
        url,
        pathname,
        contentType: image.contentType,
        size: bytes.byteLength,
        width: image.width,
        height: image.height,
        alt,
      })
      .returning({ id: media.id, url: media.url, alt: media.alt, width: media.width, height: media.height });
    updateTag(tags.media);
    return { ok: true, message: "Image uploaded.", value: row satisfies MediaOption };
  } catch (error) {
    if (pgCode(error) === UNIQUE_VIOLATION) return { ok: false, message: "That image is already in the library." };
    throw error;
  }
}

/** Saves an image's description. */
export async function saveMediaAlt(mediaId: string, alt: unknown): Promise<SaveResult> {
  await requireOwner();
  if (!id.safeParse(mediaId).success) return { ok: false, message: "That image doesn't exist." };
  const parsed = altText.safeParse(alt);
  if (!parsed.success) {
    return { ok: false, message: "Check the description.", fieldErrors: { alt: parsed.error.issues[0].message } };
  }
  const saved = await getDb()
    .update(media)
    .set({ alt: parsed.data })
    .where(and(eq(media.id, mediaId), isNull(media.deletedAt)))
    .returning({ id: media.id });
  if (!saved.length) return { ok: false, message: "That image isn't in the library any more." };
  updateTag(tags.media);
  return { ok: true, message: "Description saved.", value: parsed.data };
}

/** Moves an image to the Trash, but only when nothing on the site uses it. */
export async function trashMedia(mediaId: string): Promise<SaveResult> {
  await requireOwner();
  if (!id.safeParse(mediaId).success) return { ok: false, message: "That image doesn't exist." };
  const uses = await findMediaUsage(mediaId);
  if (uses.length) {
    const names = uses.slice(0, 3).map((u) => u.label).join(", ");
    const more = uses.length > 3 ? ` and ${uses.length - 3} more` : "";
    return { ok: false, message: `This image is still used on: ${names}${more}. Choose another image there first.` };
  }
  const moved = await getDb()
    .update(media)
    .set({ deletedAt: new Date() })
    .where(and(eq(media.id, mediaId), isNull(media.deletedAt)))
    .returning({ id: media.id });
  if (!moved.length) return { ok: false, message: "That image is already in the Trash." };
  await purgeExpiredTrash();
  updateTag(tags.media);
  return { ok: true, message: "Image moved to the Trash. You can restore it for 30 days." };
}

/** Where an image is used, for the library's detail view. */
export async function getMediaUsage(mediaId: string): Promise<MediaUse[]> {
  await requireOwner();
  if (!id.safeParse(mediaId).success) return [];
  return findMediaUsage(mediaId);
}

