"use client";

// Curved 3D coverflow of treks on a spring, and the detail sheet each card grows
// into. Ported from the Himal Journeys Template by Kedhareswer Naidu (MIT), see
// ./TEMPLATE-LICENSE.md. The template's prices, day counts and itineraries are
// replaced by Mountain High's own trek data; a detail with no value is left out.

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as RMouseEvent,
  type PointerEvent as RPointerEvent,
} from "react";
import { Arrow, Close } from "./icons";
import { cardPose, loopOffset, springStep } from "./shared";

export type JourneyTrek = {
  slug: string;
  name: string;
  image: string | null;
  location: string;
  destination: string;
  summary: string;
  overview: string;
  days: string | null;
  difficulty: string | null;
  season: string | null;
  altitude: string | null;
  plan: { day: number; title: string }[];
};

type SheetRect = { left: number; top: number; width: number; height: number };

function rectOf(el: HTMLElement | null): SheetRect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function Coverflow({
  treks,
  reduced,
  hidden,
  paused,
  onOpen,
  allTreksLabel,
}: {
  treks: JourneyTrek[];
  reduced: boolean;
  hidden: number;
  paused: boolean;
  onOpen: (i: number, el: HTMLElement) => void;
  allTreksLabel: string;
}) {
  const n = treks.length;
  const start = Math.min(2, n - 1);
  const stage = useRef<HTMLDivElement | null>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const m = useRef({
    pos: start, v: 0, target: start, k: 1, gap1: 330, gap2: 236, raf: 0, last: 0,
    drag: false, sx: 0, sp: 0, moved: 0, vx: 0, lx: 0, lt: 0, hover: false, visible: true,
  });
  const [active, setActive] = useState(start);
  const [h, setH] = useState(512);

  const paint = useCallback(() => {
    const st = m.current;
    for (let i = 0; i < n; i++) {
      const el = cards.current[i];
      if (!el) continue;
      const d = loopOffset(i, st.pos, n);
      const p = cardPose(d, st.gap1, st.gap2);
      el.style.transform = `translate3d(${p.x.toFixed(2)}px,0,${p.z.toFixed(1)}px) rotateY(${p.rotate.toFixed(2)}deg) scale(${(p.scale * st.k).toFixed(4)})`;
      el.style.opacity = String(p.opacity);
      el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      el.style.pointerEvents = p.opacity < 0.5 ? "none" : "";
      if (Math.abs(d) < 0.5) el.setAttribute("data-center", "");
      else el.removeAttribute("data-center");
    }
  }, [n]);

  const run = useCallback(() => {
    const st = m.current;
    cancelAnimationFrame(st.raf);
    st.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - st.last) / 1000);
      st.last = now;
      if (!st.drag) {
        if (reduced) {
          st.pos = st.target;
          st.v = 0;
        } else [st.pos, st.v] = springStep(st.pos, st.v, st.target, dt, 120, 21);
      }
      paint();
      if (st.drag || Math.abs(st.pos - st.target) > 0.0005 || Math.abs(st.v) > 0.0005) {
        st.raf = requestAnimationFrame(tick);
      } else {
        st.pos = st.target;
        paint();
      }
    };
    st.raf = requestAnimationFrame(tick);
  }, [paint, reduced]);

  const go = useCallback(
    (t: number) => {
      m.current.target = t;
      setActive(((Math.round(t) % n) + n) % n);
      run();
    },
    [n, run]
  );
  const step = useCallback((dir: number) => go(Math.round(m.current.target) + dir), [go]);
  const goTo = useCallback(
    (i: number) => {
      const r = Math.round(m.current.target);
      go(r + Math.round(loopOffset(i, r, n)));
    },
    [go, n]
  );

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => {
      const W = el.clientWidth;
      const st = m.current;
      const cw = W < 760 ? Math.min(330, W * 0.66) : Math.max(250, Math.min(372, W * 0.258));
      st.k = cw / 372;
      st.gap1 = W < 760 ? cw * 0.74 : cw * 0.875;
      st.gap2 = W < 760 ? cw * 0.56 : cw * 0.7;
      setH(Math.round(488 * st.k + 24));
      paint();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [paint]);

  // Autoplay, paused on hover, while dragging, while a sheet is open, or off-screen.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => (m.current.visible = es[0]?.isIntersecting ?? true));
    io.observe(el);
    const t = window.setInterval(() => {
      const st = m.current;
      if (reduced || paused || st.hover || st.drag || !st.visible || document.hidden) return;
      step(1);
    }, 4800);
    return () => {
      window.clearInterval(t);
      io.disconnect();
    };
  }, [reduced, paused, step]);

  useEffect(() => {
    const st = m.current;
    return () => cancelAnimationFrame(st.raf);
  }, []);

  const down = (e: RPointerEvent) => {
    if (e.button !== 0) return;
    const st = m.current;
    st.drag = true;
    st.sx = e.clientX;
    st.sp = st.pos;
    st.moved = 0;
    st.vx = 0;
    st.lx = e.clientX;
    st.lt = performance.now();
    run();
  };
  const move = (e: RPointerEvent) => {
    const st = m.current;
    if (!st.drag) return;
    const dx = e.clientX - st.sx;
    st.moved = Math.max(st.moved, Math.abs(dx));
    if (st.moved > 6) {
      stage.current?.setAttribute("data-drag", "");
      if (!stage.current?.hasPointerCapture(e.pointerId)) stage.current?.setPointerCapture(e.pointerId);
    }
    st.pos = st.sp - dx / st.gap1;
    const now = performance.now();
    const dt = Math.max(1, now - st.lt);
    st.vx = 0.8 * ((e.clientX - st.lx) / dt) + 0.2 * st.vx;
    st.lx = e.clientX;
    st.lt = now;
  };
  const up = () => {
    const st = m.current;
    if (!st.drag) return;
    st.drag = false;
    stage.current?.removeAttribute("data-drag");
    if (st.moved > 6) {
      st.v = (-st.vx * 1000) / st.gap1;
      go(Math.round(st.pos - st.vx * 0.35));
      window.setTimeout(() => (st.moved = 0), 0);
    } else run();
  };
  const clickCard = (i: number, e: RMouseEvent) => {
    if (m.current.moved > 6) return;
    const card = cards.current[i];
    if (i === active && card && Math.abs(m.current.pos - m.current.target) < 0.05) onOpen(i, card);
    else goTo(i);
    e.stopPropagation();
  };

  const current = treks[active];

  return (
    <>
      <div
        className="hj-stage"
        ref={stage}
        style={{ height: h }}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured treks"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onMouseEnter={() => (m.current.hover = true)}
        onMouseLeave={() => (m.current.hover = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          else if (e.key === "ArrowLeft") step(-1);
          else if (e.key === "Enter" && e.target === stage.current) {
            const c = cards.current[active];
            if (c) onOpen(active, c);
          } else return;
          e.preventDefault();
        }}
      >
        {treks.map((t, i) => (
          <div
            key={t.slug}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className="hj-card"
            data-hide={hidden === i ? "" : undefined}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${t.name}`}
            aria-hidden={i !== active ? "true" : undefined}
            onClick={(e) => clickCard(i, e)}
          >
            {t.image && (
              <>
                <Image className="hj-card-img" src={t.image} alt={t.location ? `${t.name} — ${t.location}` : t.name} fill sizes="(max-width: 760px) 66vw, 372px" draggable={false} />
                <Image className="hj-card-blur" src={t.image} alt="" aria-hidden="true" fill sizes="(max-width: 760px) 66vw, 372px" draggable={false} />
              </>
            )}
            <div className="hj-card-shade" />
            <div className="hj-card-body">
              <div className="hj-card-head">
                <h3>{t.name}</h3>
                <span className="hj-price">{t.destination}</span>
              </div>
              {t.summary && <p>{t.summary}</p>}
              {(t.location || t.days) && (
                <div className="hj-chips">
                  {t.location && <span>{t.location}</span>}
                  {t.days && <span>{t.days}</span>}
                </div>
              )}
              <button className="hj-explore" type="button" tabIndex={i === active ? 0 : -1} aria-label={`Explore ${t.name}`}>
                Explore
                <Arrow />
              </button>
            </div>
          </div>
        ))}
      </div>
      <span className="hj-sr" aria-live="polite">
        {current ? `${current.name}, ${current.destination}` : ""}
      </span>
      <div className="hj-ctrl" data-rv="">
        <button className="hj-arrow" data-soft="" type="button" aria-label="Previous trek" onClick={() => step(-1)}>
          <Arrow dir={-1} />
        </button>
        {allTreksLabel && (
          <Link className="hj-more" href="/treks">
            {allTreksLabel}
          </Link>
        )}
        <button className="hj-arrow" type="button" aria-label="Next trek" onClick={() => step(1)}>
          <Arrow />
        </button>
      </div>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

// The sheet starts exactly over the card it came from and grows into place, then shrinks back on close.
function TrekSheet({
  trek,
  index,
  total,
  from,
  reduced,
  getRect,
  onClosed,
}: {
  trek: JourneyTrek;
  index: number;
  total: number;
  from: SheetRect;
  reduced: boolean;
  getRect: () => SheetRect | null;
  onClosed: () => void;
}) {
  const [st, setSt] = useState<"from" | "open" | "closing">("from");
  const [rect, setRect] = useState(from);
  const closeBtn = useRef<HTMLButtonElement | null>(null);
  const [vp, setVp] = useState({ w: 1440, h: 900 });

  useLayoutEffect(() => {
    const fit = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    fit();
    window.addEventListener("resize", fit);
    let r2 = 0;
    const r1 = requestAnimationFrame(() => (r2 = requestAnimationFrame(() => setSt("open"))));
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      window.removeEventListener("resize", fit);
    };
  }, []);

  const close = useCallback(() => {
    const r = getRect();
    if (r) setRect(r);
    setSt("closing");
    window.setTimeout(onClosed, reduced ? 10 : 680);
  }, [getRect, onClosed, reduced]);

  useEffect(() => {
    if (st === "open") closeBtn.current?.focus({ preventScroll: true });
  }, [st]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    const html = document.documentElement;
    const was = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      html.style.overflow = was;
    };
  }, [close]);

  const small = vp.w < 860;
  const W = small ? vp.w - 20 : Math.min(1010, vp.w - 40);
  const H = small ? vp.h - 20 : Math.min(640, vp.h - 48);
  const box: CSSProperties =
    st === "open"
      ? { left: (vp.w - W) / 2, top: (vp.h - H) / 2, width: W, height: H, borderRadius: 30 }
      : { ...rect, borderRadius: 26 };
  const words = trek.name.split(" ");
  const pad = (x: number) => String(x).padStart(2, "0");

  return (
    <>
      <div className="hj-veil" data-st={st} onClick={close} />
      <div className="hj-sheet" data-st={st} style={box} role="dialog" aria-modal="true" aria-labelledby="hj-sheet-title">
        <div className="hj-sheet-media">
          {trek.image && <Image src={trek.image} alt="" fill sizes="(max-width: 860px) 100vw, 470px" />}
          <div className="hj-sheet-cap">
            <h3>{trek.name}</h3>
            <span className="hj-price">{trek.destination}</span>
          </div>
        </div>
        <button className="hj-x" type="button" ref={closeBtn} onClick={close} aria-label="Close">
          <Close />
        </button>
        <div className="hj-sheet-body">
          <span className="hj-pill">{`Trek ${pad(index + 1)} / ${pad(total)}`}</span>
          <h2 id="hj-sheet-title">
            {words.length > 1 ? (
              <>
                {words[0]} <span className="hj-serif">{words.slice(1).join(" ")}</span>
              </>
            ) : (
              <>
                {trek.name} <span className="hj-serif">Trek</span>
              </>
            )}
          </h2>
          {trek.overview && <p>{trek.overview}</p>}
          {(trek.days || trek.difficulty || trek.season || trek.altitude) && (
            <dl className="hj-meta">
              <Detail label="Length" value={trek.days} />
              <Detail label="Difficulty" value={trek.difficulty} />
              <Detail label="Season" value={trek.season} />
              <Detail label="Highest" value={trek.altitude} />
            </dl>
          )}
          {trek.plan.length > 0 && (
            <ul className="hj-plan">
              {trek.plan.map((p) => (
                <li key={p.day}>
                  <span>{`Day ${p.day}`}</span>
                  {p.title}
                </li>
              ))}
            </ul>
          )}
          <div className="hj-sheet-act">
            <Link className="hj-book" href="/booking" onClick={onClosed}>
              Plan this trek
            </Link>
            <Link className="hj-book" data-alt="" href={`/treks/${trek.slug}`} onClick={onClosed}>
              Trek details
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

/** The featured-treks carousel plus the sheet its centre card opens into. */
export function TrekCoverflow({
  treks,
  reduced,
  allTreksLabel,
}: {
  treks: JourneyTrek[];
  reduced: boolean;
  allTreksLabel: string;
}) {
  const [sheet, setSheet] = useState<null | { i: number; from: SheetRect }>(null);
  const cardEls = useRef<(HTMLElement | null)[]>([]);
  const closeSheet = useCallback(() => setSheet(null), []);
  const open = sheet ? treks[sheet.i] : null;

  return (
    <>
      <Coverflow
        treks={treks}
        reduced={reduced}
        hidden={sheet ? sheet.i : -1}
        paused={!!sheet}
        allTreksLabel={allTreksLabel}
        onOpen={(i, el) => {
          cardEls.current[i] = el;
          const r = rectOf(el);
          if (r) setSheet({ i, from: r });
        }}
      />
      {sheet && open && (
        <TrekSheet
          trek={open}
          index={sheet.i}
          total={treks.length}
          from={sheet.from}
          reduced={reduced}
          getRect={() => rectOf(cardEls.current[sheet.i])}
          onClosed={closeSheet}
        />
      )}
    </>
  );
}
