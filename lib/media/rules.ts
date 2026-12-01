// Upload rules shared by the browser uploader and the token route, so both
// sides agree on what is allowed. Images only: no SVG (it can carry script).

export const IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
} as const;

export type ImageType = keyof typeof IMAGE_TYPES;

export const ALLOWED_IMAGE_TYPES = Object.keys(IMAGE_TYPES) as ImageType[];

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export function isAllowedImageType(type: string): type is ImageType {
  return type in IMAGE_TYPES;
}

/**
 * A safe storage path for a new upload: media/<year>/<random id>.<ext>.
 * The original file name is never used, so it can't carry odd characters,
 * collide with another file or reveal anything about the uploader's computer.
 */
export function mediaPathFor(type: ImageType, now = new Date()): string {
  return `media/${now.getUTCFullYear()}/${crypto.randomUUID()}.${IMAGE_TYPES[type]}`;
}

const MEDIA_PATH = /^media\/\d{4}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif)$/;

/** True only for paths shaped exactly like mediaPathFor's output. */
export function isMediaPath(pathname: string): boolean {
  return MEDIA_PATH.test(pathname);
}
