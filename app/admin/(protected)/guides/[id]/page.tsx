import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { z } from "zod";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { moveToTrash } from "@/lib/admin/actions/content";
import { saveGuide } from "@/lib/admin/actions/guides";
import { listMediaOptions } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { loadGuide } from "@/lib/admin/loaders";
import { guideFormSchema } from "@/lib/admin/schemas";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { InTrash } from "@/components/admin/in-trash";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Edit guide" };

export default function EditGuidePage({ params }: PageProps<"/admin/guides/[id]">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <EditGuide params={params} />
    </Suspense>
  );
}

async function EditGuide({ params }: Pick<PageProps<"/admin/guides/[id]">, "params">) {
  await ownerOrLogin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [guide, media] = await Promise.all([loadGuide(id), listMediaOptions()]);
  if (!guide) notFound();
  const title = guide.value.name || "Unnamed guide";
  const back = { href: "/admin/guides", label: "All guides" };
  if (guide.deleted) return <InTrash title={title} back={back} />;

  return (
    <div className="grid gap-6">
      <PageHeader title={title} status={guide.status} back={back} viewHref="/guides">
        <ConfirmAction
          action={moveToTrash.bind(null, "guide", id)}
          redirect="/admin/guides"
          trigger={
            <>
              <Trash2 data-icon="inline-start" aria-hidden />
              Move to Trash
            </>
          }
          title={`Move ${title} to the Trash?`}
          description="Their card disappears from the Guides page straight away. You can restore it from the Trash for 30 days."
          confirmLabel="Move to Trash"
          destructive
        />
      </PageHeader>
      <SchemaForm key={id} spec={buildSpec(guideFormSchema)} initial={guide.value} action={saveGuide.bind(null, id)} media={media} />
    </div>
  );
}
