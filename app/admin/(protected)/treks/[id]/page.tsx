import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { z } from "zod";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { moveToTrash } from "@/lib/admin/actions/content";
import { saveTrek } from "@/lib/admin/actions/treks";
import { destinationOptions, listMediaOptions } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { loadTrek } from "@/lib/admin/loaders";
import { trekFormSchema } from "@/lib/admin/schemas";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { InTrash } from "@/components/admin/in-trash";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Edit trek" };

export default function EditTrekPage({ params }: PageProps<"/admin/treks/[id]">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <EditTrek params={params} />
    </Suspense>
  );
}

async function EditTrek({ params }: Pick<PageProps<"/admin/treks/[id]">, "params">) {
  await ownerOrLogin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [trek, media, destinations] = await Promise.all([loadTrek(id), listMediaOptions(), destinationOptions()]);
  if (!trek) notFound();
  const back = { href: "/admin/treks", label: "All treks" };
  if (trek.deleted) return <InTrash title={trek.value.title} back={back} />;

  return (
    <div className="grid gap-6">
      <PageHeader title={trek.value.title} status={trek.status} back={back} viewHref={`/treks/${trek.slug}`}>
        <ConfirmAction
          action={moveToTrash.bind(null, "trek", id)}
          redirect="/admin/treks"
          trigger={
            <>
              <Trash2 data-icon="inline-start" aria-hidden />
              Move to Trash
            </>
          }
          title={`Move ${trek.value.title} to the Trash?`}
          description="It disappears from the site straight away. You can restore it from the Trash for 30 days."
          confirmLabel="Move to Trash"
          destructive
        />
      </PageHeader>
      <SchemaForm
        key={id}
        spec={buildSpec(trekFormSchema)}
        initial={trek.value}
        action={saveTrek.bind(null, id)}
        media={media}
        options={{ destinations }}
      />
    </div>
  );
}
