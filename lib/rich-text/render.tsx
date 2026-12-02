import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type { RichBlock, RichInline, RichMark, RichText } from "./schema";

// Server renderer for rich text. It maps the allowlisted node and mark types
// (./schema.ts) to React elements and drops anything else, so stored JSON can
// never inject markup: there is no dangerouslySetInnerHTML anywhere here.
//
// This replaces @tiptap/static-renderer from the plan. The output is the same
// for the allowlist, and the public site doesn't need the Tiptap packages.

/** Class names for the elements a document renders, so it can match the surrounding page. */
export type RichTextClasses = Partial<Record<"p" | "h2" | "h3" | "ul" | "ol" | "li" | "blockquote" | "hr" | "a", string>>;

function isInternal(href: string) {
  return href.startsWith("/") && !href.startsWith("//");
}

function wrapMark(mark: RichMark, child: ReactNode, key: number, classes: RichTextClasses): ReactNode {
  switch (mark.type) {
    case "bold":
      return <strong key={key}>{child}</strong>;
    case "italic":
      return <em key={key}>{child}</em>;
    case "link": {
      const href = mark.attrs.href;
      if (isInternal(href)) {
        return (
          <Link key={key} href={href} className={classes.a}>
            {child}
          </Link>
        );
      }
      const external = /^https?:/i.test(href);
      return (
        <a
          key={key}
          href={href}
          className={classes.a}
          {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}
        >
          {child}
        </a>
      );
    }
    default:
      return child;
  }
}

function renderInline(nodes: RichInline[] | undefined, classes: RichTextClasses): ReactNode[] {
  return (nodes ?? []).map((node, i) => {
    if (node.type === "hardBreak") return <br key={i} />;
    if (node.type !== "text") return null;
    // Bold and italic wrap inside a link, so the link is the outermost element.
    const marks = [...(node.marks ?? [])].sort((a, b) => Number(a.type === "link") - Number(b.type === "link"));
    return <Fragment key={i}>{marks.reduce<ReactNode>((child, mark, k) => wrapMark(mark, child, k, classes), node.text)}</Fragment>;
  });
}

function renderBlock(block: RichBlock, key: number, classes: RichTextClasses): ReactNode {
  switch (block.type) {
    case "paragraph":
      if (!block.content?.length) return null;
      return (
        <p key={key} className={classes.p}>
          {renderInline(block.content, classes)}
        </p>
      );
    case "heading": {
      const Tag = block.attrs.level === 2 ? "h2" : "h3";
      return (
        <Tag key={key} className={classes[Tag]}>
          {renderInline(block.content, classes)}
        </Tag>
      );
    }
    case "bulletList":
    case "orderedList": {
      const Tag = block.type === "bulletList" ? "ul" : "ol";
      const start = block.type === "orderedList" ? block.attrs?.start : undefined;
      return (
        <Tag key={key} className={classes[Tag]} start={start}>
          {block.content.map((item, i) => (
            <li key={i} className={classes.li}>
              {item.content.map((p, j) => (
                <p key={j}>{renderInline(p.content, classes)}</p>
              ))}
            </li>
          ))}
        </Tag>
      );
    }
    case "blockquote":
      return (
        <blockquote key={key} className={classes.blockquote}>
          {block.content.map((p, j) => (
            <p key={j}>{renderInline(p.content, classes)}</p>
          ))}
        </blockquote>
      );
    case "horizontalRule":
      return <hr key={key} className={classes.hr} />;
    default:
      return null;
  }
}

/** Renders a validated rich-text document. Pass the document through parseRichText first. */
/**
 * For rich text inside `.prose-editorial`, which styles paragraphs only
 * (app/globals.css); these match its size and colour.
 */
export const editorialClasses: RichTextClasses = {
  h2: "mt-10 font-display text-2xl md:text-3xl leading-[1.1]",
  h3: "mt-8 font-display text-xl md:text-2xl",
  ul: "mt-5 list-disc pl-5 space-y-2",
  ol: "mt-5 list-decimal pl-5 space-y-2",
  li: "text-[1.0625rem] leading-[1.7] text-[#3b414c]",
  blockquote: "mt-6 border-l-2 border-ember pl-5 italic",
  hr: "my-10 border-charcoal/10",
  a: "underline underline-offset-2 hover:text-ember transition-colors",
};

export function RichTextView({ doc, classes = {} }: { doc: RichText; classes?: RichTextClasses }) {
  return <>{doc.content.map((block, i) => renderBlock(block, i, classes))}</>;
}
