"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Scroll reveal for `.reveal` blocks and the direct children of
 * `[data-stagger]` containers. Their hidden starting state lives in
 * globals.css.
 *
 * The entrance is played with the Web Animations API instead of toggling
 * classes. This component sits in the root layout, so its effect can run
 * before the page below it has hydrated, and editing class or style
 * attributes on server-rendered markup at that point makes React report a
 * hydration mismatch. element.animate() leaves the markup untouched.
 *
 * The layout persists across client-side navigations, so the scan re-runs
 * whenever the pathname changes.
 */

const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const DURATION_MS = 900;
const KEYFRAMES: Keyframe[] = [
  { opacity: 0, translate: "0 24px" },
  { opacity: 1, translate: "0 0" },
];

// Next keeps previously visited routes mounted (hidden), so remember what has
// already played rather than replaying it on the way back.
const played = new WeakSet<Element>();

function play(el: Element, delay = 0) {
  if (played.has(el)) return;
  played.add(el);
  el.animate(KEYFRAMES, {
    duration: DURATION_MS,
    delay,
    easing: EASING,
    fill: "both",
  });
}

export function RevealScript() {
  const pathname = usePathname();

  useEffect(() => {
    // Reduced motion: globals.css already shows everything at rest.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          play(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );

    // Cascade the reveal across a stagger container's direct children.
    const staggerIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const container = entry.target as HTMLElement;
          staggerIO.unobserve(container);
          const step = Number(container.dataset.stagger) || 80;
          const startDelay = Number(container.dataset.staggerDelay) || 0;
          Array.from(container.children).forEach((child, i) =>
            play(child, startDelay + i * step)
          );
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    document.querySelectorAll(".reveal").forEach((el) => {
      if (!played.has(el)) io.observe(el);
    });
    document
      .querySelectorAll("[data-stagger]")
      .forEach((el) => staggerIO.observe(el));

    return () => {
      io.disconnect();
      staggerIO.disconnect();
    };
  }, [pathname]);

  return null;
}
