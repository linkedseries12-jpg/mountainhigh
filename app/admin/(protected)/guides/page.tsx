import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { reorder } from "@/lib/admin/actions/content";
import { listGuideRows } from "@/lib/admin/data";
import { Button } from "@/components/admin/ui/button";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";
import { SortableList } from "@/components/admin/sortable-list";

export const metadata: Metadata = { title: "Guides" };

export default function GuidesPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Guides />
    </Suspense>
  );
}

async function Guides() {
  await ownerOrLogin();
  const rows = await listGuideRows();
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Guides"
        description="Published guides show on the Guides page in this order. The team section stays hidden until one is published."
      >
        <Button asChild size="lg" className="h-10">
          <Link href="/admin/guides/new">
            <Plus data-icon="inline-start" aria-hidden />
            New guide
          </Link>
        </Button>
      </PageHeader>
      {rows.length ? (
        <SortableList rows={rows} editBase="/admin/guides" reorderAction={reorder.bind(null, "guide")} noun="guide" />
      ) : (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No guides yet.</p>
      )}
    </div>
  );
}
