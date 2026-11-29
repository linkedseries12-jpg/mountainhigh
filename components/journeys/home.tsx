"use client";

// Mountain High's home page, built on the Himal Journeys Template by
// Kedhareswer Naidu (MIT), see ./TEMPLATE-LICENSE.md. Layout, styling and
// motion come from the template; every word and number is Mountain High's own
// (from the old home sections and /data). Numbers are counted from the data or
// already stated in site copy. Nothing is invented (PRODUCT.md).

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Compass, Leaf, Mountain, Users } from "lucide-react";
import { TrekCoverflow, type JourneyTrek } from "./coverflow";
import { Arrow, RouteMark } from "./icons";
import { Roll, useInView, useReducedMotion } from "./shared";

export type HomeDestination = { slug: string; name: string; region: string; tagline: string; image: string };
export type HomePost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  image: string;
  dateISO: string;
  dateLabel: string;
};
export type HomeStat = { value: string; label: string };

// IMPECCABLE-ASSET-GATE: hero/background. This is the Himal Journeys
// template's own photograph, used at the owner's request. The template's README
// describes it as ChatGPT-generated, so replace it with a real Mountain High
// trip photograph before launch. See .impeccable/launch-gates.md §1.
const HERO_IMAGE = "https://kedhar-components.pages.dev/himal-journeys-template/hero.webp";

// Each phrase is drawn from the destination copy in data/destinations.ts.
const PHRASES = ["ridges", "forest trails", "tea-garden paths", "high passes"];

const ABOUT =
  "Mountain High is run from the Eastern Himalayas, by people from the Eastern Himalayas. Our routes favour quiet over famous, slow over fast, and the knowledge of the people who live along the trail over anything else.";

// Experiences: the three families from the old "Three ways to be here." section.
const FAMILIES = [
  { label: "On the trail", items: ["Guided trekking", "Backpacking", "Trail discoveries"] },
  { label: "In the forest", items: ["Birdwatching", "Photography"] },
  { label: "In the village", items: ["Cultural exploration", "Local food"] },
];
const MOST = Math.max(...FAMILIES.map((f) => f.items.length));

const WHO = [
  { label: "Guides & hosts", value: "From Darjeeling, Sikkim & the Dooars" },
  { label: "Group size", value: "Small groups" },
  { label: "Based in", value: "Siliguri, West Bengal" },
  { label: "We reply", value: "Within two working days" },
];

const PILLARS = [
  {
    icon: Leaf,
    title: "Responsible tourism",
    detail:
      "Small groups, no single-use plastic on trail, and itineraries designed to leave trails and villages better than we found them.",
  },
  {
    icon: Users,
    title: "Local employment",
    detail:
      "Guides, porters, drivers and homestay hosts are all from the regions we trek through. Their knowledge is the trip.",
  },
  {
    icon: Mountain,
    title: "Respect for nature",
    detail:
      "We stay out of nesting sites, keep distance from wildlife, and treat every forest the way we'd like ours to be treated.",
  },
  {
    icon: Compass,
    title: "Cultural preservation",
    detail:
      "Community-based experiences — monastery visits, village meals, traditional cooking — on the hosts' terms, never performance-led.",
  },
];

const delay = (ms: number) => ({ "--rd": `${ms}ms` }) as CSSProperties;

