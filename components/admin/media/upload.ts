"use client";

import { upload } from "@vercel/blob/client";
import { registerMedia } from "@/lib/admin/actions/media";
import type { MediaOption } from "@/lib/admin/form/types";
import { isAllowedImageType, MAX_IMAGE_BYTES, mediaPathFor } from "@/lib/media/rules";

// Uploads one photo: straight from the browser to Vercel Blob under a fresh
// random name, then registerMedia checks the file and adds it to the library.

export type UploadResult = { ok: true; media: MediaOption } | { ok: false; message: string };

export const ACCEPT_IMAGES = "image/jpeg,image/png,image/webp,image/avif";

export async function uploadImage(file: File, onProgress?: (percent: number) => void): Promise<UploadResult> {
  if (!isAllowedImageType(file.type)) {
    return { ok: false, message: `${file.name} isn't a JPEG, PNG, WebP or AVIF photo.` };
  }
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, message: `${file.name} is larger than 10 MB.` };

  let stored: { url: string; pathname: string };
  try {
    stored = await upload(mediaPathFor(file.type), file, {
      access: "public",
      handleUploadUrl: "/api/admin/upload",
      contentType: file.type,
      onUploadProgress: ({ percentage }) => onProgress?.(percentage),
    });
  } catch {
    return { ok: false, message: `${file.name} couldn't be uploaded. Check your connection and try again.` };
  }

  const result = await registerMedia({ url: stored.url, pathname: stored.pathname }).catch(() => null);
  if (!result) return { ok: false, message: `${file.name} couldn't be added to the library. Try again.` };
  if (!result.ok) return { ok: false, message: result.message };
  return { ok: true, media: result.value as MediaOption };
}

/** The files a drop or a file picker handed over. */
export function droppedFiles(list: FileList | null | undefined): File[] {
  return Array.from(list ?? []);
}

/** True while the drag carries files (not text or a link). */
export function isFileDrag(event: React.DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}
