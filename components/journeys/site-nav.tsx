"use client";

// Site nav ported from the Himal Journeys Template by Kedhareswer Naidu (MIT),
// see ./TEMPLATE-LICENSE.md. A transparent bar over each page's opening
// section that morphs into a floating glass pill once you scroll past it. An
// ink pill on two springs follows the pointer and, once the nav is a pill,
// marks the current page. It clips an inverted copy of the labels, so text
// flips colour mid-letter.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CircleArrow, Peak } from "./icons";
import { springStep, useReducedMotion } from "./shared";

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/destinations", label: "Destinations" },
  { href: "/treks", label: "Treks" },
  { href: "/guides", label: "Our Guides" },
  { href: "/journal", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

// Every page opens with a dark full-width section. Next keeps visited routes
// mounted but hidden, so skip anything that is not rendered.
function openingSection(): HTMLElement | null {
  const main = document.getElementById("main");
  if (!main) return null;
  for (const s of Array.from(main.querySelectorAll("section"))) {
    if (s.getClientRects().length) return s;
  }
  return null;
}

export function SiteNav() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const row = useRef<HTMLDivElement | null>(null);
  const ink = useRef<HTMLDivElement | null>(null);
  const [hover, setHover] = useState("");
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const s = useRef({ l: 0, r: 0, vl: 0, vr: 0, tl: 0, tr: 0, raf: 0, init: false });

  const active = LINKS.find((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))?.href ?? "";
  // Over the opening section the pill only follows the pointer; as a floating pill it marks the current page.
  const target = hover || (compact ? active : "");

  useEffect(() => {
    let first: HTMLElement | null = null;
    let raf = 0;
    const check = () => {
      raf = 0;
      if (!first || !first.isConnected || !first.getClientRects().length) first = openingSection();
      setCompact(first ? first.getBoundingClientRect().bottom < 90 : window.scrollY > 40);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  useEffect(() => {
    const el = row.current;
    const pill = ink.current;
    if (!el || !pill) return;
    const link = el.querySelector<HTMLElement>(`[data-id="${target}"]`);
    const W = el.clientWidth;
    const st = s.current;
    if (link) {
      st.tl = link.offsetLeft;
      st.tr = W - (link.offsetLeft + link.offsetWidth);
    } else {
      const mid = st.init ? st.l + (W - st.l - st.r) / 2 : W / 2;
      st.tl = mid;
      st.tr = W - mid;
    }
    const paint = () => (pill.style.clipPath = `inset(0 ${st.r.toFixed(2)}px 0 ${st.l.toFixed(2)}px round 999px)`);
    if (!st.init || reduced) {
      st.l = st.tl;
      st.r = st.tr;
      st.init = true;
      paint();
      return;
    }
    // The leading edge darts ahead and the trailing edge catches up.
    const goingRight = st.tl > st.l;
    let last = performance.now();
    cancelAnimationFrame(st.raf);
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      [st.l, st.vl] = springStep(st.l, st.vl, st.tl, dt, goingRight ? 150 : 420, goingRight ? 17 : 34);
      [st.r, st.vr] = springStep(st.r, st.vr, st.tr, dt, goingRight ? 420 : 150, goingRight ? 34 : 17);
      paint();
      if (Math.abs(st.l - st.tl) + Math.abs(st.r - st.tr) + Math.abs(st.vl) + Math.abs(st.vr) > 0.3) {
        st.raf = requestAnimationFrame(tick);
      }
    };
    st.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(st.raf);
  }, [target, reduced, compact]);

  return (
    <div className="hj hj-navwrap">
      <nav className="hj-nav" data-compact={compact ? "" : undefined} aria-label="Primary">
        <Link className="hj-brand" href="/" onClick={() => setOpen(false)}>
          <i>
            <Peak />
          </i>
          Mountain High
        </Link>

        <div className="hj-links" ref={row} onMouseLeave={() => setHover("")}>
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              data-id={l.href}
              className="hj-link"
              aria-current={active === l.href ? "page" : undefined}
              onMouseEnter={() => setHover(l.href)}
              onFocus={() => setHover(l.href)}
              onBlur={() => setHover("")}
            >
              {l.label}
            </Link>
          ))}
          <div className="hj-links-ink" ref={ink} aria-hidden="true">
            {LINKS.map((l) => (
              <span key={l.href} className="hj-link">
                {l.label}
              </span>
            ))}
          </div>
        </div>

        <Link className="hj-login" href="/booking">
          <CircleArrow />
          Book Your Adventure
        </Link>

        <button
          className="hj-menu"
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="hj-drop"
          onClick={() => setOpen((o) => !o)}
        >
          <i />
          <i />
        </button>
        <div className="hj-drop" id="hj-drop" data-open={open ? "" : undefined}>
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active === l.href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <Link className="hj-drop-cta" href="/booking" onClick={() => setOpen(false)}>
            Book Your Adventure
          </Link>
        </div>
      </nav>
    </div>
  );
}
