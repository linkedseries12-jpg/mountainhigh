import { z } from "zod";

// Building blocks for the page and settings schemas. Every text field
// defaults to "" and every group fills itself in when missing, so an older row
// still parses after a field is added. Empty text is hidden on the site.

/** One line or a short paragraph. Empty means "don't show it". */
export const text = (max = 300) => z.string().trim().max(max).default("");

/** A longer block of plain text. Blank lines separate paragraphs. */
export const longText = (max = 6000) => text(max).meta({ widget: "paragraphs" });

/** An image from the media library, by id. */
export const mediaRef = z.uuid().nullable().default(null);

/** Whether an optional section shows on the page. */
export const visible = z.boolean().default(true);

// Every field inside has a default, so an empty object parses. TypeScript
// can't see that through the generic, hence the casts.
export const group = <T extends z.ZodRawShape>(shape: T) => {
  const obj = z.object(shape);
  return obj.prefault({} as z.input<typeof obj>);
};

/** An optional page section with a show/hide switch. */
export const section = <T extends z.ZodRawShape>(shape: T) => {
  const obj = z.object({ visible, ...shape });
  return obj.prefault({} as z.input<typeof obj>);
};

export const list = <T extends z.ZodType>(item: T, max: number) => z.array(item).max(max).default([]);

/** A web address that must use https, or nothing. */
export const httpsUrl = z
  .union([z.literal(""), z.url({ protocol: /^https$/, hostname: z.regexes.domain }).max(500)])
  .default("");

export const email = z.union([z.literal(""), z.email().max(200)]).default("");

/** The opening band of an inner page. */
export const hero = group({
  imageId: mediaRef,
  eyebrow: text(80),
  title: text(160),
  accent: text(160),
  lede: text(600),
});

/** Splits a long-text field into paragraphs on blank lines. */
export function paragraphs(value: string): string[] {
  return value
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Fills "{name}" in a template with the item's name. */
export function fill(template: string, name: string): string {
  return template.replaceAll("{name}", name);
}
