import type { Metadata } from "next";
import { Suspense } from "react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { saveSettings } from "@/lib/admin/actions/pages";
import { listMediaOptions } from "@/lib/admin/data";
import { loadSettings } from "@/lib/admin/loaders";
import { settingsSpec } from "@/lib/admin/page-forms";
import { SchemaForm } from "@/components/admin/form/schema-form";
import { FormSkeleton } from "@/components/admin/form-skeleton";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  await ownerOrLogin();
  const [value, media] = await Promise.all([loadSettings(), listMediaOptions()]);
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Settings"
        description="Business details, menu labels, the footer, the page-not-found screen and search defaults. Contact details left empty are hidden on the site."
      />
      <SchemaForm spec={settingsSpec()} initial={value} action={saveSettings} media={media} />
    </div>
  );
}
