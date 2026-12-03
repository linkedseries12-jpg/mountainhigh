import Link from "next/link";
import { Button } from "@/components/admin/ui/button";
import { PageHeader } from "./page-header";

/** Shown instead of the form when an item is in the Trash. */
export function InTrash({ title, back }: { title: string; back: { href: string; label: string } }) {
  return (
    <div className="grid gap-6">
      <PageHeader title={title} back={back} />
      <div className="grid justify-items-start gap-3 rounded-xl border border-dashed p-6">
        <p>This item is in the Trash. Restore it to edit it again.</p>
        <Button asChild variant="outline" size="lg" className="h-10">
          <Link href="/admin/trash">Open the Trash</Link>
        </Button>
      </div>
    </div>
  );
}
