import type { ReactNode } from "react";
import { Inter_Tight, Playfair_Display } from "next/font/google";
import "@/app/globals.css";
import "@/components/journeys/journeys.css";
import { SiteNav } from "@/components/journeys/site-nav";
import { SiteFoot } from "@/components/journeys/site-foot";
import { RevealScript } from "@/components/ui/reveal-script";

// The public site's <html> shell, shared by app/(site)/layout.tsx and
// app/global-not-found.tsx. The admin has its own root layout (app/admin),
// so none of these styles, fonts or chrome reach it.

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

export function SiteDocument({ children }: { children: ReactNode }) {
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
