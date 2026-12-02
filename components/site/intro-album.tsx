"use client";

import Image from "next/image";
import "./intro-album.css";
import { Gochi_Hand, Newsreader } from "next/font/google";
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { Peak } from "@/components/journeys/icons";

// The home intro's paper sheet, ported from the Photo Album Scroll Template by
// Kedhareswer Naidu (MIT, see ./INTRO-TEMPLATE-LICENSE.md). One long sheet
// slides sideways as you scroll down; prints drift a little against the paper
// as they cross the screen. Left to right: the opening words with two prints,
// a handwritten kicker over a paragraph, three labelled prints, a short
// promise, and a closing line over a soft photo.
//
// Changes from the template: it scrolls inside the intro overlay (`scroller`)
// instead of the window, the copy and photos come from the CMS ("intro" page)
// and anything left empty is hidden, photos go through next/image, the fonts
// are self-hosted with next/font, and the header carries the site's own mark.

const serif = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-pa-serif",
  display: "swap",
});
const hand = Gochi_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pa-hand",
  display: "swap",
});

/** Put on an ancestor so the sheet and anything beside it can use the fonts. */
export const introFontVars = `${serif.variable} ${hand.variable}`;

export type AlbumImage = { url: string; alt: string } | null;

export type IntroAlbumContent = {
  brand: string;
  hero: { lead: string; rest: string; note: string; landscape: AlbumImage; portrait: AlbumImage };
  about: { kicker: string; lead: string; rest: string };
  prints: { image: AlbumImage; label: string }[];
  promise: { muted: string; bold: string; note: string };
  closing: { title: string; note: string; sky: AlbumImage };
};

// #region frame
/** Sheet offset for a scroll position; `top` and `range` are cached on resize. */
function sheetX(scrollTop: number, top: number, range: number) {
  if (range <= 0) return 0;
  const p = Math.min(1, Math.max(0, (scrollTop - top) / range));
  return -p * range;
}

/** Sideways drift of a print: zero at screen centre, `depth` px per px away from it. */
function drift(centre: number, x: number, viewW: number, depth: number) {
  return (centre + x - viewW / 2) * depth;
}
// #endregion frame

const u = (n: number) => `calc(var(--u) * ${n})`;
const at = (x: number, y: number, w?: number, h?: number): CSSProperties => ({
  left: u(x),
  top: u(y),
  ...(w != null ? { width: u(w) } : {}),
  ...(h != null ? { height: u(h) } : {}),
});

type PrintProps = { image: AlbumImage; x: number; y: number; w: number; h: number; r: number; depth: number; sizes: string };

/** A photo print; left out entirely when it has no photo. */
function Print({ image, x, y, w, h, r, depth, sizes }: PrintProps) {
  if (!image) return null;
  return (
    <div className="pa-card" data-depth={depth} style={at(x, y, w, h)}>
      <div className="pa-print" style={{ ["--r" as string]: `${r}deg` }}>
        <span className="pa-photo">
          <Image src={image.url} alt={image.alt} fill sizes={sizes} draggable={false} />
        </span>
      </div>
    </div>
  );
}

/** Hand-drawn arrow: one stroke plus a two-line head, drawn in a 100 × 100 box. */
function Arrow({ d, head, x, y, w, h }: { d: string; head: string; x: number; y: number; w: number; h: number }) {
  return (
    <svg className="pa-arrow" viewBox="0 0 100 100" preserveAspectRatio="none" style={at(x, y, w, h)} aria-hidden="true">
      <path d={d} />
      <path d={head} />
    </svg>
  );
}

// Prints are a fraction of the stage height; on wide screens that is roughly
// a quarter to a third of the viewport width.
const PRINT_SIZES = "(max-width: 640px) 45vw, 30vw";

type Props = {
  content: IntroAlbumContent;
  /** The element that scrolls (the intro overlay). */
  scroller: RefObject<HTMLElement | null>;
  /** id for the opening heading, so the dialog can be labelled by it. */
  titleId: string;
  /** Height of the sticky stage. Keep it a definite length. */
  height?: string;
};

