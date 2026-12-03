"use client";

import { useState } from "react";
import { emptyRichText, richTextSchema, type RichText } from "@/lib/rich-text/schema";
import { paragraphsToRichText, richTextBlocks } from "@/lib/rich-text/text";
import { Textarea } from "@/components/admin/ui/textarea";

// Formatted text (stored as rich-text JSON). Until the formatting editor
// arrives in Phase 4, text made only of plain paragraphs is edited here as
// paragraphs; anything with bold, links, lists or headings is shown read-only
// and saved back exactly as it was.

type Props = {
  id: string;
  value: unknown;
  onChange: (value: RichText) => void;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

function asDoc(value: unknown): RichText {
  const parsed = richTextSchema.safeParse(value);
  return parsed.success ? parsed.data : emptyRichText;
}

/** Plain paragraphs only: no marks, breaks, headings, lists or quotes. */
function isPlain(doc: RichText): boolean {
  return doc.content.every(
    (block) =>
      block.type === "paragraph" && (block.content ?? []).every((n) => n.type === "text" && !n.marks?.length)
  );
}

const toText = (doc: RichText) => richTextBlocks(doc).join("\n\n");
const toDoc = (text: string) => paragraphsToRichText(text.split(/\n\s*\n/));

export function RichTextField({ id, value, onChange, ...aria }: Props) {
  const doc = asDoc(value);
  const docJson = JSON.stringify(doc);
  // The text box keeps its own copy, so a half-typed blank line isn't
  // swallowed by the round trip through paragraphs. It resets when the value
  // changes from outside (Discard, or the saved copy coming back).
  const [text, setText] = useState(() => toText(doc));
  const [emitted, setEmitted] = useState(docJson);
  if (emitted !== docJson) {
    setEmitted(docJson);
    setText(toText(doc));
  }

  if (!isPlain(doc)) {
    return (
      <div id={id} className="grid gap-2 rounded-md border bg-muted/40 p-3 text-sm" aria-describedby={aria["aria-describedby"]}>
        <p className="text-muted-foreground">
          This text has formatting (bold, links, lists or headings), so it can be changed once the formatting editor is
          added. Saving keeps it exactly as it is.
        </p>
        <div className="grid max-h-60 gap-2 overflow-auto">
          {richTextBlocks(doc).map((block, i) => (
            <p key={i}>{block}</p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <Textarea
        id={id}
        {...aria}
        rows={6}
        value={text}
        onChange={(e) => {
          const next = toDoc(e.target.value);
          setText(e.target.value);
          setEmitted(JSON.stringify(next));
          onChange(next);
        }}
      />
      <p className="text-xs text-muted-foreground">Leave a blank line between paragraphs.</p>
    </>
  );
}
