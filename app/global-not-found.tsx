import type { Metadata } from "next";
import { SiteDocument } from "@/components/site/site-document";
import { NotFoundContent } from "@/components/site/not-found-content";

// The site has two root layouts, app/(site) and app/admin, so a URL that
// matches no route at all is rendered here (experimental.globalNotFound).
export const metadata: Metadata = {
  title: "Page not found · Mountain High Trekking",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <SiteDocument>
      <NotFoundContent />
    </SiteDocument>
  );
}
