"use client";

import Image from "next/image";
import { useId, useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { ImageIcon, Loader2, Search, Upload } from "lucide-react";
import { saveMediaAlt } from "@/lib/admin/actions/media";
import type { MediaOption } from "@/lib/admin/form/types";
import { cn } from "@/lib/utils";
import { ACCEPT_IMAGES, droppedFiles, isFileDrag, uploadImage } from "@/components/admin/media/upload";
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
import { Textarea } from "@/components/admin/ui/textarea";
import { useFormMediaLibrary } from "./schema-form";

// An image from the media library. Choose one, upload a new one, or drop a
// photo onto the field. Every image needs a description before it's used, so
// the picker asks for one when it's missing.

type Props = { id: string; label: string; value: string | null; onChange: (id: string | null) => void };

export function ImageField({ id, label, value, onChange }: Props) {
  const { media, putMedia } = useFormMediaLibrary();
  const [picking, setPicking] = useState<{ choice: string | null } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const current = value ? media.find((m) => m.id === value) : undefined;

  const uploadDropped = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setProgress(0);
    const result = await uploadImage(file, setProgress);
    setProgress(null);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    putMedia(result.media);
    // The new photo still needs a description, which the picker asks for.
    setPicking({ choice: result.media.id });
  };

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-4 rounded-md transition-shadow",
        dragging && "ring-2 ring-primary ring-offset-4 ring-offset-card"
      )}
      onDragOver={(e) => {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        setDragging(false);
        void uploadDropped(droppedFiles(e.dataTransfer.files));
      }}
    >
      <div className="relative grid size-28 shrink-0 place-items-center overflow-hidden rounded-md border bg-muted">
        {current ? (
          <Image src={current.url} alt={current.alt} fill sizes="112px" className="object-cover" />
        ) : (
          <ImageIcon className="size-6 text-muted-foreground" aria-hidden />
        )}
        {progress !== null && (
          <div className="absolute inset-0 grid place-items-center bg-background/80 text-sm font-medium" role="status">
            {Math.round(progress)}%
          </div>
        )}
      </div>
      <div className="grid min-w-0 flex-1 gap-2">
        <p className="text-sm text-muted-foreground">
          {progress !== null
            ? "Uploading…"
            : current
              ? current.alt || "This image needs a description. Choose it again to add one."
              : value
                ? "This image was deleted."
                : "No image chosen. You can drop a photo here."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            id={id}
            type="button"
            variant="outline"
            size="lg"
            className="h-9"
            disabled={progress !== null}
            onClick={() => setPicking({ choice: value })}
          >
            {value ? "Change image" : "Choose image"}
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="lg" className="h-9" onClick={() => onChange(null)}>
              Remove
            </Button>
          )}
        </div>
      </div>
      {picking && (
        <MediaPicker
          label={label}
          initialChoice={picking.choice}
          onClose={() => setPicking(null)}
          onPick={(picked) => {
            onChange(picked);
            setPicking(null);
          }}
        />
      )}
    </div>
  );
}

type Upload = { key: string; name: string; percent: number };

/**
 * The library in a dialog. Mount it to open it. Uploads land in the grid and
 * are selected straight away; "Use this image" saves a new or changed
 * description first.
 */
