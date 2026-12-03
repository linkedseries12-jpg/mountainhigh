import type { Metadata } from "next";
import { Suspense } from "react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { saveTrek } from "@/lib/admin/actions/treks";
import { destinationOptions, listMediaOptions } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { trekFormSchema } from "@/lib/admin/schemas";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "New trek" };

export default function NewTrekPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <NewTrek />
    </Suspense>
  );
}

async function NewTrek() {
  await ownerOrLogin();
  const [media, destinations] = await Promise.all([listMediaOptions(), destinationOptions()]);
  // Every field's default, with the required name left for the owner to fill.
  const initial = { ...trekFormSchema.parse({ title: "-" }), title: "" };
  return (
    <div className="grid gap-6">
      <PageHeader
        title="New trek"
        description="It starts as a draft, so nothing shows on the site until you publish it."
        back={{ href: "/admin/treks", label: "All treks" }}
      />
      <SchemaForm
        spec={buildSpec(trekFormSchema)}
        initial={initial}
        action={saveTrek.bind(null, null)}
        media={media}
        options={{ destinations }}
        isNew
        submitLabel="Create trek"
      />
    </div>
  );
}