export function IntroAlbum({ content, scroller, titleId, height = "100svh" }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { brand, hero, about, prints, promise, closing } = content;
  const [c1, c2, c3] = [prints[0], prints[1], prints[2]];

  useEffect(() => {
    const box = scroller.current;
    const root = rootRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!box || !root || !stage || !track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = Array.from(track.querySelectorAll<HTMLElement>(".pa-card"));
    // Cached on measure(); the scroll path reads only these.
    let top = 0;
    let range = 0;
    let viewW = 0;
    let centres: number[] = [];
    let depths: number[] = [];
    let raf = 0;

    const frame = () => {
      raf = 0;
      const x = sheetX(box.scrollTop, top, range);
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      for (let i = 0; i < cards.length; i++) {
        cards[i].style.setProperty("--px", `${drift(centres[i], x, viewW, depths[i]).toFixed(1)}px`);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const measure = () => {
      if (reduce.matches) {
        root.style.height = "";
        track.style.transform = "";
        for (const c of cards) c.style.removeProperty("--px");
        return;
      }
      // All reads first, then the writes.
      viewW = stage.clientWidth;
      const stageH = stage.offsetHeight;
      range = Math.max(0, track.offsetWidth - viewW);
      top = root.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
      centres = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
      depths = cards.map((c) => Number(c.dataset.depth) || 0);
      // The sheet scrolls 1:1 with the page: as tall as the stage plus its overflow.
      root.style.height = `${stageH + range}px`;
      frame();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(track);
    window.addEventListener("resize", measure);
    box.addEventListener("scroll", onScroll, { passive: true });
    reduce.addEventListener("change", measure);
    void document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      box.removeEventListener("scroll", onScroll);
      reduce.removeEventListener("change", measure);
      root.style.height = "";
    };
  }, [scroller]);

  return (
    <div ref={rootRef} className="pa-root" style={{ ["--h" as string]: height }}>
      <div ref={stageRef} className="pa-sticky">
        {brand && (
          <header className="pa-head">
            <p className="pa-logo">
              <Peak />
              {brand}
            </p>
          </header>
        )}

        <div className="pa-scroll">
          <div ref={trackRef} className="pa-track">
            {closing.sky && (
              <div className="pa-sky">
                <Image src={closing.sky.url} alt="" fill sizes="100vw" />
              </div>
            )}

            {/* Opening words and two prints */}
            {(hero.lead || hero.rest) && (
              <div className="pa-at" style={at(14, 28.5, 28)}>
                <h1 id={titleId} className="pa-copy">
                  {hero.lead && <span className="pa-ink">{hero.lead}</span>} {hero.rest}
                </h1>
              </div>
            )}
            <Print image={hero.landscape} x={58} y={21.5} w={41.5} h={29} r={-2.5} depth={0.05} sizes={PRINT_SIZES} />
            <Print image={hero.portrait} x={51} y={45.5} w={28.5} h={41} r={3} depth={0.09} sizes={PRINT_SIZES} />
            {hero.note && (
              <>
                <p className="pa-note pa-at" style={at(32, 81.5)}>
                  {hero.note}
                </p>
                <Arrow x={35} y={86.5} w={10} h={6} d="M6 6 C0 50 22 84 90 70" head="M70 50 L90 70 L68 90" />
              </>
            )}

            {/* About */}
            {about.kicker && (
              <p className="pa-note pa-at" style={{ ...at(112, 23), rotate: "-6deg" }}>
                {about.kicker}
              </p>
            )}
            {(about.lead || about.rest) && (
              <p className="pa-copy pa-at" style={at(115, 34, 33)}>
                {about.lead && <b>{about.lead}</b>} {about.rest}
              </p>
            )}

            {/* Three labelled prints */}
            {c1?.label && c1.image && (
              <p className="pa-note pa-at" style={at(164, 17.5)}>
                {c1.label}
              </p>
            )}
            <Print image={c1?.image ?? null} x={158} y={23} w={27} h={40} r={-1} depth={0.04} sizes={PRINT_SIZES} />
            <Print image={c2?.image ?? null} x={178} y={38.5} w={27.5} h={41.5} r={3} depth={0.1} sizes={PRINT_SIZES} />
            <Print image={c3?.image ?? null} x={202} y={26} w={30} h={42} r={-4} depth={0.06} sizes={PRINT_SIZES} />
            {c3?.label && c3.image && (
              <>
                <Arrow x={206.5} y={16} w={6} h={8} d="M96 18 C56 2 14 14 18 92" head="M4 74 L18 94 L32 76" />
                <p className="pa-note pa-at" style={at(214, 17.5)}>
                  {c3.label}
                </p>
              </>
            )}
            {c2?.label && c2.image && (
              <>
                <Arrow x={182} y={77} w={7} h={9} d="M96 86 C44 98 10 70 18 6" head="M4 24 L18 4 L32 22" />
                <p className="pa-note pa-at" style={at(190.5, 82.5)}>
                  {c2.label}
                </p>
              </>
            )}

            {/* Promise */}
            {(promise.muted || promise.bold) && (
              <p className="pa-copy pa-at" style={at(243, 29, 37)}>
                {promise.muted} {promise.bold && <span className="pa-ink">{promise.bold}</span>}
              </p>
            )}
            {promise.note && (
              <>
                <Arrow x={276.5} y={65} w={5} h={9} d="M70 96 C86 60 70 24 14 8" head="M28 -6 L12 8 L30 22" />
                <p className="pa-note pa-at" style={{ ...at(272, 76), rotate: "14deg" }}>
                  {promise.note}
                </p>
              </>
            )}

            {/* Closing */}
            {(closing.title || closing.note) && (
              <div className="pa-at" style={at(313, 36.5, 31)}>
                {closing.title && (
                  <h2 className="pa-copy pa-big">
                    <span className="pa-ink">{closing.title}</span>
                  </h2>
                )}
                {closing.note && (
                  <p className="pa-note" style={{ marginTop: u(4.5) }}>
                    {closing.note}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
