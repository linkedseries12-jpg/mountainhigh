import Link from "next/link";
import { MountainSnow, Camera, Share2, Play, Mail } from "lucide-react";

const QUICK = [
  { href: "/about", label: "About" },
  { href: "/destinations", label: "Destinations" },
  { href: "/treks", label: "Treks" },
  { href: "/guides", label: "Our Guides" },
  { href: "/journal", label: "Journal" },
  { href: "/booking", label: "Book Your Adventure" },
  { href: "/contact", label: "Contact" },
];

const DESTINATIONS = [
  { href: "/destinations/darjeeling", label: "Darjeeling" },
  { href: "/destinations/kalimpong", label: "Kalimpong" },
  { href: "/destinations/sikkim", label: "Sikkim" },
  { href: "/destinations/dooars", label: "Dooars" },
  { href: "/destinations/neora-valley", label: "Neora Valley" },
  { href: "/destinations/nepal", label: "Nepal" },
  { href: "/destinations/bhutan", label: "Bhutan" },
];

export function SiteFooter() {
  // Hardcoded on purpose: `new Date()` breaks prerender under cacheComponents.
  // Bump this when a new calendar year starts.
  const year = 2026;
  return (
    <footer className="bg-forest text-bone/90 mt-24">
      <div className="mx-auto max-w-7xl px-5 md:px-10 pt-20 pb-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-serif text-2xl text-bone"
            >
              <MountainSnow className="h-7 w-7" aria-hidden />
              Mountain High
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-bone/75">
              Himalayan treks and backpacking journeys guided by locals who
              have walked these trails their whole lives. Based in Siliguri,
              West Bengal — exploring Sikkim, Darjeeling, Nepal, Bhutan,
              Neora Valley and the lesser-known passes in between.
            </p>
            <p className="mt-6 font-serif text-lg text-ember italic">
              Explore the Untamed Trails of the Himalayas.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-bone/60">
              Navigate
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {QUICK.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-ember transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-bone/60">
              Destinations
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {DESTINATIONS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-ember transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-bone/60">
              Reach us
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>Siliguri, West&nbsp;Bengal, India</li>
              <li>
                <a
                  href="mailto:support@mountainhigh.in"
                  className="hover:text-ember transition-colors inline-flex items-center gap-2"
                >
                  <Mail className="h-4 w-4" aria-hidden />
                  support@mountainhigh.in
                </a>
              </li>
            </ul>
            <div className="mt-6 flex items-center gap-4">
              <a
                aria-label="Instagram"
                href="#"
                className="text-bone/70 hover:text-ember transition-colors"
              >
                <Camera className="h-5 w-5" aria-hidden />
              </a>
              <a
                aria-label="Facebook"
                href="#"
                className="text-bone/70 hover:text-ember transition-colors"
              >
                <Share2 className="h-5 w-5" aria-hidden />
              </a>
              <a
                aria-label="YouTube"
                href="#"
                className="text-bone/70 hover:text-ember transition-colors"
              >
                <Play className="h-5 w-5" aria-hidden />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-bone/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-bone/60">
          <p>
            © {year} Mountain High Trekking. All rights reserved. Contact and
            social details are placeholders pending verification.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-ember transition-colors">
              Privacy Policy
            </Link>
            <Link href="/contact" className="hover:text-ember transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
