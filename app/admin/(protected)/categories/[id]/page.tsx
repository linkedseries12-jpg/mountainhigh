import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { z } from "zod";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { deleteCategory, saveCategory } from "@/lib/admin/actions/categories";
import { buildSpec } from "@/lib/admin/form/spec";
import { loadCategory } from "@/lib/admin/loaders";
import { categoryFormSchema } from "@/lib/admin/schemas";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Edit category" };

export default function EditCategoryPage({ params }: PageProps<"/admin/categories/[id]">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <EditCategory params={params} />
    </Suspense>
  );
}

async function EditCategory({ params }: Pick<PageProps<"/admin/categories/[id]">, "params">) {
  await ownerOrLogin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const category = await loadCategory(id);
  if (!category) notFound();

  return (
    <div className="grid gap-6">
      <PageHeader title={category.value.name} back={{ href: "/admin/categories", label: "All categories" }}>
        <ConfirmAction
          action={deleteCategory.bind(null, id)}
          trigger={
            <>
              <Trash2 data-icon="inline-start" aria-hidden />
              Delete
            </>
          }
          title={`Delete ${category.value.name}?`}
          description="This can't be undone. Posts filed under it stay, without a category."
          confirmLabel="Delete category"
          destructive
        />
      </PageHeader>
      <SchemaForm
        key={id}
        spec={buildSpec(categoryFormSchema)}
        initial={category.value}
        action={saveCategory.bind(null, id)}
        media={[]}
      />
    </div>
  );
}
