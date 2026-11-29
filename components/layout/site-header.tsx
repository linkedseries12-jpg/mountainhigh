"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, MountainSnow } from "lucide-react";
import { clsx } from "clsx";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/destinations", label: "Destinations" },
  { href: "/treks", label: "Treks" },
  { href: "/guides", label: "Our Guides" },
  { href: "/journal", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-40 transition-all duration-500",
        scrolled
          ? "bg-bone/85 backdrop-blur-md border-b border-charcoal/10"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10 flex items-center justify-between h-16 md:h-20">
        <Link
          href="/"
          aria-label="Mountain High Trekking — home"
          className="flex items-center gap-2 font-serif text-lg md:text-xl tracking-tight"
        >
          <MountainSnow
            className={clsx(
              "h-6 w-6 transition-colors",
              scrolled ? "text-forest" : "text-bone drop-shadow"
            )}
            aria-hidden
          />
          <span
            className={clsx(
              "transition-colors font-serif",
              scrolled ? "text-charcoal" : "text-bone drop-shadow"
            )}
          >
            Mountain High
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "text-[13px] uppercase tracking-[0.18em] transition-colors",
                scrolled
                  ? "text-charcoal/80 hover:text-forest"
                  : "text-bone/90 hover:text-bone"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/booking"
          className={clsx(
            "hidden lg:inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.2em] px-5 py-2.5 rounded-full border transition-all",
            scrolled
              ? "bg-forest text-bone border-forest hover:bg-forest-dark"
              : "bg-bone/10 text-bone border-bone/40 hover:bg-bone hover:text-forest"
          )}
        >
          Book Your Adventure
        </Link>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          className={clsx(
            "lg:hidden p-2 -mr-2 transition-colors",
            scrolled ? "text-charcoal" : "text-bone"
          )}
        >
          <Menu className="h-6 w-6" aria-hidden />
        </button>
      </div>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile menu"
        className={clsx(
          "lg:hidden fixed inset-0 z-50 transition-opacity duration-300",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close menu backdrop"
          className="absolute inset-0 bg-charcoal/70"
        />
        <div
          className={clsx(
            "absolute top-0 right-0 h-full w-[88%] max-w-md bg-bone shadow-2xl",
            "transition-transform duration-500 ease-out",
            open ? "translate-x-0" : "translate-x-full"
          )}
        >
          <div className="flex items-center justify-between px-6 h-16 md:h-20 border-b border-charcoal/10">
            <span className="font-serif text-lg text-charcoal">Menu</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="p-2 -mr-2 text-charcoal hover:text-ember transition-colors"
            >
              <X className="h-6 w-6" aria-hidden />
            </button>
          </div>
          <nav aria-label="Mobile primary" className="flex flex-col px-6 py-6">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-4 border-b border-charcoal/10 font-serif text-2xl text-charcoal hover:text-forest transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/booking"
              onClick={() => setOpen(false)}
              className="mt-8 inline-flex items-center justify-center bg-forest text-bone text-[12px] uppercase tracking-[0.2em] px-6 py-4 rounded-full hover:bg-forest-dark transition-colors"
            >
              Book Your Adventure
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
