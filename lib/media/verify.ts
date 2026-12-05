import "server-only";

import { imageSize } from "image-size";
import type { ImageType } from "./rules";

// Reads an uploaded file's own bytes to find out what it really is. The
// browser's word for the type isn't trusted: a file only counts as an image
// when its header says so and matches one of the allowed types.

const FROM_HEADER: Record<string, ImageType> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

export type InspectedImage = { contentType: ImageType; width: number; height: number };

/** The real type and size of an image, or null when it isn't an allowed image. */
export function inspectImage(bytes: Uint8Array): InspectedImage | null {
  try {
    const size = imageSize(bytes);
    const contentType = size.type ? FROM_HEADER[size.type] : undefined;
    if (!contentType || !size.width || !size.height) return null;
    // Photos taken sideways store their turn in EXIF (orientations 5 to 8);
    // browsers apply it, so the shown width and height are swapped.
    const turned = (size.orientation ?? 1) >= 5;
    return {
      contentType,
      width: turned ? size.height : size.width,
      height: turned ? size.width : size.height,
    };
  } catch {
    return null;
  }
}
