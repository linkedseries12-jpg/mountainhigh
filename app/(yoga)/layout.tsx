import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter_Tight, Playfair_Display } from "next/font/google";
import "@/app/globals.css";
import "@/components/journeys/journeys.css";
import "@/components/yoga/yoga.css";
import { SiteNav } from "@/components/journeys/site-nav";
import { SunMark } from "@/components/yoga/icons";
import { whatsappLink, yogaSectionLinks } from "@/components/yoga/links";
import { SITE_URL } from "@/lib/content/metadata";
import { getPage } from "@/lib/content/queries";

// Root layout for the yoga section (/yoga), Surya Narayan Yoga Studio, reached
// from the "Yoga" button on the home intro. It wears the trekking site's
// layout and nav, with the studio's own name, mark and warm palette.

// The trekking site's faces. Latin Extended carries the rupee sign.
const interTight = Inter_Tight({
  variable: "--font-hj-sans",
  subsets: ["latin", "latin-ext"],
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
  metadataBase: new URL(SITE_URL),
  robots: { index: true, follow: true },
};

export default async function YogaLayout({ children }: { children: ReactNode }) {
  const [{ data }, intro] = await Promise.all([getPage("yoga"), getPage("intro")]);
  // The Trek | Yoga switch reuses the intro's hold-button labels.
  const switchLabels = { trek: intro.data.buttons.trek, yoga: intro.data.buttons.yoga };
  const wa = whatsappLink(data.contact.whatsapp);
  return (
    <html lang="en" className={`${interTight.variable} ${playfair.variable} h-full antialiased`}>
      <body className="yg min-h-full flex flex-col text-charcoal">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-charcoal focus:text-bone focus:px-4 focus:py-2 focus:rounded"
        >
          Skip to content
        </a>
        <SiteNav
          brand={data.brand.short || data.brand.name}
          links={yogaSectionLinks(data)}
          cta={wa ? data.nav.cta : ""}
          homeHref="/yoga"
          mark={<SunMark />}
          ctaHref={wa}
          ctaExternal
          side="yoga"
          switchLabels={switchLabels}
        />
        <main id="main" className="flex-1">
          {children}
        </main>
      </body>
    </html>
  );
}
