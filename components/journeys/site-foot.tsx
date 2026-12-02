// Site footer: the Himal Journeys Template's closing strip (MIT, see
// ./TEMPLATE-LICENSE.md) carrying the call to action, plus the site's link
// columns. All copy comes from the site settings; empty fields are hidden.

import Link from "next/link";
import type { SiteSettings } from "@/lib/content/schemas/site-settings";
import { Arrow, Peak } from "./icons";
import type { NavLink } from "./site-nav";

export function SiteFoot({
  settings,
  links,
  destinations,
}: {
  settings: SiteSettings;
  links: NavLink[];
  destinations: { slug: string; name: string }[];
}) {
  const { brand, contact, footer, nav } = settings;
  // Hardcoded on purpose: `new Date()` breaks prerender under cacheComponents.
  // Bump this when a new calendar year starts.
  const year = 2026;
  // Same order as before: the booking link sits just above Contact.
  const navigate = [
    ...links.filter((l) => l.href !== "/contact"),
    ...(nav.cta ? [{ href: "/booking", label: nav.cta }] : []),
    ...links.filter((l) => l.href === "/contact"),
  ];
  const reach = [contact.address, contact.email, contact.phone].some(Boolean);

  return (
    <footer className="hj hj-foot">
      <div className="hj-foot-top">
        <div>
          {(footer.ctaHeading || footer.ctaAccent) && (
            <h2 className="hj-foot-h">
              {footer.ctaHeading} {footer.ctaAccent && <span className="hj-serif">{footer.ctaAccent}</span>}
            </h2>
          )}
          {footer.ctaText && <p>{footer.ctaText}</p>}
          {footer.ctaButton && (
            <Link className="hj-foot-cta" href="/booking">
              {footer.ctaButton}
              <Arrow />
            </Link>
          )}
        </div>
        {(footer.replyNote || footer.tagline) && (
          <small className="hj-foot-tag">
            {footer.replyNote}
            {footer.replyNote && footer.tagline && <br />}
            {footer.tagline}
          </small>
        )}
      </div>

      <div className="hj-foot-cols">
        <div>
          <Link className="hj-foot-brand" href="/">
            <i>
              <Peak />
            </i>
            {brand.name}
          </Link>
          {footer.blurb && <p>{footer.blurb}</p>}
        </div>
        <div>
          <h3>Navigate</h3>
          <ul>
            {navigate.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        {destinations.length > 0 && (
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
        )}
        {reach && (
          <div>
            <h3>Reach us</h3>
            <ul>
              {contact.address && <li>{contact.address}</li>}
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
              )}
              {contact.phone && (
                <li>
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <div className="hj-foot-base">
        <p>
          &copy; {year} {brand.legalName}. All rights reserved.
        </p>
        <nav aria-label="Legal">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
    </footer>
  );
}
