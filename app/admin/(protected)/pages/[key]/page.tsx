import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { savePage } from "@/lib/admin/actions/pages";
import { listMediaOptions, trekOptions } from "@/lib/admin/data";
import { loadPage } from "@/lib/admin/loaders";
import { pageFormSpec, pageInfo, pageKeySchema } from "@/lib/admin/page-forms";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";

export async function generateMetadata({ params }: PageProps<"/admin/pages/[key]">): Promise<Metadata> {
  const key = pageKeySchema.safeParse((await params).key);
  return { title: key.success ? pageInfo[key.data].title : "Page" };
}

export default function EditPage({ params }: PageProps<"/admin/pages/[key]">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/pages/[key]">, "params">) {
  await ownerOrLogin();
  const parsed = pageKeySchema.safeParse((await params).key);
  if (!parsed.success) notFound();
  const key = parsed.data;
  const [value, media, treks] = await Promise.all([
    loadPage(key),
    listMediaOptions(),
    key === "home" ? trekOptions() : Promise.resolve([]),
  ]);
  const info = pageInfo[key];
  return (
    <div className="grid gap-6">
      <PageHeader
        title={info.title}
        description={info.description}
        back={{ href: "/admin/pages", label: "All pages" }}
        viewHref={info.path}
      />
      <SchemaForm
        key={key}
        spec={pageFormSpec(key)}
        initial={value}
        action={savePage.bind(null, key)}
        media={media}
        options={{ treks }}
      />
    </div>
  );
}
