import type { Metadata } from "next";
import { Suspense } from "react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { saveDestination } from "@/lib/admin/actions/destinations";
import { listMediaOptions } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { destinationFormSchema } from "@/lib/admin/schemas";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "New destination" };

export default function NewDestinationPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <NewDestination />
    </Suspense>
  );
}

async function NewDestination() {
  await ownerOrLogin();
  const media = await listMediaOptions();
  const initial = { ...destinationFormSchema.parse({ name: "-" }), name: "" };
  return (
    <div className="grid gap-6">
      <PageHeader
        title="New destination"
        description="It starts as a draft, so nothing shows on the site until you publish it."
        back={{ href: "/admin/destinations", label: "All destinations" }}
      />
      <SchemaForm
        spec={buildSpec(destinationFormSchema)}
        initial={initial}
        action={saveDestination.bind(null, null)}
        media={media}
        isNew
        submitLabel="Create destination"
      />
    </div>
  );
}
