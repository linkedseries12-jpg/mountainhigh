"use client";

import Link from "next/link";
import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ExternalLink, GripVertical } from "lucide-react";
import type { ListRow } from "@/lib/admin/data";
import type { SaveResult } from "@/lib/admin/form/types";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./page-header";

type Props = {
  rows: ListRow[];
  /** Base address of each row's edit page, e.g. "/admin/treks". */
  editBase: string;
  /** Saves the new order (a server action bound to its type). */
  reorderAction: (ids: string[]) => Promise<SaveResult>;
  noun: string;
};

/**
 * A list whose order is the order on the site. Drag a row by its handle, or
 * focus the handle and use Space, the arrow keys, then Space again. The new
 * order saves straight away.
 */
export function SortableList({ rows: initial, editBase, reorderAction, noun }: Props) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [synced, setSynced] = useState(initial);
  const [, startTransition] = useTransition();
  // dnd-kit numbers its ids from a global counter, which differs between the
  // server and the browser; a React id keeps them the same.
  const dndId = useId();
  // New rows from the server (after a create or a trash) replace the local copy.
  if (synced !== initial) {
    setSynced(initial);
    setRows(initial);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = rows.findIndex((r) => r.id === active.id);
    const to = rows.findIndex((r) => r.id === over.id);
    const before = rows;
    const next = arrayMove(rows, from, to);
    setRows(next);
    startTransition(async () => {
      const result = await reorderAction(next.map((r) => r.id)).catch(() => null);
      if (!result?.ok) {
        setRows(before);
        toast.error(result?.message ?? "Couldn't save the new order. Try again.");
        return;
      }
      toast.success(result.message);
      router.refresh();
    });
  };

  if (!rows.length) return null;

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable: `To move a ${noun}, press Space, use the up and down arrows, then press Space to drop it or Escape to cancel.`,
        },
      }}
    >
      <SortableContext items={rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
        <ul className="divide-y rounded-xl border bg-card">
          {rows.map((row) => (
            <SortableRow key={row.id} row={row} editHref={`${editBase}/${row.id}`} noun={noun} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableRow({ row, editHref, noun }: { row: ListRow; editHref: string; noun: string }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: row.id,
    attributes: { roleDescription: `sortable ${noun}` },
  });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("relative flex items-center gap-2 bg-card py-2 pr-3 pl-1 first:rounded-t-xl last:rounded-b-xl", isDragging && "z-10 shadow-lg")}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        className="relative z-10 grid size-9 shrink-0 cursor-grab touch-none place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 active:cursor-grabbing"
        aria-label={`Move ${row.title}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" aria-hidden />
      </button>
      <Link
        href={editHref}
        className="grid min-w-0 flex-1 gap-0.5 rounded-md px-1 py-1 outline-none after:absolute after:inset-0 after:content-[''] focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <span className="truncate font-medium">{row.title}</span>
        {row.subtitle && <span className="truncate text-sm text-muted-foreground">{row.subtitle}</span>}
      </Link>
      {row.status && <StatusBadge status={row.status} />}
      {row.publicPath && row.status === "published" && (
        <a
          href={row.publicPath}
          target="_blank"
          rel="noopener"
          className="relative z-10 grid size-9 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          aria-label={`View ${row.title} on the site`}
        >
          <ExternalLink className="size-4" aria-hidden />
        </a>
      )}
    </li>
  );
}
