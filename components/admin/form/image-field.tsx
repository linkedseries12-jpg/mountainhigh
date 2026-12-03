"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ImageIcon, Search } from "lucide-react";
import type { MediaOption } from "@/lib/admin/form/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/admin/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/admin/ui/dialog";
import { Input } from "@/components/admin/ui/input";
import { useFormMedia } from "./schema-form";

// Picks an image from the media library. Uploading new images comes with the
// media library itself (Phase 4); for now the library holds the site's photos.

type Props = { id: string; label: string; value: string | null; onChange: (id: string | null) => void };

export function ImageField({ id, label, value, onChange }: Props) {
  const media = useFormMedia();
  const [open, setOpen] = useState(false);
  const current = value ? media.find((m) => m.id === value) : undefined;

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative grid size-28 shrink-0 place-items-center overflow-hidden rounded-md border bg-muted">
        {current ? (
          <Image src={current.url} alt={current.alt} fill sizes="112px" className="object-cover" />
        ) : (
          <ImageIcon className="size-6 text-muted-foreground" aria-hidden />
        )}
      </div>
      <div className="grid min-w-0 flex-1 gap-2">
        <p className="text-sm text-muted-foreground">
          {current ? current.alt || "This image has no description yet." : value ? "This image was deleted." : "No image chosen."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button id={id} type="button" variant="outline" size="lg" className="h-9" onClick={() => setOpen(true)}>
            {value ? "Change image" : "Choose image"}
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="lg" className="h-9" onClick={() => onChange(null)}>
              Remove
            </Button>
          )}
        </div>
      </div>
      <MediaPicker
        open={open}
        onOpenChange={setOpen}
        label={label}
        media={media}
        selected={value}
        onPick={(picked) => {
          onChange(picked);
          setOpen(false);
        }}
      />
    </div>
  );
}

function MediaPicker({
  open,
  onOpenChange,
  label,
  media,
  selected,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  media: MediaOption[];
  selected: string | null;
  onPick: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? media.filter((m) => m.alt.toLowerCase().includes(q)) : media;
  }, [media, query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] grid-rows-[auto_auto_1fr] sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Choose an image</DialogTitle>
          <DialogDescription>For “{label}”. Pick one of the photos in your library.</DialogDescription>
        </DialogHeader>
        <div className="relative">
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
        <div className="min-h-0 overflow-y-auto">
          {shown.length ? (
            <ul className="grid grid-cols-2 gap-3 p-1 sm:grid-cols-3 md:grid-cols-4">
              {shown.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => onPick(m.id)}
                    aria-pressed={m.id === selected}
                    className={cn(
                      "group grid w-full gap-1.5 rounded-md p-1 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      m.id === selected && "ring-2 ring-primary"
                    )}
                  >
                    <span className="relative block aspect-[4/3] overflow-hidden rounded bg-muted">
                      <Image src={m.url} alt="" fill sizes="(min-width: 768px) 180px, 45vw" className="object-cover transition-transform group-hover:scale-[1.03]" />
                    </span>
                    <span className="line-clamp-2 text-xs text-muted-foreground">{m.alt || "No description"}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {media.length ? "No images match that search." : "Your media library is empty."}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
