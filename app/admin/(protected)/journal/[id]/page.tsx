import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { z } from "zod";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { moveToTrash } from "@/lib/admin/actions/content";
import { savePost } from "@/lib/admin/actions/journal";
import { categoryOptions, listMediaOptions } from "@/lib/admin/data";
import { buildSpec } from "@/lib/admin/form/spec";
import { loadPost } from "@/lib/admin/loaders";
import { postFormSchema } from "@/lib/admin/schemas";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { InTrash } from "@/components/admin/in-trash";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Edit post" };

export default function EditPostPage({ params }: PageProps<"/admin/journal/[id]">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <EditPost params={params} />
    </Suspense>
  );
}

async function EditPost({ params }: Pick<PageProps<"/admin/journal/[id]">, "params">) {
  await ownerOrLogin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [post, media, categories] = await Promise.all([loadPost(id), listMediaOptions(), categoryOptions()]);
  if (!post) notFound();
  const back = { href: "/admin/journal", label: "All posts" };
  if (post.deleted) return <InTrash title={post.value.title} back={back} />;

  return (
    <div className="grid gap-6">
      <PageHeader title={post.value.title} status={post.status} back={back} viewHref={`/journal/${post.slug}`}>
        <ConfirmAction
          action={moveToTrash.bind(null, "post", id)}
          redirect="/admin/journal"
          trigger={
            <>
              <Trash2 data-icon="inline-start" aria-hidden />
              Move to Trash
            </>
          }
          title={`Move ${post.value.title} to the Trash?`}
          description="It disappears from the site straight away. You can restore it from the Trash for 30 days."
          confirmLabel="Move to Trash"
          destructive
        />
      </PageHeader>
      <SchemaForm
        key={id}
        spec={buildSpec(postFormSchema)}
        initial={post.value}
        action={savePost.bind(null, id)}
        media={media}
        options={{ categories }}
      />
    </div>
  );
}
