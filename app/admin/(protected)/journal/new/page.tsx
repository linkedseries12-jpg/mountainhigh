import type { Metadata } from "next";
import { Suspense } from "react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { savePost } from "@/lib/admin/actions/journal";
import { categoryOptions, listMediaOptions } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { postFormSchema } from "@/lib/admin/schemas";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "New post" };

export default function NewPostPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <NewPost />
    </Suspense>
  );
}

async function NewPost() {
  await ownerOrLogin();
  const [media, categories] = await Promise.all([listMediaOptions(), categoryOptions()]);
  // Every field's default, with the required title left for the owner to fill.
  const initial = { ...postFormSchema.parse({ title: "-" }), title: "" };
  return (
    <div className="grid gap-6">
      <PageHeader
        title="New post"
        description="It starts as a draft, so nothing shows on the site until you publish or schedule it."
        back={{ href: "/admin/journal", label: "All posts" }}
      />
      <SchemaForm
        spec={buildSpec(postFormSchema)}
        initial={initial}
        action={savePost.bind(null, null)}
        media={media}
        options={{ categories }}
        isNew
        submitLabel="Create post"
      />
    </div>
  );
}
