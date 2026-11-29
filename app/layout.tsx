import type { Metadata } from "next";
import { Inter_Tight, Playfair_Display } from "next/font/google";
import "./globals.css";
import "@/components/journeys/journeys.css";
import { SiteNav } from "@/components/journeys/site-nav";
import { SiteFoot } from "@/components/journeys/site-foot";
import { RevealScript } from "@/components/ui/reveal-script";

// The Himal Journeys template's faces: Inter Tight for everything, with
// Playfair Display italic for the accents (see app/globals.css tokens).
const interTight = Inter_Tight({
  variable: "--font-hj-sans",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-hj-serif",
  subsets: ["latin"],
  style: ["italic"],
  weight: ["600"],
  display: "swap",
});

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
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bone text-charcoal selection:bg-ember/25 selection:text-charcoal">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-forest focus:text-bone focus:px-4 focus:py-2 focus:rounded"
        >
          Skip to content
        </a>
        <SiteNav />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFoot />
        <RevealScript />
      </body>
    </html>
  );
}
