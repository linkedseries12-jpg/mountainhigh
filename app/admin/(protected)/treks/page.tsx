import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { reorder } from "@/lib/admin/actions/content";
import { listTrekRows } from "@/lib/admin/data";
import { Button } from "@/components/admin/ui/button";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";
import { SortableList } from "@/components/admin/sortable-list";

export const metadata: Metadata = { title: "Treks" };

export default function TreksPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Treks />
    </Suspense>
  );
}

async function Treks() {
  await ownerOrLogin();
  const rows = await listTrekRows();
  return (
    <div className="grid gap-6">
      <PageHeader title="Treks" description="Drag to change the order treks appear in on the site.">
        <Button asChild size="lg" className="h-10">
          <Link href="/admin/treks/new">
            <Plus data-icon="inline-start" aria-hidden />
            New trek
          </Link>
        </Button>
      </PageHeader>
      {rows.length ? (
        <SortableList rows={rows} editBase="/admin/treks" reorderAction={reorder.bind(null, "trek")} noun="trek" />
      ) : (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No treks yet. Add your first one.</p>
      )}
    </div>
  );
}
