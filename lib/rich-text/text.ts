import {
  articleSchema,
  emptyRichText,
  richTextSchema,
  type Article,
  type RichBlock,
  type RichDoc,
  type RichInline,
  type RichText,
} from "./schema";

// Helpers that turn rich text into plain text and back. They run anywhere
// (server, client, the seed), so they import nothing from React.

/** Turns paragraphs of plain text into a rich-text document. */
export function paragraphsToRichText(paragraphs: string[]): RichText {
  return {
    type: "doc",
    content: paragraphs
      .map((p) => p.trim())
      .filter(Boolean)
      .map((text) => ({ type: "paragraph" as const, content: [{ type: "text" as const, text }] })),
  };
}

function inlineText(content: RichInline[] | undefined): string {
  return (content ?? []).map((n) => (n.type === "text" ? n.text : "\n")).join("");
}

function blockText(block: RichBlock): string[] {
  switch (block.type) {
    case "paragraph":
    case "heading":
      return [inlineText(block.content)];
    case "bulletList":
    case "orderedList":
      return block.content.flatMap((item) => item.content.map((p) => inlineText(p.content)));
    case "blockquote":
      return block.content.map((p) => inlineText(p.content));
    case "horizontalRule":
    case "image":
      return [];
  }
}

/** Each block's text, in order. Empty blocks are skipped. */
export function richTextBlocks(doc: RichDoc | null | undefined): string[] {
  return (doc?.content ?? []).flatMap(blockText).map((s) => s.trim()).filter(Boolean);
}

/** The whole document as one string, blocks separated by a space. */
export function richTextToPlain(doc: RichDoc | null | undefined): string {
  return richTextBlocks(doc).join(" ");
}

export function wordCount(doc: RichDoc | null | undefined): number {
  const text = richTextToPlain(doc);
  return text ? text.split(/\s+/).length : 0;
}

/** Minutes to read at about 200 words a minute, never less than one. */
export function readingMinutes(words: number): number {
  return Math.max(1, Math.round(words / 200));
}

export function isRichTextEmpty(doc: RichDoc | null | undefined): boolean {
  return richTextBlocks(doc).length === 0;
}

/** Reads a jsonb value as rich text. Anything that fails the allowlist becomes an empty document. */
export function parseRichText(value: unknown): RichText {
  const parsed = richTextSchema.safeParse(value);
  return parsed.success ? parsed.data : emptyRichText;
}

/** Like parseRichText, for text that may hold photos (journal posts). */
export function parseArticle(value: unknown): Article {
  const parsed = articleSchema.safeParse(value);
  return parsed.success ? parsed.data : emptyRichText;
}

/** The library ids of the photos in a document, in order. */
export function richTextImageIds(doc: RichDoc | null | undefined): string[] {
  return (doc?.content ?? []).flatMap((block) => (block.type === "image" ? [block.attrs.mediaId] : []));
}
