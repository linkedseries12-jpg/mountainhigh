// Site footer: the Himal Journeys Template's closing strip (MIT, see
// ./TEMPLATE-LICENSE.md) carrying the old final call to action, plus the site's
// link columns. All copy is from the previous footer and FinalCTA section.

import Link from "next/link";
import { destinations } from "@/data/destinations";
import { Arrow, Peak } from "./icons";

const NAVIGATE = [
  { href: "/about", label: "About" },
  { href: "/destinations", label: "Destinations" },
  { href: "/treks", label: "Treks" },
  { href: "/guides", label: "Our Guides" },
  { href: "/journal", label: "Journal" },
  { href: "/booking", label: "Book Your Adventure" },
  { href: "/contact", label: "Contact" },
];

export function SiteFoot() {
  // Hardcoded on purpose: `new Date()` breaks prerender under cacheComponents.
  // Bump this when a new calendar year starts.
  const year = 2026;
  return (
    <footer className="hj hj-foot">
      <div className="hj-foot-top">
        <div>
          <h2 className="hj-foot-h">
            Your next story begins <span className="hj-serif">in the mountains.</span>
          </h2>
          <p>
            Tell us where you want to go. We&rsquo;ll help you plan a journey worth remembering &mdash; matched to
            your pace, your interests and the season.
          </p>
          <Link className="hj-foot-cta" href="/booking">
            Plan Your Adventure
            <Arrow />
          </Link>
        </div>
        <small className="hj-foot-tag">
          We reply personally, usually within two working days.
          <br />
          Explore the Untamed Trails of the Himalayas.
        </small>
      </div>

      <div className="hj-foot-cols">
        <div>
          <Link className="hj-foot-brand" href="/">
            <i>
              <Peak />
            </i>
            Mountain High
          </Link>
          <p>
            Himalayan treks and backpacking journeys guided by locals who have walked these trails their whole lives.
            Based in Siliguri, West Bengal &mdash; exploring Sikkim, Darjeeling, Nepal, Bhutan, Neora Valley and the
            lesser-known passes in between.
          </p>
        </div>
        <div>
          <h3>Navigate</h3>
          <ul>
            {NAVIGATE.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Destinations</h3>
          <ul>
            {destinations.map((d) => (
              <li key={d.slug}>
                <Link href={`/destinations/${d.slug}`}>{d.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Reach us</h3>
          <ul>
            <li>Siliguri, West&nbsp;Bengal, India</li>
            <li>
              <a href="mailto:support@mountainhigh.in">support@mountainhigh.in</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="hj-foot-base">
        <p>
          &copy; {year} Mountain High Trekking. All rights reserved. Contact details are placeholders pending
          verification.
        </p>
        <nav aria-label="Legal">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
    </footer>
  );
}