export function MediaPicker({
  label,
  initialChoice,
  onPick,
  onClose,
}: {
  label: string;
  initialChoice: string | null;
  /** The chosen image, with its address and description as saved. */
  onPick: (id: string, item: MediaOption) => void;
  onClose: () => void;
}) {
  const { media, putMedia } = useFormMediaLibrary();
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<MediaOption | null>(() => media.find((m) => m.id === initialChoice) ?? null);
  const [alt, setAlt] = useState(chosen?.alt ?? "");
  const [altError, setAltError] = useState<string | null>(null);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragging, setDragging] = useState(false);
  const [saving, startSaving] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const altInput = useRef<HTMLTextAreaElement>(null);
  const altId = useId();

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? media.filter((m) => m.alt.toLowerCase().includes(q)) : media;
  }, [media, query]);

  const choose = (m: MediaOption) => {
    setChosen(m);
    setAlt(m.alt);
    setAltError(null);
  };

  const startUploads = (files: File[]) => {
    for (const file of files) {
      const key = crypto.randomUUID();
      setUploads((u) => [...u, { key, name: file.name, percent: 0 }]);
      void uploadImage(file, (percent) =>
        setUploads((u) => u.map((x) => (x.key === key ? { ...x, percent } : x)))
      ).then((result) => {
        setUploads((u) => u.filter((x) => x.key !== key));
        if (!result.ok) {
          toast.error(result.message);
          return;
        }
        putMedia(result.media);
        choose(result.media);
        requestAnimationFrame(() => altInput.current?.focus());
      });
    }
  };

  const confirm = () => {
    if (!chosen) return;
    const text = alt.trim();
    if (!text) {
      setAltError("Describe the photo before using it. Screen readers read this aloud, and search engines use it.");
      altInput.current?.focus();
      return;
    }
    if (text === chosen.alt) {
      onPick(chosen.id, chosen);
      return;
    }
    startSaving(async () => {
      const result = await saveMediaAlt(chosen.id, text).catch(() => null);
      if (!result?.ok) {
        setAltError(result?.fieldErrors?.alt ?? result?.message ?? "Couldn't save the description. Try again.");
        return;
      }
      const updated = { ...chosen, alt: text };
      putMedia(updated);
      onPick(chosen.id, updated);
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-[90dvh] grid-rows-[auto_auto_minmax(0,1fr)_auto] sm:max-w-3xl"
        onDragOver={(e) => {
          if (!isFileDrag(e)) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(e) => {
          if (!isFileDrag(e)) return;
          e.preventDefault();
          setDragging(false);
          startUploads(droppedFiles(e.dataTransfer.files));
        }}
      >
        <DialogHeader>
          <DialogTitle>Choose an image</DialogTitle>
          <DialogDescription>For “{label}”. Pick a photo from your library, or upload a new one.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-48 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              type="search"
              placeholder="Search by description"
              aria-label="Search images by description"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button type="button" variant="outline" size="lg" className="h-9" onClick={() => fileInput.current?.click()}>
            <Upload data-icon="inline-start" aria-hidden />
            Upload
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPT_IMAGES}
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              startUploads(droppedFiles(e.target.files));
              e.target.value = "";
            }}
          />
        </div>

        <div
          className={cn(
            "relative min-h-40 overflow-y-auto rounded-md",
            dragging && "outline-2 outline-dashed outline-primary"
          )}
        >
          {dragging && (
            <p className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-background/85 font-medium">
              Drop photos to upload them
            </p>
          )}
          {uploads.length || shown.length ? (
            <ul className="grid grid-cols-2 gap-3 p-1 sm:grid-cols-3 md:grid-cols-4">
              {uploads.map((u) => (
                <li key={u.key} className="grid gap-1.5 p-1" role="status">
                  <span className="grid aspect-[4/3] place-items-center rounded bg-muted text-sm">
                    <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden />
                    {Math.round(u.percent)}%
                  </span>
                  <span className="truncate text-xs text-muted-foreground">Uploading {u.name}</span>
                </li>
              ))}
              {shown.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => choose(m)}
                    onDoubleClick={() => m.alt && onPick(m.id, m)}
                    aria-pressed={m.id === chosen?.id}
                    className={cn(
                      "group grid w-full gap-1.5 rounded-md p-1 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      m.id === chosen?.id && "ring-2 ring-primary"
                    )}
                  >
                    <span className="relative block aspect-[4/3] overflow-hidden rounded bg-muted">
                      <Image
                        src={m.url}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 180px, 45vw"
                        className="object-cover transition-transform group-hover:scale-[1.03]"
                      />
                    </span>
                    <span className={cn("line-clamp-2 text-xs", m.alt ? "text-muted-foreground" : "font-medium text-destructive")}>
                      {m.alt || "Needs a description"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {media.length ? "No images match that search." : "Your media library is empty. Upload a photo, or drop one here."}
            </p>
          )}
        </div>

        <DialogFooter className="flex-col items-stretch gap-3 sm:flex-row sm:items-end sm:justify-between">
          {chosen ? (
            <div className="grid flex-1 gap-1.5">
              <Label htmlFor={altId}>Description of the chosen photo</Label>
              <Textarea
                ref={altInput}
                id={altId}
                rows={2}
                maxLength={300}
                value={alt}
                aria-invalid={altError ? true : undefined}
                aria-describedby={`${altId}-help`}
                placeholder="For example: Prayer flags on the ridge above Sandakphu at sunrise"
                onChange={(e) => {
                  setAlt(e.target.value);
                  setAltError(null);
                }}
              />
              <p id={`${altId}-help`} className={cn("text-xs", altError ? "text-destructive" : "text-muted-foreground")}>
                {altError ?? "What the photo shows, in a sentence. Changing it updates the photo everywhere it's used."}
              </p>
            </div>
          ) : (
            <p className="flex-1 text-sm text-muted-foreground">Select a photo to use it.</p>
          )}
          <div className="flex gap-2">
            <Button type="button" variant="ghost" size="lg" className="h-10" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" size="lg" className="h-10" disabled={!chosen || saving} onClick={confirm}>
              {saving ? "Saving…" : "Use this image"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
