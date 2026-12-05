import type { Article, RichBlock, RichInline, RichMark } from "./schema";

// Turns the editor's JSON into the allowlisted shape (./schema.ts). Tiptap
// adds attributes the site doesn't use (an ordered list's "type", a link's
// class) and allows nesting the site doesn't render (a list inside a list);
// this keeps the text and drops the rest, so what's saved is exactly what the
// renderer understands. The server still validates the result.

type EditorNode = {
  type?: string;
  attrs?: Record<string, unknown>;
  content?: EditorNode[];
  marks?: { type?: string; attrs?: Record<string, unknown> }[];
  text?: string;
};

type Paragraph = Extract<RichBlock, { type: "paragraph" }>;

function marksOf(node: EditorNode): RichMark[] | undefined {
  const marks: RichMark[] = [];
  for (const m of node.marks ?? []) {
    if (m.type === "bold" || m.type === "italic") marks.push({ type: m.type });
    else if (m.type === "link" && typeof m.attrs?.href === "string") marks.push({ type: "link", attrs: { href: m.attrs.href } });
  }
  return marks.length ? marks : undefined;
}

function inline(nodes: EditorNode[] | undefined): RichInline[] {
  const out: RichInline[] = [];
  for (const n of nodes ?? []) {
    if (n.type === "text" && n.text) {
      const marks = marksOf(n);
      out.push(marks ? { type: "text", text: n.text, marks } : { type: "text", text: n.text });
    } else if (n.type === "hardBreak") {
      out.push({ type: "hardBreak" });
    }
  }
  return out;
}

function paragraph(content: RichInline[]): Paragraph {
  return content.length ? { type: "paragraph", content } : { type: "paragraph" };
}

/** Every paragraph inside a node, flattened (for quotes and list items, which hold paragraphs only). */
function paragraphsIn(node: EditorNode): Paragraph[] {
  switch (node.type) {
    case "paragraph":
    case "heading":
      return [paragraph(inline(node.content))];
    default:
      return (node.content ?? []).flatMap(paragraphsIn);
  }
}

/** A list's items. A list nested inside an item becomes the items that follow it. */
function listItems(list: EditorNode): { type: "listItem"; content: Paragraph[] }[] {
  const items: { type: "listItem"; content: Paragraph[] }[] = [];
  for (const item of list.content ?? []) {
    const own: Paragraph[] = [];
    const nested: EditorNode[] = [];
    for (const child of item.content ?? []) {
      if (child.type === "bulletList" || child.type === "orderedList") nested.push(child);
      else own.push(...paragraphsIn(child));
    }
    if (own.length) items.push({ type: "listItem", content: own });
    for (const n of nested) items.push(...listItems(n));
  }
  return items;
}

function block(node: EditorNode, allowImages: boolean): RichBlock[] {
  switch (node.type) {
    case "paragraph":
      return [paragraph(inline(node.content))];
    case "heading": {
      const level = node.attrs?.level === 3 ? 3 : 2;
      const content = inline(node.content);
      return [content.length ? { type: "heading", attrs: { level }, content } : { type: "heading", attrs: { level } }];
    }
    case "bulletList": {
      const content = listItems(node);
      return content.length ? [{ type: "bulletList", content }] : [];
    }
    case "orderedList": {
      const content = listItems(node);
      if (!content.length) return [];
      const start = typeof node.attrs?.start === "number" && node.attrs.start > 1 ? Math.floor(node.attrs.start) : undefined;
      return [start ? { type: "orderedList", attrs: { start }, content } : { type: "orderedList", content }];
    }
    case "blockquote": {
      const content = paragraphsIn(node);
      return content.length ? [{ type: "blockquote", content }] : [];
    }
    case "horizontalRule":
      return [{ type: "horizontalRule" }];
    case "image":
      return allowImages && typeof node.attrs?.mediaId === "string"
        ? [{ type: "image", attrs: { mediaId: node.attrs.mediaId } }]
        : [];
    default:
      return [];
  }
}

/** The editor's document in the allowlisted shape. Trailing empty paragraphs are dropped. */
export function normalizeEditorDoc(doc: EditorNode, allowImages: boolean): Article {
  const content = (doc.content ?? []).flatMap((n) => block(n, allowImages));
  while (content.length) {
    const last = content[content.length - 1];
    if (last.type === "paragraph" && !last.content?.length) content.pop();
    else break;
  }
  return { type: "doc", content };
}
