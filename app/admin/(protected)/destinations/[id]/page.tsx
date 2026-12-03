import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { z } from "zod";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { moveToTrash } from "@/lib/admin/actions/content";
import { saveDestination } from "@/lib/admin/actions/destinations";
import { listMediaOptions } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { loadDestination } from "@/lib/admin/loaders";
import { destinationFormSchema } from "@/lib/admin/schemas";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { InTrash } from "@/components/admin/in-trash";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Edit destination" };

export default function EditDestinationPage({ params }: PageProps<"/admin/destinations/[id]">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <EditDestination params={params} />
    </Suspense>
  );
}

async function EditDestination({ params }: Pick<PageProps<"/admin/destinations/[id]">, "params">) {
  await ownerOrLogin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [destination, media] = await Promise.all([loadDestination(id), listMediaOptions()]);
  if (!destination) notFound();
  const back = { href: "/admin/destinations", label: "All destinations" };
  if (destination.deleted) return <InTrash title={destination.value.name} back={back} />;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={destination.value.name}
        status={destination.status}
        back={back}
        viewHref={`/destinations/${destination.slug}`}
        description="Treks are added to a destination from each trek's own form."
      >
        <ConfirmAction
          action={moveToTrash.bind(null, "destination", id)}
          redirect="/admin/destinations"
          trigger={
            <>
              <Trash2 data-icon="inline-start" aria-hidden />
              Move to Trash
            </>
          }
          title={`Move ${destination.value.name} to the Trash?`}
          description="Its page disappears from the site straight away, and its treks stop linking to it. You can restore it from the Trash for 30 days."
          confirmLabel="Move to Trash"
          destructive
        />
      </PageHeader>
      <SchemaForm
        key={id}
        spec={buildSpec(destinationFormSchema)}
        initial={destination.value}
        action={saveDestination.bind(null, id)}
        media={media}
      />
    </div>
  );
}
