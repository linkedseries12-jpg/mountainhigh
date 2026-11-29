"use client";

// Motion helpers ported from the Himal Journeys Template by Kedhareswer Naidu
// (MIT), see ./TEMPLATE-LICENSE.md.

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const m = window.matchMedia(REDUCED);
  m.addEventListener("change", onChange);
  return () => m.removeEventListener("change", onChange);
}

/** True when the visitor asks for reduced motion. False on the server and during hydration. */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false
  );
}

/** Flips to true once the element has scrolled into view, then stays true. */
export function useInView(ref: RefObject<Element | null>, margin = "0px 0px -12% 0px") {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: margin, threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, seen]);
  return seen;
}

/** One step of a damped spring (semi-implicit Euler). Returns [position, velocity]. */
export function springStep(x: number, v: number, target: number, dt: number, k = 170, c = 24): [number, number] {
  const nv = v + ((target - x) * k - v * c) * dt;
  return [x + nv * dt, nv];
}

/** Signed distance of card i from the carousel position on a loop of n cards, in [-n/2, n/2). */
export function loopOffset(i: number, pos: number, n: number) {
  return ((((i - pos) % n) + n + n / 2) % n) - n / 2;
}

/** Where a card sits on the curve, given its offset from the centre and the spacing to its neighbours. */
export function cardPose(d: number, gap1: number, gap2: number) {
  const a = Math.abs(d);
  const s = d < 0 ? -1 : 1;
  const x = s * (gap1 * Math.min(a, 1) + gap2 * Math.max(a - 1, 0));
  const scale = 1 - 0.14 * Math.min(a, 1) - 0.11 * Math.min(Math.max(a - 1, 0), 1.5);
  const rotate = s * (15 * Math.min(a, 1) + 5 * Math.min(Math.max(a - 1, 0), 1.5));
  const z = -a * 10;
  const opacity = a <= 2.05 ? 1 : Math.max(0, 1 - (a - 2.05) / 0.35);
  return { x, scale, rotate, z, opacity };
}

const STRIP = "01234567890123456789".split("").map((c, i) => <span key={i}>{c}</span>);

/** Rolling counter: every digit is a column that spins past 0–9 once and lands on its value. */
export function Roll({ value, on, delay = 0 }: { value: string; on: boolean; delay?: number }) {
  return (
    <span className="hj-roll">
      <span className="hj-sr">{value}</span>
      {value.split("").map((ch, i) => {
        if (!/\d/.test(ch)) {
          return (
            <span key={i} aria-hidden="true">
              {ch}
            </span>
          );
        }
        const nth = value.slice(0, i).replace(/\D/g, "").length;
        return (
          <span key={i} className="hj-col" aria-hidden="true">
            <span
              className="hj-strip"
              style={{
                transform: `translateY(${on ? -(10 + Number(ch)) : 0}em)`,
                transitionDelay: `${delay + nth * 110}ms`,
              }}
            >
              {STRIP}
            </span>
          </span>
        );
      })}
    </span>
  );
}
