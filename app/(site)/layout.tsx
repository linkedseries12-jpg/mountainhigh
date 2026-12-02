import type { Metadata } from "next";
import { SiteDocument } from "@/components/site/site-document";
import { siteMetadata } from "@/lib/content/metadata";

// Root layout for the public site. The admin (app/admin) is a separate root
// layout, so the public styles, fonts, nav and footer never load there.

export function generateMetadata(): Promise<Metadata> {
  return siteMetadata();
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <SiteDocument>{children}</SiteDocument>;
}
