"use client";

// Mountain High's home page, built on the Himal Journeys Template by
// Kedhareswer Naidu (MIT), see ./TEMPLATE-LICENSE.md. Layout, styling and
// motion come from the template; every word, number and photo comes from the
// home page's content in the CMS (pages.home). Empty fields and switched-off
// sections are left out.

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Compass, Leaf, Mountain, Users } from "lucide-react";
import type { PageData } from "@/lib/content/schemas/pages";
import { TrekCoverflow, type JourneyTrek } from "./coverflow";
import { Arrow, RouteMark } from "./icons";
import { Roll, useInView, useReducedMotion } from "./shared";

export type HomeImage = { url: string; alt: string };
export type HomeDestination = { slug: string; name: string; region: string; tagline: string; image: string | null };
export type HomePost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  image: string | null;
  dateISO: string;
  dateLabel: string;
};
export type HomeContent = PageData<"home">;

const PILLAR_ICONS = { leaf: Leaf, users: Users, mountain: Mountain, compass: Compass } as const;

const delay = (ms: number) => ({ "--rd": `${ms}ms` }) as CSSProperties;

// Headline accent that morphs between words: the width glides, the old letters blur away, the new ones settle in.
// With reduced motion (e.g. Windows "Animation effects" off) the words still change, but each new word
// just fades in: no blur, tilt or travel (journeys.css, "Reduced motion").
export function MorphPhrase({ phrases, reduced }: { phrases: string[]; reduced: boolean }) {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [widths, setWidths] = useState<number[]>([]);
  const wrap = useRef<HTMLSpanElement | null>(null);

  // Measure every phrase in a throwaway probe instead of rendering them all
  // into the <h1>, where crawlers would read them as one run-on word.
  useLayoutEffect(() => {
    const host = wrap.current;
    if (!host) return;
    const read = () => {
      const probe = document.createElement("span");
      probe.className = "hj-measure";
      probe.setAttribute("aria-hidden", "true");
      for (const p of phrases) {
        const s = document.createElement("span");
        s.textContent = p;
        probe.appendChild(s);
      }
      host.appendChild(probe);
      const next = Array.from(probe.children).map((c) => c.getBoundingClientRect().width);
      probe.remove();
      setWidths(next);
    };
    read();
    document.fonts?.ready.then(read);
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [phrases]);

  useEffect(() => {
    if (phrases.length < 2) return;
    let visible = true;
    const io = new IntersectionObserver((es) => (visible = es[0]?.isIntersecting ?? true));
    if (wrap.current) io.observe(wrap.current);
    const t = window.setInterval(() => {
      if (!visible || document.hidden) return;
      setI((c) => {
        setPrev(c);
        return (c + 1) % phrases.length;
      });
    }, 3400);
    return () => {
      window.clearInterval(t);
      io.disconnect();
    };
  }, [phrases.length]);

  const letters = (s: string, out: boolean) =>
    s.split("").map((ch, k) => (
      <span key={k} className="hj-ch" style={{ animationDelay: `${out ? k * 14 : 120 + k * 32}ms` }}>
        {ch}
      </span>
    ));

  return (
    <span
      className="hj-morph hj-serif"
      ref={wrap}
      data-calm={reduced ? "" : undefined}
      style={widths[i] ? { width: widths[i] } : undefined}
    >
      {!reduced && prev >= 0 && prev !== i && (
        <span key={`o${prev}-${i}`} data-out="" aria-hidden="true">
          {letters(phrases[prev], true)}
        </span>
      )}
      <span key={`i${i}`} data-in={prev >= 0 ? "" : undefined}>
        {prev >= 0 && !reduced ? letters(phrases[i], false) : phrases[i]}
      </span>
    </span>
  );
}

export function JourneysHome({
  content,
  heroImage,
  travelImage,
  treks,
  destinations,
  posts,
}: {
  content: HomeContent;
  heroImage: HomeImage | null;
  travelImage: HomeImage | null;
  treks: JourneyTrek[];
  destinations: HomeDestination[];
  posts: HomePost[];
}) {
  const { hero, featured, about: aboutCopy, travel, stats, destinations: destCopy, philosophy, journal } = content;
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement | null>(null);
  const heroBg = useRef<HTMLDivElement | null>(null);
  const about = useRef<HTMLParagraphElement | null>(null);
  const bentoRef = useRef<HTMLElement | null>(null);
  const statsRef = useRef<HTMLElement | null>(null);
  const [guided, setGuided] = useState(true);
  const [moving, setMoving] = useState(false);
  const [who, setWho] = useState(false);
  const bentoOn = useInView(bentoRef);
  const statsOn = useInView(statsRef);

  const whoRows = travel.whoRows.filter((r) => r.label || r.value);
  const ways = travel.ways.filter((w) => w.label);
  const most = Math.max(1, ...ways.map((w) => w.items.length));
  const statItems = stats.items.filter((s) => s.value || s.label);
  const pillars = philosophy.pillars.filter((p) => p.title || p.text);

  // Scroll reveals. This runs after this tree has hydrated, so marking
  // elements with a data attribute cannot cause a hydration mismatch.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll("[data-rv]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );
    items.forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);

  // Hero parallax and the about line inking in, both read from scroll.
  useEffect(() => {
    let raf = 0;
    const words = about.current ? (Array.from(about.current.querySelectorAll(".hj-word")) as HTMLElement[]) : [];
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const bg = heroBg.current;
      if (bg && !reduced && bg.parentElement) {
        const r = bg.parentElement.getBoundingClientRect();
        const y = Math.min(Math.max(-r.top, 0), r.height);
        bg.style.transform = `translate3d(0,${(y * 0.32).toFixed(1)}px,0) scale(${(1 + y / r.height / 12).toFixed(4)})`;
      }
      if (about.current) {
        const r = about.current.getBoundingClientRect();
        const p = reduced ? 1 : Math.min(1, Math.max(0, (vh * 0.92 - r.top) / (vh * 0.5)));
        const lit = p * words.length;
        words.forEach((w, k) => (w.style.opacity = String(0.18 + 0.82 * Math.min(1, Math.max(0, lit - k)))));
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    frame();
    document.addEventListener("scroll", on, { passive: true, capture: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("scroll", on, { capture: true });
      window.removeEventListener("resize", on);
    };
  }, [reduced]);

  const flip = () => {
    setMoving(true);
    setGuided((v) => !v);
    window.setTimeout(() => setMoving(false), 260);
  };

  const roll = (on: boolean) => (on ? "none" : "translateY(-100%)");

  return (
    <div ref={root} className="hj hj-home">
      {/* ---------- Hero ---------- */}
      <section className="hj-hero" aria-labelledby="hero-heading">
        <div className="hj-hero-bg" ref={heroBg}>
          {heroImage && (
            <Image className="hj-hero-img" src={heroImage.url} alt={heroImage.alt} fill priority sizes="100vw" />
          )}
        </div>
        <div className="hj-hero-tint" />
        <h1 className="hj-h1" id="hero-heading">
          <span>
            {hero.headingStart && (
              <span className="hj-rise" style={{ animationDelay: "250ms" }}>
                {hero.headingStart}
              </span>
            )}{" "}
            {hero.rotatingWords.length > 0 && (
              <span className="hj-rise hj-morph-line" style={{ animationDelay: "380ms" }}>
                <MorphPhrase phrases={hero.rotatingWords} reduced={reduced} />
              </span>
            )}
          </span>{" "}
          <span>
            {hero.headingEnd
              .split(" ")
              .filter(Boolean)
              .map((w, k) => (
                <span key={k}>
                  <span className="hj-rise" style={{ animationDelay: `${520 + k * 90}ms` }}>
                    {w}
                  </span>{" "}
                </span>
              ))}
          </span>
        </h1>
        <div className="hj-hero-foot">
          {hero.text && (
            <p className="hj-rise" style={{ animationDelay: "900ms" }}>
              {hero.text}
            </p>
          )}
          {hero.ctaLabel && (
            <Link className="hj-cta hj-rise" style={{ animationDelay: "1050ms" }} href="/booking">
              <span className="hj-cta-t">
                <span>{hero.ctaLabel}</span>
                <span aria-hidden="true">{hero.ctaHoverLabel || hero.ctaLabel}</span>
              </span>
              <span className="hj-cta-dot" aria-hidden="true">
                <Arrow />
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* ---------- Featured treks ---------- */}
      {featured.visible && treks.length > 0 && (
        <section className="hj-tours" aria-labelledby="treks-heading">
          {featured.pill && (
            <span className="hj-pill" data-rv="">
              {featured.pill}
            </span>
          )}
          <h2 className="hj-h2" id="treks-heading" data-rv="" style={delay(90)}>
            {featured.heading}
            {featured.heading && featured.accent && <br />}
            {featured.accent && <span className="hj-serif">{featured.accent}</span>}
          </h2>
          <div data-rv="" style={delay(180)}>
            <TrekCoverflow treks={treks} reduced={reduced} allTreksLabel={featured.allTreksLabel} />
          </div>
        </section>
      )}

      {/* ---------- Who we are ---------- */}
      {aboutCopy.visible && aboutCopy.text && (
        <section className="hj-about" aria-labelledby="about-label">
          {aboutCopy.pill && (
            <span className="hj-pill" id="about-label" data-rv="">
              {aboutCopy.pill}
            </span>
          )}
          <div className="hj-about-copy">
            <p ref={about}>
              <span className="hj-sr">{aboutCopy.text}</span>
              {aboutCopy.text.split(" ").map((w, k) => (
                <span key={k} aria-hidden="true">
                  <span className="hj-word">{w}</span>{" "}
                </span>
              ))}
            </p>
            {aboutCopy.linkLabel && (
              <Link className="hj-more" href="/about" data-rv="">
                {aboutCopy.linkLabel}
              </Link>
            )}
          </div>
        </section>
      )}

      {/* ---------- How we travel ---------- */}
      {travel.visible && (
        <section className="hj-bento" ref={bentoRef} aria-label="How we travel">
          <div className="hj-tile hj-darkc" data-rv="">
            <div className="hj-darkc-top">
              <RouteMark />
              <span className="hj-switch">
                <span className="hj-switch-l" aria-hidden="true">
                  <span style={{ transform: roll(guided) }}>{travel.guidedLabel}</span>
                  <span style={{ transform: roll(guided) }}>{travel.backpackingLabel}</span>
                </span>
                <button
                  className="hj-track"
                  type="button"
                  role="switch"
                  aria-checked={guided}
                  aria-label={travel.guidedLabel ? travel.guidedLabel[0].toUpperCase() + travel.guidedLabel.slice(1) : "Guided"}
                  data-moving={moving ? "" : undefined}
                  onClick={flip}
                >
                  <span className="hj-knob" />
                </button>
              </span>
            </div>
            <div className="hj-darkc-copy">
              <p data-off={guided ? undefined : ""} aria-hidden={!guided}>
                {travel.guidedText} {travel.guidedEmphasis && <b>{travel.guidedEmphasis}</b>}
              </p>
              <p data-off={guided ? "" : undefined} aria-hidden={guided}>
                {travel.backpackingText} {travel.backpackingEmphasis && <b>{travel.backpackingEmphasis}</b>}
              </p>
            </div>
            {(travel.guidedButton || travel.backpackingButton) && (
              <Link className="hj-tailor" href="/booking">
                <span className="hj-tailor-t">
                  <span style={{ transform: roll(guided) }} aria-hidden={!guided}>
                    {travel.guidedButton || travel.backpackingButton}
                  </span>
                  <span style={{ transform: roll(guided) }} aria-hidden={guided}>
                    {travel.backpackingButton || travel.guidedButton}
                  </span>
                </span>
              </Link>
            )}
          </div>

          <div className="hj-tile hj-photo" data-rv="" style={delay(110)}>
            {travelImage && (
              <Image
                className="hj-photo-img"
                src={travelImage.url}
                alt={travelImage.alt}
                fill
                sizes="(max-width: 860px) 100vw, 33vw"
              />
            )}
            {whoRows.length > 0 && (
              <button
                className="hj-mfy"
                type="button"
                aria-expanded={who}
                onClick={() => setWho((v) => !v)}
                onMouseLeave={() => setWho(false)}
              >
                <span className="hj-mfy-h">
                  {travel.whoHeading}
                  <span className="hj-mfy-plus" aria-hidden="true" />
                </span>
                <span className="hj-mfy-b">
                  {whoRows.map((r) => (
                    <span className="hj-mfy-row" key={r.label}>
                      <span>{r.label}</span>
                      {r.value}
                    </span>
                  ))}
                </span>
              </button>
            )}
          </div>

          {ways.length > 0 && (
            <div className="hj-tile hj-statc" data-rv="" style={delay(220)}>
              <div className="hj-big">
                <Roll value={String(ways.length)} on={bentoOn} delay={300} />
              </div>
              {travel.waysHeading && <h3>{travel.waysHeading}</h3>}
              {travel.waysText && <p>{travel.waysText}</p>}
              <div className="hj-bars">
                {ways.map((f, r) => (
                  <div className="hj-bar" key={f.label} title={f.items.join(" · ")}>
                    <span>{f.label}</span>
                    <span className="hj-dots" data-on={bentoOn ? "" : undefined} aria-hidden="true">
                      {Array.from({ length: Math.round((13 * f.items.length) / most) }, (_, k) => (
                        <i key={k} style={{ transitionDelay: `${450 + r * 160 + k * 45}ms` }} />
                      ))}
                    </span>
                    <span>
                      <Roll value={String(f.items.length)} on={bentoOn} delay={500 + r * 160} />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ---------- In numbers ---------- */}
      {stats.visible && statItems.length > 0 && (
        <section className="hj-stats" ref={statsRef} aria-label="In numbers">
          {statItems.map((s, k) => (
            <div className="hj-stat" key={`${s.label}-${k}`} data-rv="" style={delay(k * 90)}>
              <strong>
                <Roll value={s.value} on={statsOn} delay={k * 140} />
              </strong>
              <span>{s.label}</span>
            </div>
          ))}
        </section>
      )}

      {/* ---------- Destinations (added in the template's language) ---------- */}
      {destCopy.visible && destinations.length > 0 && (
        <section className="hj-sec" aria-labelledby="destinations-heading">
          {destCopy.pill && (
            <span className="hj-pill" data-rv="">
              {destCopy.pill}
            </span>
          )}
          <h2 className="hj-h2" id="destinations-heading" data-rv="" style={delay(90)}>
            {destCopy.heading} {destCopy.accent && <span className="hj-serif">{destCopy.accent}</span>}
          </h2>
          {destCopy.lede && (
            <p className="hj-lede" data-rv="" style={delay(150)}>
              {destCopy.lede}
            </p>
          )}
          <ul className="hj-dest">
            {destinations.map((d, i) => (
              <li key={d.slug} data-rv="" style={delay((i % 3) * 90)}>
                <Link className="hj-place" href={`/destinations/${d.slug}`}>
                  {d.image && (
                    <Image className="hj-place-img" src={d.image} alt="" fill sizes="(max-width: 860px) 100vw, 50vw" />
                  )}
                  {d.region && <span className="hj-place-chip">{d.region}</span>}
                  <span className="hj-place-go" aria-hidden="true">
                    <Arrow />
                  </span>
                  <div className="hj-place-body">
                    <h3>{d.name}</h3>
                    {d.tagline && <p>{d.tagline}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---------- Philosophy (added) ---------- */}
      {philosophy.visible && (
        <section className="hj-sec" aria-labelledby="philosophy-heading">
          {philosophy.pill && (
            <span className="hj-pill" data-rv="">
              {philosophy.pill}
            </span>
          )}
          <h2 className="hj-h2" id="philosophy-heading" data-rv="" style={delay(90)}>
            {philosophy.heading} {philosophy.accent && <span className="hj-serif">{philosophy.accent}</span>}
          </h2>
          {philosophy.lede && (
            <p className="hj-lede" data-rv="" style={delay(150)}>
              {philosophy.lede}
            </p>
          )}
          {pillars.length > 0 && (
            <ul className="hj-pillars">
              {pillars.map(({ icon, title, text }, i) => {
                const Icon = PILLAR_ICONS[icon];
                return (
                  <li className="hj-pillar" key={`${title}-${i}`} data-rv="" style={delay(i * 90)}>
                    <Icon strokeWidth={1.5} aria-hidden />
                    {title && <h3>{title}</h3>}
                    {text && <p>{text}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* ---------- Journal (added) ---------- */}
      {journal.visible && posts.length > 0 && (
        <section className="hj-sec" aria-labelledby="journal-heading">
          {journal.pill && (
            <span className="hj-pill" data-rv="">
              {journal.pill}
            </span>
          )}
          <h2 className="hj-h2" id="journal-heading" data-rv="" style={delay(90)}>
            {journal.heading} {journal.accent && <span className="hj-serif">{journal.accent}</span>}
          </h2>
          <ul className="hj-posts">
            {posts.map((p, i) => (
              <li className="hj-post" key={p.slug} data-rv="" style={delay(i * 90)}>
                <Link className="hj-post-img" href={`/journal/${p.slug}`} tabIndex={-1} aria-hidden="true">
                  {p.image && <Image src={p.image} alt="" fill sizes="(max-width: 860px) 100vw, 33vw" />}
                </Link>
                <div className="hj-post-meta">
                  {p.category && (
                    <>
                      <span>{p.category}</span>
                      <span aria-hidden="true">&middot;</span>
                    </>
                  )}
                  <time dateTime={p.dateISO}>{p.dateLabel}</time>
                </div>
                <h3>
                  <Link href={`/journal/${p.slug}`}>{p.title}</Link>
                </h3>
                {p.excerpt && <p>{p.excerpt}</p>}
              </li>
            ))}
          </ul>
          {journal.linkLabel && (
            <div className="hj-sec-foot" data-rv="">
              <Link className="hj-more" href="/journal">
                {journal.linkLabel}
              </Link>
            </div>
          )}
        </section>
      )}
      <div className="hj-home-end" aria-hidden="true" />
    </div>
  );
}
