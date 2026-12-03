import type { Metadata } from "next";
import { Suspense } from "react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { saveCategory } from "@/lib/admin/actions/categories";
import { buildSpec } from "@/lib/admin/form/spec";
import { categoryFormSchema } from "@/lib/admin/schemas";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "New category" };

export default function NewCategoryPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <NewCategory />
    </Suspense>
  );
}

async function NewCategory() {
  await ownerOrLogin();
  return (
    <div className="grid gap-6">
      <PageHeader title="New category" back={{ href: "/admin/categories", label: "All categories" }} />
      <SchemaForm
        spec={buildSpec(categoryFormSchema)}
        initial={{ name: "", slug: "" }}
        action={saveCategory.bind(null, null)}
        media={[]}
        isNew
        submitLabel="Create category"
      />
    </div>
  );
}
