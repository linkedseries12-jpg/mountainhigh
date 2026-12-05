"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useEffectEvent, useId, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Search, Trash2, Upload } from "lucide-react";
import { getMediaUsage, saveMediaAlt, trashMedia } from "@/lib/admin/actions/media";
import type { LibraryItem } from "@/lib/admin/data";
import type { MediaUse } from "@/lib/media/usage";
import { cn } from "@/lib/utils";
import { ACCEPT_IMAGES, uploadImage } from "@/components/admin/media/upload";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/admin/ui/badge";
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

// The media library: every photo, with upload (button or drop anywhere on the
// page), descriptions, where each one is used, and Move to Trash for the ones
// nothing uses.

type Filter = "all" | "undescribed" | "unused";
type Pending = { key: string; name: string; percent: number };

export function MediaLibrary({ items }: { items: LibraryItem[] }) {
  const router = useRouter();
  const [, startRefresh] = useTransition();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [uploads, setUploads] = useState<Pending[]>([]);
  const [dragging, setDragging] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  // Where the open photo is used, tagged with its id so a slow answer for a
  // photo that's since been closed is ignored.
  const [usage, setUsage] = useState<{ id: string; uses: MediaUse[] } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const refresh = () => startRefresh(() => router.refresh());

  const counts = useMemo(
    () => ({ undescribed: items.filter((m) => !m.alt.trim()).length, unused: items.filter((m) => !m.used).length }),
    [items]
  );
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (m) =>
        (filter === "all" || (filter === "undescribed" ? !m.alt.trim() : !m.used)) &&
        (!q || m.alt.toLowerCase().includes(q))
    );
  }, [items, query, filter]);
  const open = openId ? items.find((m) => m.id === openId) : undefined;

  const openDetail = (id: string) => {
    setOpenId(id);
    getMediaUsage(id)
      .catch(() => [])
      .then((uses) => setUsage({ id, uses }));
  };

  const startUploads = (files: File[]) => {
    let done = 0;
    for (const file of files) {
      const key = crypto.randomUUID();
      setUploads((u) => [...u, { key, name: file.name, percent: 0 }]);
      void uploadImage(file, (percent) =>
        setUploads((u) => u.map((x) => (x.key === key ? { ...x, percent } : x)))
      ).then((result) => {
        setUploads((u) => u.filter((x) => x.key !== key));
        done += 1;
        if (!result.ok) toast.error(result.message);
        else if (files.length === 1) openDetail(result.media.id); // Straight to its description.
        if (done === files.length) {
          if (files.length > 1) toast.success("Uploads finished. Add a description to each new photo.");
          refresh();
        }
      });
    }
  };

  // Drop photos anywhere on the page.
  const onDrop = useEffectEvent((files: File[]) => startUploads(files));
  useEffect(() => {
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    let depth = 0;
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth += 1;
      setDragging(true);
    };
    const over = (e: DragEvent) => {
      if (hasFiles(e)) e.preventDefault();
    };
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) setDragging(false);
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      onDrop(Array.from(e.dataTransfer?.files ?? []));
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  }, []);

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: `All (${items.length})` },
    { value: "undescribed", label: `Needs a description (${counts.undescribed})` },
    { value: "unused", label: `Not used (${counts.unused})` },
  ];

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Media"
        description="Every photo on the site. Drop photos anywhere on this page to upload them."
      >
        <Button type="button" size="lg" className="h-10" onClick={() => fileInput.current?.click()}>
          <Upload data-icon="inline-start" aria-hidden />
          Upload photos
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
            startUploads(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            placeholder="Search by description"
            aria-label="Search images by description"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-10 pl-9"
          />
        </div>
        <div role="group" aria-label="Show" className="flex flex-wrap gap-1">
          {filters.map((f) => (
            <Button
              key={f.value}
              type="button"
              variant={filter === f.value ? "secondary" : "ghost"}
              size="lg"
              className="h-10"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      {uploads.length || shown.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {uploads.map((u) => (
            <li key={u.key} className="grid gap-1.5" role="status">
              <span className="grid aspect-[4/3] place-items-center content-center gap-1 rounded-lg bg-muted text-sm">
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
                onClick={() => openDetail(m.id)}
                className="group grid w-full gap-1.5 rounded-lg text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <span className="relative block aspect-[4/3] overflow-hidden rounded-lg border bg-muted">
                  <Image
                    src={m.url}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 45vw"
                    className="object-cover transition-transform group-hover:scale-[1.03]"
                  />
                  {!m.used && (
                    <Badge variant="secondary" className="absolute top-2 left-2">
                      Not used
                    </Badge>
                  )}
                </span>
                <span className={cn("line-clamp-2 text-sm", m.alt ? "text-muted-foreground" : "font-medium text-destructive")}>
                  {m.alt || "Needs a description"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          {items.length
            ? "No photos match."
            : "Your media library is empty. Upload a photo, or drop one anywhere on this page."}
        </p>
      )}

      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-background/85 p-6">
          <p className="rounded-xl border-2 border-dashed border-primary px-10 py-16 text-center text-lg font-medium">
            Drop photos to upload them
          </p>
        </div>
      )}

      {open && (
        <MediaDetail
          key={open.id}
          item={open}
          usage={usage?.id === open.id ? usage.uses : null}
          onClose={() => setOpenId(null)}
          onChanged={refresh}
        />
      )}
    </div>
  );
}

const bytes = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const kind = (type: string) => type.replace("image/", "").replace("jpeg", "JPEG").replace("png", "PNG").replace("webp", "WebP").replace("avif", "AVIF");
const uploadedOn = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(iso));

function MediaDetail({
  item,
  usage,
  onClose,
  onChanged,
}: {
  item: LibraryItem;
  usage: MediaUse[] | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [alt, setAlt] = useState(item.alt);
  const [altError, setAltError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [saving, startSaving] = useTransition();
  const [trashing, startTrashing] = useTransition();
  const altId = useId();
  const changed = alt.trim() !== item.alt;
  const inUse = usage === null || usage.length > 0;

  const save = () =>
    startSaving(async () => {
      const result = await saveMediaAlt(item.id, alt).catch(() => null);
      if (!result?.ok) {
        setAltError(result?.fieldErrors?.alt ?? result?.message ?? "Couldn't save the description. Try again.");
        return;
      }
      toast.success(result.message);
      onChanged();
    });

  const trash = () =>
    startTrashing(async () => {
      const result = await trashMedia(item.id).catch(() => null);
      if (!result?.ok) {
        toast.error(result?.message ?? "Something went wrong. Check your connection and try again.");
        setConfirming(false);
        return;
      }
      toast.success(result.message);
      onClose();
      onChanged();
    });

  return (
    <Dialog open onOpenChange={(o) => !o && !trashing && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Photo details</DialogTitle>
          <DialogDescription>
            {item.width && item.height ? `${item.width} × ${item.height} · ` : ""}
            {kind(item.contentType)} · {bytes(item.size)} · Uploaded {uploadedOn(item.createdAt)}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <a
            href={item.url}
            target="_blank"
            rel="noopener"
            className="relative block aspect-[4/3] overflow-hidden rounded-lg border bg-muted outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            aria-label="Open the full-size photo in a new tab"
          >
            <Image src={item.url} alt="" fill sizes="(min-width: 768px) 360px, 90vw" className="object-contain" />
          </a>

          <div className="grid content-start gap-5">
            <form
              className="grid gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <Label htmlFor={altId}>Description</Label>
              <Textarea
                id={altId}
                rows={3}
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
              <Button type="submit" size="lg" className="h-10 w-fit" disabled={!changed || saving}>
                {saving ? "Saving…" : "Save description"}
              </Button>
            </form>

            <div className="grid gap-2">
              <h3 className="text-sm font-medium">Where it&rsquo;s used</h3>
              {usage === null ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Checking…
                </p>
              ) : usage.length ? (
                <ul className="grid gap-1 text-sm">
                  {usage.map((u) => (
                    <li key={u.href}>
                      <Link href={u.href} className="underline underline-offset-4 hover:text-foreground">
                        {u.label}
                      </Link>
                      {u.inTrash && <span className="text-muted-foreground"> (in the Trash)</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Nothing on the site uses this photo.</p>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
          {confirming ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm">Move this photo to the Trash? You can restore it for 30 days.</span>
              <Button type="button" variant="destructive" size="lg" className="h-10" disabled={trashing} onClick={trash}>
                {trashing ? "Working…" : "Move to Trash"}
              </Button>
              <Button type="button" variant="ghost" size="lg" className="h-10" disabled={trashing} onClick={() => setConfirming(false)}>
                Keep it
              </Button>
            </div>
          ) : (
            <div className="grid gap-1">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-10 w-fit"
                disabled={inUse}
                onClick={() => setConfirming(true)}
              >
                <Trash2 data-icon="inline-start" aria-hidden />
                Move to Trash
              </Button>
              {usage && usage.length > 0 && (
                <p className="text-xs text-muted-foreground">Choose another photo where this one is used before deleting it.</p>
              )}
            </div>
          )}
          <Button type="button" variant="ghost" size="lg" className="h-10" onClick={onClose} disabled={trashing}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
