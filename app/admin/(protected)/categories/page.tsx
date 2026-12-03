import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { reorder } from "@/lib/admin/actions/content";
import { listCategoryRows } from "@/lib/admin/data";
import { Button } from "@/components/admin/ui/button";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";
import { SortableList } from "@/components/admin/sortable-list";

export const metadata: Metadata = { title: "Journal categories" };

export default function CategoriesPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Categories />
    </Suspense>
  );
}

async function Categories() {
  await ownerOrLogin();
  const rows = await listCategoryRows();
  return (
    <div className="grid gap-6">
      <PageHeader title="Journal categories" description="The topics journal posts are filed under. Drag to change their order.">
        <Button asChild size="lg" className="h-10">
          <Link href="/admin/categories/new">
            <Plus data-icon="inline-start" aria-hidden />
            New category
          </Link>
        </Button>
      </PageHeader>
      {rows.length ? (
        <SortableList rows={rows} editBase="/admin/categories" reorderAction={reorder.bind(null, "category")} noun="category" />
      ) : (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No categories yet.</p>
      )}
    </div>
  );
}
