import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { pageInfo, pageOrder } from "@/lib/admin/page-forms";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Pages" };

export default function PagesIndex() {
  return (
    <Suspense fallback={null}>
      <Pages />
    </Suspense>
  );
}

async function Pages() {
  await ownerOrLogin();
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Pages"
        description="The words and photos on each fixed page. Saving a page updates the site straight away."
      />
      <ul className="divide-y rounded-xl border bg-card">
        {pageOrder.map((key) => (
          <li key={key}>
            <Link
              href={`/admin/pages/${key}`}
              className="flex items-center gap-4 px-4 py-3 outline-none first:rounded-t-xl last:rounded-b-xl hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="font-medium">{pageInfo[key].title}</span>
                <span className="text-sm text-muted-foreground">{pageInfo[key].description}</span>
              </span>
              <span className="hidden text-sm text-muted-foreground sm:inline">{pageInfo[key].path}</span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
