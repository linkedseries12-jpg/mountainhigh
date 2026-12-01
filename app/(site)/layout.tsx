import type { Metadata } from "next";
import { SiteDocument } from "@/components/site/site-document";

// Root layout for the public site. The admin (app/admin) is a separate root
// layout, so the public styles, fonts, nav and footer never load there.

export const metadata: Metadata = {
  metadataBase: new URL("https://mountainhigh.in"),
  title: {
    default: "Mountain High Trekking — Explore the Untamed Trails of the Himalayas",
    template: "%s · Mountain High Trekking",
  },
  description:
    "Himalayan trekking and backpacking with experienced local guides. Darjeeling, Sikkim, Nepal, Bhutan, Neora Valley, Kalimpong, Dooars — authentic journeys on lesser-known trails.",
  keywords: [
    "Himalayan trekking",
    "Sikkim trekking",
    "Darjeeling treks",
    "Sandakphu trek",
    "Goechala trek",
    "Neora Valley",
    "Eastern Himalayas",
    "Nepal trekking",
    "Bhutan trekking",
    "local Himalayan guides",
  ],
  authors: [{ name: "Mountain High Trekking" }],
  openGraph: {
    title: "Mountain High Trekking — Explore the Untamed Trails of the Himalayas",
    description:
      "Authentic Himalayan treks with local guides. Lesser-known trails across Sikkim, Darjeeling, Nepal and Bhutan.",
    url: "https://mountainhigh.in",
    siteName: "Mountain High Trekking",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mountain High Trekking",
    description:
      "Himalayan treks with local guides. Lesser-known trails across the Eastern Himalayas.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <SiteDocument>{children}</SiteDocument>;
}
