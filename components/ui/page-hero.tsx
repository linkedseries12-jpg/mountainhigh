import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

// Opening section for every inner page: a shorter take on the home page's
// Himal Journeys hero (see components/journeys/TEMPLATE-LICENSE.md). Photo with
// the template's tint, glass pill label, centred tight-sans headline with an
// optional Playfair italic accent, and words that rise in out of a blur.
// Styles live in components/journeys/journeys.css under "inner-page hero".

type Crumb = { href: string; label: string };

export function PageHero({
  image,
  alt = "",
  crumbs,
  current,
  eyebrow,
  title,
  accent,
  titleSize = "lg",
  lede,
  children,
}: {
  /** Background photo. Without one the hero is plain navy. */
  image?: string;
  alt?: string;
  /** Breadcrumb trail before the current page. */
  crumbs?: Crumb[];
  current?: string;
  eyebrow?: string;
  title: string;
  /** Words set after the title in the Playfair italic accent. */
  accent?: string;
  titleSize?: "lg" | "md";
  lede?: ReactNode;
  /** Extra content under the lede, such as fact tiles. */
  children?: ReactNode;
}) {
  return (
    <section className="hj hj-phero">
      {image && (
        <div className="hj-phero-bg">
          <Image src={image} alt={alt} fill priority sizes="100vw" />
        </div>
      )}
      <div className="hj-phero-tint" data-plain={image ? undefined : ""} aria-hidden="true" />
      <div className="hj-phero-in">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="hj-phero-crumbs hj-rise" style={{ animationDelay: "120ms" }}>
            <ol>
              {crumbs.map((c) => (
                <li key={c.href} className="contents">
                  <Link href={c.href}>{c.label}</Link>
                  <ChevronRight aria-hidden />
                </li>
              ))}
              {current && <li aria-current="page">{current}</li>}
            </ol>
          </nav>
        )}
        {eyebrow && (
          <span className="hj-phero-eyebrow hj-rise" style={{ animationDelay: "200ms" }}>
            {eyebrow}
          </span>
        )}
        <h1 className="hj-rise" data-size={titleSize} style={{ animationDelay: "300ms" }}>
          {title}
          {accent && (
            <>
              {" "}
              <span className="hj-serif">{accent}</span>
            </>
          )}
        </h1>
        {lede && (
          <p className="hj-phero-lede hj-rise" style={{ animationDelay: "450ms" }}>
            {lede}
          </p>
        )}
        {children && (
          <div className="hj-phero-extra hj-rise" style={{ animationDelay: "600ms" }}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
