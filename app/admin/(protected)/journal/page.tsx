import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { listPostRows } from "@/lib/admin/data";
import { Button } from "@/components/admin/ui/button";
import { ContentList } from "@/components/admin/content-list";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Journal" };

export default function JournalPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Journal />
    </Suspense>
  );
}

async function Journal() {
  await ownerOrLogin();
  const rows = await listPostRows();
  return (
    <div className="grid gap-6">
      <PageHeader title="Journal" description="Stories and guides for the journal, newest first. Drafts and scheduled posts are at the top.">
        <Button asChild size="lg" className="h-10">
          <Link href="/admin/journal/new">
            <Plus data-icon="inline-start" aria-hidden />
            New post
          </Link>
        </Button>
      </PageHeader>
      {rows.length ? (
        <ContentList rows={rows} editBase="/admin/journal" />
      ) : (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No posts yet. Write your first one.</p>
      )}
    </div>
  );
}
