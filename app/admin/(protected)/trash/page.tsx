import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { deleteForever, restoreFromTrash } from "@/lib/admin/actions/content";
import { listTrash, purgeExpiredTrash, TRASH_DAYS } from "@/lib/admin/data";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Trash" };

const typeLabel = { trek: "Trek", destination: "Destination", guide: "Guide", post: "Journal post", media: "Image" } as const;

export default function TrashPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Trash />
    </Suspense>
  );
}

async function Trash() {
  await ownerOrLogin();
  // Anything past its 30 days goes first, so the list only shows what can still be restored.
  await purgeExpiredTrash();
  const rows = await listTrash();
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Trash"
        description={`Items stay here for ${TRASH_DAYS} days, hidden from the site, then they are deleted for good.`}
      />
      {rows.length ? (
        <ul className="divide-y rounded-xl border bg-card">
          {rows.map((row) => {
            const { daysLeft } = row;
            return (
              <li key={`${row.type}-${row.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                {row.thumb && (
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-md border bg-muted">
                    <Image src={row.thumb} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                )}
                <div className="mr-auto grid min-w-0 gap-0.5">
                  <span className="truncate font-medium">{row.title}</span>
                  <span className="text-sm text-muted-foreground">
                    {typeLabel[row.type]} · deleted for good in {daysLeft} {daysLeft === 1 ? "day" : "days"}
                  </span>
                </div>
                <div className="flex gap-2">
                  <ConfirmAction
                    action={restoreFromTrash.bind(null, row.type, row.id)}
                    noConfirm
                    trigger={
                      <>
                        <RotateCcw data-icon="inline-start" aria-hidden />
                        Restore
                      </>
                    }
                    title=""
                    description=""
                    confirmLabel=""
                  />
                  <ConfirmAction
                    action={deleteForever.bind(null, row.type, row.id)}
                    triggerVariant="ghost"
                    trigger={
                      <>
                        <Trash2 data-icon="inline-start" aria-hidden />
                        Delete for good
                      </>
                    }
                    title={`Delete ${row.title} for good?`}
                    description="This can't be undone."
                    confirmLabel="Delete for good"
                    destructive
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">The Trash is empty.</p>
      )}
    </div>
  );
}
