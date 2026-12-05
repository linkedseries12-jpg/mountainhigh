import { Suspense, type ReactNode } from "react";
import { Inter_Tight, Playfair_Display } from "next/font/google";
import "@/app/globals.css";
import "@/components/journeys/journeys.css";
import { SiteNav } from "@/components/journeys/site-nav";
import { SiteFoot } from "@/components/journeys/site-foot";
import { RevealScript } from "@/components/ui/reveal-script";
import { IntroGateScript } from "@/components/site/intro-gate";
import { PreviewBanner } from "@/components/site/preview-banner";
import { getPage, getSiteSettings, listDestinations } from "@/lib/content/queries";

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

export async function SiteDocument({ children }: { children: ReactNode }) {
  const [settings, destinations, intro] = await Promise.all([getSiteSettings(), listDestinations(), getPage("intro")]);
  const { nav, brand } = settings;
  // The Trek | Yoga switch reuses the intro's hold-button labels.
  const switchLabels = { trek: intro.data.buttons.trek, yoga: intro.data.buttons.yoga };
  const links = [
    { href: "/about", label: nav.about },
    { href: "/destinations", label: nav.destinations },
    { href: "/treks", label: nav.treks },
    { href: "/guides", label: nav.guides },
    { href: "/journal", label: nav.journal },
    { href: "/contact", label: nav.contact },
  ].filter((l) => l.label);
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bone text-charcoal selection:bg-ember/25 selection:text-charcoal">
        <IntroGateScript />
        <Suspense fallback={null}>
          <PreviewBanner />
        </Suspense>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-forest focus:text-bone focus:px-4 focus:py-2 focus:rounded"
        >
          Skip to content
        </a>
        <SiteNav brand={brand.name} links={links} cta={nav.cta} side="trek" switchLabels={switchLabels} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFoot
          settings={settings}
          links={links}
          destinations={destinations.map(({ slug, name }) => ({ slug, name }))}
        />
        <RevealScript />
      </body>
    </html>
  );
}
