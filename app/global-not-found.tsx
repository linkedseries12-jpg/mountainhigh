import type { Metadata } from "next";
import { SiteDocument } from "@/components/site/site-document";
import { NotFoundContent } from "@/components/site/not-found-content";
import { getSiteSettings } from "@/lib/content/queries";

// The site has two root layouts, app/(site) and app/admin, so a URL that
// matches no route at all is rendered here (experimental.globalNotFound).
export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getSiteSettings();
  return { title: `Page not found · ${brand.legalName}`, robots: { index: false } };
}

export default function GlobalNotFound() {
  return (
    <SiteDocument>
      <NotFoundContent />
    </SiteDocument>
  );
}
