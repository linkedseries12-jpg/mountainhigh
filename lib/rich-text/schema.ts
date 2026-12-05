import { z } from "zod";

// Rich text is stored as Tiptap/ProseMirror JSON. This schema is the
// allowlist: a document that uses any node, mark or attribute not listed here
// fails validation, so it can't be saved. The server renderer
// (./render.tsx) knows only these same types, so nothing else can reach a page.

const MAX_TEXT = 20_000;

/** Links may point at a page on this site, a web address, an email or a phone number. */
export const safeHref = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (href) => /^\/(?!\/)/.test(href) || /^https?:\/\/[^\s]+$/i.test(href) || /^(mailto|tel):[^\s]+$/i.test(href),
    "Links must start with /, https://, mailto: or tel:"
  );

const boldMark = z.object({ type: z.literal("bold") }).strict();
const italicMark = z.object({ type: z.literal("italic") }).strict();
const linkMark = z
  .object({
    type: z.literal("link"),
    attrs: z
      .object({
        href: safeHref,
        // Tiptap adds these; the renderer ignores their values.
        target: z.string().nullish(),
        rel: z.string().nullish(),
        class: z.string().nullish(),
      })
      .strict(),
  })
  .strict();

export const markSchema = z.discriminatedUnion("type", [boldMark, italicMark, linkMark]);

const textNode = z
  .object({
    type: z.literal("text"),
    text: z.string().min(1).max(MAX_TEXT),
    marks: z.array(markSchema).max(3).optional(),
  })
  .strict();

const hardBreak = z.object({ type: z.literal("hardBreak") }).strict();

const inline = z.discriminatedUnion("type", [textNode, hardBreak]);

const paragraph = z
  .object({
    type: z.literal("paragraph"),
    content: z.array(inline).max(500).optional(),
  })
  .strict();

const heading = z
  .object({
    type: z.literal("heading"),
    attrs: z.object({ level: z.union([z.literal(2), z.literal(3)]) }).strict(),
    content: z.array(inline).max(100).optional(),
  })
  .strict();

const horizontalRule = z.object({ type: z.literal("horizontalRule") }).strict();

// Lists and quotes contain paragraphs only, which keeps nesting to one level.
const listItem = z
  .object({
    type: z.literal("listItem"),
    content: z.array(paragraph).min(1).max(20),
  })
  .strict();

const bulletList = z
  .object({ type: z.literal("bulletList"), content: z.array(listItem).min(1).max(100) })
  .strict();

const orderedList = z
  .object({
    type: z.literal("orderedList"),
    attrs: z.object({ start: z.number().int().min(1).max(1000).optional() }).strict().optional(),
    content: z.array(listItem).min(1).max(100),
  })
  .strict();

const blockquote = z
  .object({ type: z.literal("blockquote"), content: z.array(paragraph).min(1).max(20) })
  .strict();

/**
 * A photo from the media library, by id. Its address, size and description
 * come from the library when the page renders, so a changed description
 * updates everywhere and a deleted image simply disappears.
 */
const image = z
  .object({ type: z.literal("image"), attrs: z.object({ mediaId: z.uuid() }).strict() })
  .strict();

const textBlocks = [paragraph, heading, bulletList, orderedList, blockquote, horizontalRule] as const;

export const blockSchema = z.discriminatedUnion("type", [...textBlocks]);

/** Blocks for journal posts, which may also hold photos. */
export const articleBlockSchema = z.discriminatedUnion("type", [...textBlocks, image]);

/** Formatted text without photos (trek overviews, privacy sections). */
export const richTextSchema = z
  .object({
    type: z.literal("doc"),
    content: z.array(blockSchema).max(1000),
  })
  .strict();

/** Formatted text that may include photos (journal posts). */
export const articleSchema = z
  .object({
    type: z.literal("doc"),
    content: z.array(articleBlockSchema).max(1000),
  })
  .strict();

/** Formatted text without photos. */
export type RichText = z.infer<typeof richTextSchema>;
/** Formatted text that may hold photos. */
export type Article = z.infer<typeof articleSchema>;
/** Either kind of document; the renderer and the text helpers accept both. */
export type RichDoc = RichText | Article;
export type RichBlock = z.infer<typeof articleBlockSchema>;
export type RichImage = Extract<RichBlock, { type: "image" }>;
export type RichInline = z.infer<typeof inline>;
export type RichMark = z.infer<typeof markSchema>;

export const emptyRichText: RichText = { type: "doc", content: [] };
