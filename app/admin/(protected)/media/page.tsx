import type { Metadata } from "next";
import { Suspense } from "react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { listMediaLibrary } from "@/lib/admin/data";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { MediaLibrary } from "@/components/admin/media/media-library";

export const metadata: Metadata = { title: "Media" };

export default function MediaPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Media />
    </Suspense>
  );
}

async function Media() {
  await ownerOrLogin();
  const items = await listMediaLibrary();
  return <MediaLibrary items={items} />;
}
