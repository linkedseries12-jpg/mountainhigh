"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { EditorContent, mergeAttributes, Node, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import type { MediaOption } from "@/lib/admin/form/types";
import { normalizeEditorDoc } from "@/lib/rich-text/normalize";
import { articleSchema, emptyRichText, richTextSchema, safeHref, type Article } from "@/lib/rich-text/schema";
import { cn } from "@/lib/utils";
import { Button } from "@/components/admin/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/admin/ui/dialog";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import { MediaPicker } from "./image-field";
import { useFormMediaLibrary } from "./schema-form";

// Formatted text: headings, bold, italic, links, lists, quotes, dividers and
// (for journal posts) photos from the library. Only what the site can show is
// offered, and the result is trimmed to the allowlist (lib/rich-text) on every
// change, so what's saved is what the page renders.

type Props = {
  id: string;
  label: string;
  /** Allows photos from the library. */
  images: boolean;
  value: unknown;
  onChange: (value: Article) => void;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

function asDoc(value: unknown, images: boolean): Article {
  const parsed = (images ? articleSchema : richTextSchema).safeParse(value);
  return parsed.success ? parsed.data : emptyRichText;
}

/**
 * A library photo inside the text. Only its id is stored; the editor shows
 * the photo through `lookup`, and the site renders it with its saved
 * description and size.
 */
const MediaImage = Node.create<{ lookup: (id: string) => MediaOption | undefined }>({
  name: "image",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  addOptions() {
    return { lookup: () => undefined };
  },
  addAttributes() {
    return {
      mediaId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-media-id"),
        renderHTML: (attrs) => ({ "data-media-id": attrs.mediaId }),
      },
    };
  },
  // Only this editor's own photos paste back in; images copied from other
  // websites are dropped, since the site shows library photos only.
  parseHTML() {
    return [{ tag: "figure[data-media-id]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["figure", mergeAttributes(HTMLAttributes)];
  },
  addNodeView() {
    const lookup = this.options.lookup;
    return ({ node }) => {
      const dom = document.createElement("figure");
      dom.className = "my-4 overflow-hidden rounded-md border bg-muted";
      dom.contentEditable = "false";
      const item = lookup(node.attrs.mediaId);
      if (item) {
        const img = document.createElement("img");
        img.src = item.url;
        img.alt = item.alt;
        img.className = "block h-auto max-h-96 w-full object-contain";
        dom.append(img);
      } else {
        const note = document.createElement("p");
        note.className = "p-4 text-sm text-muted-foreground";
        note.textContent = "This photo was deleted from the library. Select it and press Delete to remove it.";
        dom.append(note);
      }
      return { dom };
    };
  },
});

const contentClass = cn(
  "min-h-48 px-3 py-2 text-base outline-none md:text-sm",
  "[&_p]:my-2 [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold",
  "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_li_p]:my-1",
  "[&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:italic [&_hr]:my-4",
  "[&_a]:text-primary [&_a]:underline [&_figure.ProseMirror-selectednode]:ring-2 [&_figure.ProseMirror-selectednode]:ring-primary"
);

export function RichTextField({ id, label, images, value, onChange, ...aria }: Props) {
  const { media } = useFormMediaLibrary();
  const doc = asDoc(value, images);
  const docJson = JSON.stringify(doc);

  // The editor is created once; these refs let its callbacks see the latest
  // library and change handler.
  const library = useRef(media);
  const justPicked = useRef(new Map<string, MediaOption>());
  const changeRef = useRef(onChange);
  const emitted = useRef(docJson);
  useEffect(() => {
    library.current = media;
    changeRef.current = onChange;
  });

  const [linkOpen, setLinkOpen] = useState(false);
  const [picking, setPicking] = useState(false);

  const attributes = {
    id,
    role: "textbox",
    "aria-multiline": "true",
    "aria-label": label,
    class: contentClass,
    ...(aria["aria-describedby"] ? { "aria-describedby": aria["aria-describedby"] } : {}),
    ...(aria["aria-invalid"] ? { "aria-invalid": "true" } : {}),
  };
  const attributesJson = JSON.stringify(attributes);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
          protocols: ["mailto", "tel"],
          isAllowedUri: (url) => safeHref.safeParse(url).success,
        },
      }),
      ...(images
        ? [
            // The node view calls lookup when it draws a photo, which happens
            // in the editor's own DOM after mount, never during React's render.
            // eslint-disable-next-line react-hooks/refs
            MediaImage.configure({
              lookup: (mediaId) => justPicked.current.get(mediaId) ?? library.current.find((m) => m.id === mediaId),
            }),
          ]
        : []),
    ],
    content: doc,
    editorProps: {
      attributes,
      // Dropping a file straight into the text would skip its description.
      handleDrop: (_view, event) => {
        if (!event.dataTransfer?.files.length) return false;
        event.preventDefault();
        toast.info(images ? "To add a photo, use the Photo button above the text." : "Photos can't go in this text.");
        return true;
      },
    },
    onUpdate: ({ editor: e }) => {
      const next = normalizeEditorDoc(e.getJSON(), images);
      const json = JSON.stringify(next);
      if (json === emitted.current) return;
      emitted.current = json;
      changeRef.current(next);
    },
  });

  // Error state and descriptions change after a save.
  useEffect(() => {
    editor?.setOptions({ editorProps: { ...editor.options.editorProps, attributes: JSON.parse(attributesJson) } });
  }, [editor, attributesJson]);

  // A change from outside the editor (Discard, or the saved copy coming back).
  useEffect(() => {
    if (!editor || docJson === emitted.current) return;
    emitted.current = docJson;
    editor.commands.setContent(JSON.parse(docJson), { emitUpdate: false });
  }, [editor, docJson]);

  return (
    <div
      className={cn(
        "rounded-md border bg-transparent shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
        aria["aria-invalid"] && "border-destructive ring-destructive/20"
      )}
    >
      {editor ? (
        <Toolbar editor={editor} images={images} onLink={() => setLinkOpen(true)} onImage={() => setPicking(true)} />
      ) : (
        <div className="h-11 border-b" aria-hidden />
      )}
      {editor ? <EditorContent editor={editor} /> : <div className="min-h-48" aria-hidden />}
      {linkOpen && editor && <LinkDialog editor={editor} onClose={() => setLinkOpen(false)} />}
      {picking && editor && (
        <MediaPicker
          label={label}
          initialChoice={null}
          onClose={() => setPicking(false)}
          onPick={(mediaId, item) => {
            justPicked.current.set(mediaId, item);
            editor.chain().focus().insertContent({ type: "image", attrs: { mediaId } }).run();
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}

function Toolbar({
  editor,
  images,
  onLink,
  onImage,
}: {
  editor: Editor;
  images: boolean;
  onLink: () => void;
  onImage: () => void;
}) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      link: e.isActive("link"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const run = (fn: (chain: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) => fn(editor.chain().focus()).run();

  return (
    <div role="toolbar" aria-label="Text formatting" className="flex flex-wrap items-center gap-0.5 border-b p-1">
      <Tool icon={Heading2} label="Heading" pressed={state.h2} onClick={() => run((c) => c.toggleHeading({ level: 2 }))} />
      <Tool icon={Heading3} label="Small heading" pressed={state.h3} onClick={() => run((c) => c.toggleHeading({ level: 3 }))} />
      <Divider />
      <Tool icon={Bold} label="Bold (Ctrl+B)" pressed={state.bold} onClick={() => run((c) => c.toggleBold())} />
      <Tool icon={Italic} label="Italic (Ctrl+I)" pressed={state.italic} onClick={() => run((c) => c.toggleItalic())} />
      <Tool icon={Link2} label="Link" pressed={state.link} onClick={onLink} />
      <Divider />
      <Tool icon={List} label="Bulleted list" pressed={state.bullet} onClick={() => run((c) => c.toggleBulletList())} />
      <Tool icon={ListOrdered} label="Numbered list" pressed={state.ordered} onClick={() => run((c) => c.toggleOrderedList())} />
      <Tool icon={Quote} label="Quote" pressed={state.quote} onClick={() => run((c) => c.toggleBlockquote())} />
      <Tool icon={Minus} label="Divider line" onClick={() => run((c) => c.setHorizontalRule())} />
      {images && <Tool icon={ImagePlus} label="Photo" onClick={onImage} />}
      <Divider />
      <Tool icon={Undo2} label="Undo (Ctrl+Z)" disabled={!state.canUndo} onClick={() => run((c) => c.undo())} />
      <Tool icon={Redo2} label="Redo (Ctrl+Shift+Z)" disabled={!state.canRedo} onClick={() => run((c) => c.redo())} />
    </div>
  );
}

function Tool({
  icon: Icon,
  label,
  pressed,
  disabled,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      // Keeps the text selection while the button is pressed.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "grid size-9 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40",
        pressed && "bg-muted text-foreground"
      )}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-border" aria-hidden />;
}

function LinkDialog({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const existing = (editor.getAttributes("link").href as string | undefined) ?? "";
  const [href, setHref] = useState(existing);
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const value = href.trim();
    if (!value) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      onClose();
      return;
    }
    const checked = safeHref.safeParse(value);
    if (!checked.success) {
      setError("Start the link with https://, / (a page on this site), mailto: or tel:.");
      return;
    }
    const { empty } = editor.state.selection;
    if (empty && !editor.isActive("link")) {
      // Nothing selected: the address becomes the link's text.
      editor
        .chain()
        .focus()
        .insertContent({ type: "text", text: checked.data, marks: [{ type: "link", attrs: { href: checked.data } }] })
        .run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: checked.data }).run();
    }
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            save();
          }}
        >
          <DialogHeader>
            <DialogTitle>{existing ? "Edit link" : "Add a link"}</DialogTitle>
            <DialogDescription>Links to other websites open in a new tab.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor="rte-link">Web address</Label>
            <Input
              id="rte-link"
              autoFocus
              value={href}
              placeholder="https://… or /treks/goechala"
              aria-invalid={error ? true : undefined}
              aria-describedby="rte-link-help"
              onChange={(e) => {
                setHref(e.target.value);
                setError(null);
              }}
            />
            <p id="rte-link-help" className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}>
              {error ?? (existing ? "Clear the box to remove the link." : "For an email, use mailto:name@example.com.")}
            </p>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{existing ? "Save link" : "Add link"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
