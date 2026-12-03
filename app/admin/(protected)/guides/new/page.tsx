import type { Metadata } from "next";
import { Suspense } from "react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { saveGuide } from "@/lib/admin/actions/guides";
import { listMediaOptions } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { guideFormSchema } from "@/lib/admin/schemas";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "New guide" };

export default function NewGuidePage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <NewGuide />
    </Suspense>
  );
}

async function NewGuide() {
  await ownerOrLogin();
  const media = await listMediaOptions();
  return (
    <div className="grid gap-6">
      <PageHeader
        title="New guide"
        description="Guides start as drafts. Add a name before publishing."
        back={{ href: "/admin/guides", label: "All guides" }}
      />
      <SchemaForm
        spec={buildSpec(guideFormSchema)}
        initial={guideFormSchema.parse({})}
        action={saveGuide.bind(null, null)}
        media={media}
        isNew
        submitLabel="Add guide"
      />
    </div>
  );
}
