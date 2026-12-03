import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { reorder } from "@/lib/admin/actions/content";
import { listDestinationRows } from "@/lib/admin/data";
import { Button } from "@/components/admin/ui/button";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";
import { SortableList } from "@/components/admin/sortable-list";

export const metadata: Metadata = { title: "Destinations" };

export default function DestinationsPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Destinations />
    </Suspense>
  );
}

async function Destinations() {
  await ownerOrLogin();
  const rows = await listDestinationRows();
  return (
    <div className="grid gap-6">
      <PageHeader title="Destinations" description="Drag to change the order destinations appear in on the site.">
        <Button asChild size="lg" className="h-10">
          <Link href="/admin/destinations/new">
            <Plus data-icon="inline-start" aria-hidden />
            New destination
          </Link>
        </Button>
      </PageHeader>
      {rows.length ? (
        <SortableList
          rows={rows}
          editBase="/admin/destinations"
          reorderAction={reorder.bind(null, "destination")}
          noun="destination"
        />
      ) : (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No destinations yet.</p>
      )}
    </div>
  );
}