// Headline accent that morphs between words: the width glides, the old letters blur away, the new ones settle in.
// With reduced motion (e.g. Windows "Animation effects" off) the words still change, but each new word
// just fades in: no blur, tilt or travel (journeys.css, "Reduced motion").
function MorphPhrase({ phrases, reduced }: { phrases: string[]; reduced: boolean }) {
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
  treks,
  destinations,
  posts,
  stats,
}: {
  treks: JourneyTrek[];
  destinations: HomeDestination[];
  posts: HomePost[];
  stats: HomeStat[];
}) {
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
          <Image
            className="hj-hero-img"
            src={HERO_IMAGE}
            alt="Snow peaks at dawn above dark forested ridges"
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className="hj-hero-tint" />
        <h1 className="hj-h1" id="hero-heading">
          <span>
            <span className="hj-rise" style={{ animationDelay: "250ms" }}>
              Walk these
            </span>{" "}
            <span className="hj-rise hj-morph-line" style={{ animationDelay: "380ms" }}>
              <MorphPhrase phrases={PHRASES} reduced={reduced} />
            </span>
          </span>{" "}
          <span>
            {"with the people who live here.".split(" ").map((w, k) => (
              <span key={k}>
                <span className="hj-rise" style={{ animationDelay: `${520 + k * 90}ms` }}>
                  {w}
                </span>{" "}
              </span>
            ))}
          </span>
        </h1>
        <div className="hj-hero-foot">
          <p className="hj-rise" style={{ animationDelay: "900ms" }}>
            Darjeeling, Sikkim, Nepal, Bhutan, Neora Valley, Kalimpong, the Dooars &mdash; guided by people who grew
            up on these trails, not freelancers flown in for the season.
          </p>
          <Link className="hj-cta hj-rise" style={{ animationDelay: "1050ms" }} href="/booking">
            <span className="hj-cta-t">
              <span>Plan Your Trek</span>
              <span aria-hidden="true">Book Your Adventure</span>
            </span>
            <span className="hj-cta-dot" aria-hidden="true">
              <Arrow />
            </span>
          </Link>
        </div>
      </section>

      {/* ---------- Featured treks ---------- */}
      <section className="hj-tours" aria-labelledby="treks-heading">
        <span className="hj-pill" data-rv="">
          Featured treks
        </span>
        <h2 className="hj-h2" id="treks-heading" data-rv="" style={delay(90)}>
          A short list of
          <br />
          <span className="hj-serif">trails we know well.</span>
        </h2>
        <div data-rv="" style={delay(180)}>
          <TrekCoverflow treks={treks} reduced={reduced} />
        </div>
      </section>

      {/* ---------- Who we are ---------- */}
      <section className="hj-about" aria-labelledby="about-label">
        <span className="hj-pill" id="about-label" data-rv="">
          Who we are
        </span>
        <div className="hj-about-copy">
          <p ref={about}>
            <span className="hj-sr">{ABOUT}</span>
            {ABOUT.split(" ").map((w, k) => (
              <span key={k} aria-hidden="true">
                <span className="hj-word">{w}</span>{" "}
              </span>
            ))}
          </p>
          <Link className="hj-more" href="/about" data-rv="">
            Our story
          </Link>
        </div>
      </section>

      {/* ---------- How we travel ---------- */}
      <section className="hj-bento" ref={bentoRef} aria-label="How we travel">
        <div className="hj-tile hj-darkc" data-rv="">
          <div className="hj-darkc-top">
            <RouteMark />
            <span className="hj-switch">
              <span className="hj-switch-l" aria-hidden="true">
                <span style={{ transform: roll(guided) }}>guided trek</span>
                <span style={{ transform: roll(guided) }}>backpacking</span>
              </span>
              <button
                className="hj-track"
                type="button"
                role="switch"
                aria-checked={guided}
                aria-label="Guided trek"
                data-moving={moving ? "" : undefined}
                onClick={flip}
              >
                <span className="hj-knob" />
              </button>
            </span>
          </div>
          <div className="hj-darkc-copy">
            <p data-off={guided ? undefined : ""} aria-hidden={!guided}>
              Classic Himalayan treks, guided end to end and paced to the season and your group &mdash;{" "}
              <b>quiet over famous, slow over fast.</b>
            </p>
            <p data-off={guided ? "" : undefined} aria-hidden={guided}>
              Lighter village-to-village backpacking, with homestays, monastery visits and meals cooked by your hosts
              &mdash; <b>on their terms.</b>
            </p>
          </div>
          <Link className="hj-tailor" href="/booking">
            <span className="hj-tailor-t">
              <span style={{ transform: roll(guided) }} aria-hidden={!guided}>
                Plan a Trek
              </span>
              <span style={{ transform: roll(guided) }} aria-hidden={guided}>
                Go Backpacking
              </span>
            </span>
          </Link>
        </div>

        <div className="hj-tile hj-photo" data-rv="" style={delay(110)}>
          <Image
            className="hj-photo-img"
            src="https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?auto=format&fit=crop&w=1600&q=85"
            alt="A ridgeline trail disappearing into the Himalayan cloud"
            fill
            sizes="(max-width: 860px) 100vw, 33vw"
          />
          <button
            className="hj-mfy"
            type="button"
            aria-expanded={who}
            onClick={() => setWho((v) => !v)}
            onMouseLeave={() => setWho(false)}
          >
            <span className="hj-mfy-h">
              Who walks with you
              <span className="hj-mfy-plus" aria-hidden="true" />
            </span>
            <span className="hj-mfy-b">
              {WHO.map((r) => (
                <span className="hj-mfy-row" key={r.label}>
                  <span>{r.label}</span>
                  {r.value}
                </span>
              ))}
            </span>
          </button>
        </div>

        <div className="hj-tile hj-statc" data-rv="" style={delay(220)}>
          <div className="hj-big">
            <Roll value={String(FAMILIES.length)} on={bentoOn} delay={300} />
          </div>
          <h3>Ways to be here</h3>
          <p>Pick one, or stitch a few together &mdash; most of our trips do.</p>
          <div className="hj-bars">
            {FAMILIES.map((f, r) => (
              <div className="hj-bar" key={f.label} title={f.items.join(" · ")}>
                <span>{f.label}</span>
                <span className="hj-dots" data-on={bentoOn ? "" : undefined} aria-hidden="true">
                  {Array.from({ length: Math.round((13 * f.items.length) / MOST) }, (_, k) => (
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
      </section>

      {/* ---------- In numbers ---------- */}
      <section className="hj-stats" ref={statsRef} aria-label="In numbers">
        {stats.map((s, k) => (
          <div className="hj-stat" key={s.label} data-rv="" style={delay(k * 90)}>
            <strong>
              <Roll value={s.value} on={statsOn} delay={k * 140} />
            </strong>
            <span>{s.label}</span>
          </div>
        ))}
      </section>

      {/* ---------- Destinations (added in the template's language) ---------- */}
      <section className="hj-sec" aria-labelledby="destinations-heading">
        <span className="hj-pill" data-rv="">
          Destinations
        </span>
        <h2 className="hj-h2" id="destinations-heading" data-rv="" style={delay(90)}>
          Where <span className="hj-serif">we go.</span>
        </h2>
        <p className="hj-lede" data-rv="" style={delay(150)}>
          Seven corners of the Eastern Himalayas, each with its own trails, villages and quiet corners we come back
          to.
        </p>
        <ul className="hj-dest">
          {destinations.map((d, i) => (
            <li key={d.slug} data-rv="" style={delay((i % 3) * 90)}>
              <Link className="hj-place" href={`/destinations/${d.slug}`}>
                <Image className="hj-place-img" src={d.image} alt="" fill sizes="(max-width: 860px) 100vw, 50vw" />
                <span className="hj-place-chip">{d.region}</span>
                <span className="hj-place-go" aria-hidden="true">
                  <Arrow />
                </span>
                <div className="hj-place-body">
                  <h3>{d.name}</h3>
                  <p>{d.tagline}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Philosophy (added) ---------- */}
      <section className="hj-sec" aria-labelledby="philosophy-heading">
        <span className="hj-pill" data-rv="">
          Our philosophy
        </span>
        <h2 className="hj-h2" id="philosophy-heading" data-rv="" style={delay(90)}>
          Travel deeper. <span className="hj-serif">Leave lighter.</span>
        </h2>
        <p className="hj-lede" data-rv="" style={delay(150)}>
          Four quiet principles guide every trek we run &mdash; because the Himalayas are not a backdrop, they are a
          living place with people, animals and histories of their own.
        </p>
        <ul className="hj-pillars">
          {PILLARS.map(({ icon: Icon, title, detail }, i) => (
            <li className="hj-pillar" key={title} data-rv="" style={delay(i * 90)}>
              <Icon strokeWidth={1.5} aria-hidden />
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Journal (added) ---------- */}
      <section className="hj-sec" aria-labelledby="journal-heading">
        <span className="hj-pill" data-rv="">
          The journal
        </span>
        <h2 className="hj-h2" id="journal-heading" data-rv="" style={delay(90)}>
          Field notes <span className="hj-serif">from the trail.</span>
        </h2>
        <ul className="hj-posts">
          {posts.map((p, i) => (
            <li className="hj-post" key={p.slug} data-rv="" style={delay(i * 90)}>
              <Link className="hj-post-img" href={`/journal/${p.slug}`} tabIndex={-1} aria-hidden="true">
                <Image src={p.image} alt="" fill sizes="(max-width: 860px) 100vw, 33vw" />
              </Link>
              <div className="hj-post-meta">
                <span>{p.category}</span>
                <span aria-hidden="true">&middot;</span>
                <time dateTime={p.dateISO}>{p.dateLabel}</time>
              </div>
              <h3>
                <Link href={`/journal/${p.slug}`}>{p.title}</Link>
              </h3>
              <p>{p.excerpt}</p>
            </li>
          ))}
        </ul>
        <div className="hj-sec-foot" data-rv="">
          <Link className="hj-more" href="/journal">
            Read the journal
          </Link>
        </div>
      </section>
      <div className="hj-home-end" aria-hidden="true" />
    </div>
  );
}
