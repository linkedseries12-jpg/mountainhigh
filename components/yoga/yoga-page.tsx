"use client";

// The yoga page (/yoga) for Surya Narayan Yoga Studio. It is laid out in the
// trekking site's Himal Journeys language (components/journeys, MIT, see
// components/journeys/TEMPLATE-LICENSE.md) with the warm palette in
// ./yoga.css. Every word, price and photo comes from the CMS ("yoga" page);
// empty fields and switched-off sections are left out. WhatsApp is the way to
// book: every button opens a chat with the studio.

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, CircleDot, Clock, Flower2, HandHeart, Info, MapPin, PersonStanding, Sparkles, Waves, Wind } from "lucide-react";
import type { PageData, yogaIcons } from "@/lib/content/schemas/pages";
import { paragraphs } from "@/lib/content/schemas/common";
import { MorphPhrase } from "@/components/journeys/home";
import { Roll, useInView, useReducedMotion } from "@/components/journeys/shared";
import { InstagramIcon, SunMark, WhatsAppIcon } from "./icons";
import { whatsappLink, yogaSectionLinks } from "./links";

export type YogaImage = { url: string; alt: string };
export type YogaContent = PageData<"yoga">;
export type YogaImages = {
  hero: YogaImage | null;
  practice: YogaImage | null;
  chapters: (YogaImage | null)[];
  programs: (YogaImage | null)[];
  approach: YogaImage | null;
  begin: YogaImage | null;
};

const ICONS: Record<(typeof yogaIcons)[number], typeof Flower2> = {
  body: Flower2,
  mind: Waves,
  spirit: Sparkles,
  align: PersonStanding,
  breath: Wind,
  presence: CircleDot,
  guide: HandHeart,
};

const MOTIFS = ["pages", "ripples", "rays"] as const;

const delay = (ms: number) => ({ "--rd": `${ms}ms` }) as CSSProperties;

function WhatsAppLink({ href, className, children, style }: { href: string; className: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer" style={style}>
      {children}
    </a>
  );
}

function Heading({ id, heading, accent, className = "hj-h2", style }: { id: string; heading: string; accent: string; className?: string; style?: CSSProperties }) {
  if (!heading && !accent) return null;
  return (
    <h2 className={className} id={id} data-rv="" style={style}>
      {heading}
      {heading && accent && <br />}
      {accent && <span className="hj-serif">{accent}</span>}
    </h2>
  );
}

function Pill({ children, id }: { children: string; id?: string }) {
  return children ? (
    <span className="hj-pill" id={id} data-rv="">
      {children}
    </span>
  ) : null;
}

export function YogaPage({ content, images }: { content: YogaContent; images: YogaImages }) {
  const { brand, nav, hero, welcome, practice, stats, philosophy, story, programs, pricing, approach, why, begin, contact } = content;
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroBg = useRef<HTMLDivElement | null>(null);
  const about = useRef<HTMLParagraphElement | null>(null);
  const bentoRef = useRef<HTMLElement | null>(null);
  const statsRef = useRef<HTMLElement | null>(null);
  const [pastHero, setPastHero] = useState(false);
  const [group, setGroup] = useState(true);
  const [moving, setMoving] = useState(false);
  const [details, setDetails] = useState(false);
  const bentoOn = useInView(bentoRef);
  const statsOn = useInView(statsRef);

  const wa = whatsappLink(contact.whatsapp);
  const phrases = hero.phrases.filter(Boolean);
  const detailRows = practice.details.filter((r) => r.label || r.value);
  const statItems = stats.items.filter((s) => s.value || s.label);
  const flip = () => {
    setMoving(true);
    setGroup((v) => !v);
    window.setTimeout(() => setMoving(false), 260);
  };
  const roll = (on: boolean) => (on ? "none" : "translateY(-100%)");
  const instagram = contact.instagram.replace(/^@/, "");
  const pillars = philosophy.pillars.filter((p) => p.title || p.text);
  const chapters = story.chapters.filter((c) => c.title || c.body || c.label);
  const programItems = programs.items
    .map((p, i) => ({ ...p, image: images.programs[i] ?? null }))
    .filter((p) => p.title || p.text);
  const plans = pricing.plans.filter((p) => p.name || p.price);
  const points = approach.points.filter((p) => p.title || p.text);
  const whyItems = why.items.filter(Boolean);
  const sectionLinks = yogaSectionLinks(content).filter((l) => l.href !== "#contact");

  // Scroll reveals, after hydration, so the data attribute can't cause a mismatch.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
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
    el.querySelectorAll("[data-rv]").forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);

  // The floating WhatsApp button appears once the hero's own buttons scroll away.
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setPastHero(!(entries[0]?.isIntersecting ?? true)), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Hero parallax and the welcome line inking in, both read from scroll.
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

  return (
    <div ref={root} className="hj hj-home">
      {/* ---------- Hero ---------- */}
      <section className="hj-hero" ref={heroRef} aria-labelledby="yoga-heading">
        <div className="hj-hero-bg" ref={heroBg}>
          {images.hero && <Image className="hj-hero-img" src={images.hero.url} alt={images.hero.alt} fill priority sizes="100vw" />}
        </div>
        <div className="hj-hero-tint" />
        <div className="yg-rays" aria-hidden="true" />
        <h1 className="hj-h1" id="yoga-heading">
          {hero.heading && (
            <span>
              <span className="hj-rise" style={{ animationDelay: "250ms" }}>
                {hero.heading}
              </span>
            </span>
          )}{" "}
          {phrases.length > 0 && (
            <span className="yg-morph-line">
              <span className="hj-rise" style={{ animationDelay: "420ms" }}>
                <MorphPhrase phrases={phrases} reduced={reduced} />
              </span>
            </span>
          )}
        </h1>
        <div className="hj-hero-foot">
          {hero.subheading && (
            <p className="hj-rise" style={{ animationDelay: "900ms" }}>
              {hero.subheading}
            </p>
          )}
          <div className="yg-hero-acts hj-rise" style={{ animationDelay: "1050ms" }}>
            {wa && hero.primaryButton && (
              <WhatsAppLink className="hj-cta" href={wa}>
                <span className="hj-cta-t">
                  <span>{hero.primaryButton}</span>
                  <span aria-hidden="true">{hero.primaryButton}</span>
                </span>
                <span className="hj-cta-dot" aria-hidden="true">
                  <WhatsAppIcon />
                </span>
              </WhatsAppLink>
            )}
            {hero.secondaryButton && programs.visible && programItems.length > 0 && (
              <a className="yg-ghost" href="#programs">
                {hero.secondaryButton}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Programs ---------- */}
      {programs.visible && programItems.length > 0 && (
        <section className="hj-sec yg-programs-sec" id="programs" aria-labelledby="programs-heading">
          <Pill>{programs.pill}</Pill>
          <Heading id="programs-heading" heading={programs.heading} accent={programs.accent} style={delay(90)} />
          {programs.lede && (
            <p className="hj-lede" data-rv="" style={delay(150)}>
              {programs.lede}
            </p>
          )}
          <ul className="yg-programs">
            {programItems.map((p, i) => (
              <li key={`${p.title}-${i}`} data-rv="" style={delay((i % 2) * 90)}>
                <div className="hj-place">
                  {p.image && <Image className="hj-place-img" src={p.image.url} alt={p.image.alt} fill sizes="(max-width: 860px) 100vw, 50vw" />}
                  <div className="hj-place-body">
                    {p.title && <h3>{p.title}</h3>}
                    {p.text && <p>{p.text}</p>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---------- Welcome ---------- */}
      {welcome.visible && welcome.text && (
        <section className="hj-about" aria-labelledby={welcome.pill ? "welcome-label" : undefined} aria-label={welcome.pill ? undefined : "Welcome"}>
          <Pill id="welcome-label">{welcome.pill}</Pill>
          <div className="hj-about-copy">
            <p ref={about}>
              <span className="hj-sr">{welcome.text}</span>
              {welcome.text.split(" ").map((w, k) => (
                <span key={k} aria-hidden="true">
                  <span className="hj-word">{w}</span>{" "}
                </span>
              ))}
            </p>
            {welcome.more && (
              <p className="yg-about-more" data-rv="">
                {welcome.more}
              </p>
            )}
          </div>
        </section>
      )}

      {/* ---------- Ways to practise (the trekking home page's bento) ---------- */}
      {practice.visible && (
        <section className="hj-bento" ref={bentoRef} aria-label="Ways to practise">
          <div className="hj-tile hj-darkc" data-rv="">
            <div className="hj-darkc-top">
              <SunMark />
              {practice.firstLabel && practice.secondLabel && (
                <span className="hj-switch">
                  <span className="hj-switch-l" aria-hidden="true">
                    <span style={{ transform: roll(group) }}>{practice.firstLabel}</span>
                    <span style={{ transform: roll(group) }}>{practice.secondLabel}</span>
                  </span>
                  <button
                    className="hj-track"
                    type="button"
                    role="switch"
                    aria-checked={!group}
                    aria-label={`Show ${practice.secondLabel.toLowerCase()} sessions`}
                    data-moving={moving ? "" : undefined}
                    onClick={flip}
                  >
                    <span className="hj-knob" />
                  </button>
                </span>
              )}
            </div>
            <div className="hj-darkc-copy" aria-live="polite">
              <p data-off={group ? undefined : ""} aria-hidden={!group}>
                {practice.firstText} {practice.firstEmphasis && <b>{practice.firstEmphasis}</b>}
              </p>
              <p data-off={group ? "" : undefined} aria-hidden={group}>
                {practice.secondText} {practice.secondEmphasis && <b>{practice.secondEmphasis}</b>}
              </p>
            </div>
            {wa && (practice.firstButton || practice.secondButton) && (
              <WhatsAppLink className="hj-tailor" href={wa}>
                <span className="hj-tailor-t">
                  <span style={{ transform: roll(group) }} aria-hidden={!group}>
                    {practice.firstButton || practice.secondButton}
                  </span>
                  <span style={{ transform: roll(group) }} aria-hidden={group}>
                    {practice.secondButton || practice.firstButton}
                  </span>
                </span>
              </WhatsAppLink>
            )}
          </div>

          <div className="hj-tile hj-photo" data-rv="" style={delay(110)}>
            {images.practice && (
              <Image className="hj-photo-img" src={images.practice.url} alt={images.practice.alt} fill sizes="(max-width: 860px) 100vw, 33vw" />
            )}
            {detailRows.length > 0 && (
              <button
                className="hj-mfy"
                type="button"
                aria-expanded={details}
                onClick={() => setDetails((v) => !v)}
                onMouseLeave={() => setDetails(false)}
              >
                <span className="hj-mfy-h">
                  {practice.detailsHeading}
                  <span className="hj-mfy-plus" aria-hidden="true" />
                </span>
                <span className="hj-mfy-b">
                  {detailRows.map((r) => (
                    <span className="hj-mfy-row" key={r.label}>
                      <span>{r.label}</span>
                      {r.value}
                    </span>
                  ))}
                </span>
              </button>
            )}
          </div>

          {(practice.offerValue || practice.offerHeading) && (
            <div className="hj-tile hj-statc yg-offer-tile" data-rv="" style={delay(220)}>
              {practice.offerValue && (
                <div className="hj-big">
                  <Roll value={practice.offerValue} on={bentoOn} delay={300} />
                </div>
              )}
              {practice.offerHeading && <h3>{practice.offerHeading}</h3>}
              {practice.offerText && <p>{practice.offerText}</p>}
              <span className="yg-offer-sun" aria-hidden="true" />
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

      {/* ---------- Philosophy ---------- */}
      {philosophy.visible && (
        <section className="hj-sec" id="philosophy" aria-labelledby="philosophy-heading" style={{ paddingTop: 60 }}>
          <Pill>{philosophy.pill}</Pill>
          <Heading id="philosophy-heading" heading={philosophy.heading} accent={philosophy.accent} style={delay(90)} />
          {philosophy.body && (
            <div className="yg-body" data-rv="" style={delay(150)}>
              {paragraphs(philosophy.body).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}
          {philosophy.pillarsLead && (
            <p className="yg-lead" data-rv="">
              {philosophy.pillarsLead}
            </p>
          )}
          {pillars.length > 0 && (
            <ul className="hj-pillars yg-three">
              {pillars.map(({ icon, title, text }, i) => {
                const Icon = ICONS[icon];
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

      {/* ---------- The story behind the name ---------- */}
      {story.visible && (
        <section className="yg-story" id="story" aria-labelledby="story-heading">
          <div className="yg-story-head">
            <span className="yg-story-mark" data-rv="">
              <SunMark />
            </span>
            <Pill>{story.pill}</Pill>
            <Heading id="story-heading" heading={story.heading} accent={story.accent} style={delay(90)} />
            {story.lede && (
              <div className="yg-body" data-rv="" style={delay(150)}>
                {paragraphs(story.lede).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}
          </div>

          {chapters.length > 0 && (
            <ol className="yg-chapters">
              {chapters.map((c, i) => {
                const photo = images.chapters[story.chapters.indexOf(c)] ?? null;
                const hasArt = photo || c.highlight.value || c.highlight.label;
                return (
                  <li className="yg-chapter" key={`${c.number}-${i}`} data-flip={i % 2 ? "" : undefined}>
                    <div className="yg-chapter-copy" data-rv="">
                      {c.number && (
                        <span className="yg-num" aria-hidden="true">
                          {c.number}
                        </span>
                      )}
                      {c.label && <p className="yg-chapter-label">{c.label}</p>}
                      {c.title && <h3>{c.title}</h3>}
                      {c.body && (
                        <div>
                          {paragraphs(c.body).map((p, k) => (
                            <p key={k}>{p}</p>
                          ))}
                        </div>
                      )}
                    </div>
                    {hasArt && (
                      <div className="yg-art" data-photo={photo ? "" : undefined} data-rv="" style={delay(120)}>
                        {photo ? (
                          <Image className="yg-art-img" src={photo.url} alt={photo.alt} fill sizes="(max-width: 860px) 100vw, 45vw" />
                        ) : (
                          <span className="yg-art-motif" data-motif={MOTIFS[i % MOTIFS.length]} aria-hidden="true" />
                        )}
                        {(c.highlight.value || c.highlight.label) && (
                          <div className="yg-art-card">
                            {c.highlight.value && <span className="yg-art-value">{c.highlight.value}</span>}
                            {c.highlight.label && <p className="yg-art-label">{c.highlight.label}</p>}
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}

          {story.belief && (
            <figure className="yg-belief" data-rv="">
              <SunMark />
              {story.beliefLabel && <figcaption>{story.beliefLabel}</figcaption>}
              <blockquote>{story.belief}</blockquote>
            </figure>
          )}
        </section>
      )}

      {/* ---------- Pricing ---------- */}
      {pricing.visible && plans.length > 0 && (
        <section className="hj-sec" id="pricing" aria-labelledby="pricing-heading" style={{ paddingTop: 150 }}>
          <Pill>{pricing.pill}</Pill>
          <Heading id="pricing-heading" heading={pricing.heading} accent={pricing.accent} style={delay(90)} />
          {pricing.lede && (
            <p className="hj-lede" data-rv="" style={delay(150)}>
              {pricing.lede}
            </p>
          )}
          <ul className="yg-plans">
            {plans.map((plan, i) => {
              const features = plan.features.filter(Boolean);
              const offer = plan.offer.price || plan.offer.text ? plan.offer : null;
              return (
                <li className="yg-plan" key={`${plan.name}-${i}`} data-featured={plan.featured ? "" : undefined} data-rv="" style={delay(i * 90)}>
                  {plan.name && <h3>{plan.name}</h3>}
                  {plan.price && (
                    <p className="yg-price">
                      <strong>{plan.price}</strong>
                      {plan.unit && <span>{plan.unit}</span>}
                    </p>
                  )}
                  {plan.text && <p className="yg-plan-text">{plan.text}</p>}
                  {plan.featuresLead && features.length > 0 && <p className="yg-plan-lead">{plan.featuresLead}</p>}
                  {features.length > 0 && (
                    <ul className="yg-feats">
                      {features.map((f, k) => (
                        <li key={k}>
                          <Check strokeWidth={2} aria-hidden />
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}
                  {plan.timing && (
                    <p className="yg-timing">
                      <Clock strokeWidth={1.8} aria-hidden />
                      {plan.timingLabel && <span>{plan.timingLabel}</span>}
                      {plan.timing}
                    </p>
                  )}
                  {offer && (
                    <div className="yg-offer">
                      {offer.label && (
                        <p className="yg-offer-label">
                          <SunMark />
                          {offer.label}
                        </p>
                      )}
                      {offer.price && (
                        <p className="yg-offer-price">
                          <strong>{offer.price}</strong>
                          {offer.unit && <span>{offer.unit}</span>}
                        </p>
                      )}
                      {offer.text && <p>{offer.text}</p>}
                    </div>
                  )}
                  {plan.closing && <p className="yg-plan-closing">{plan.closing}</p>}
                  {plan.note && (
                    <p className="yg-note">
                      <Info strokeWidth={1.8} aria-hidden />
                      <span>{plan.note}</span>
                    </p>
                  )}
                  {wa && plan.button && (
                    <div className="yg-plan-act">
                      <WhatsAppLink className="yg-plan-btn" href={wa}>
                        <WhatsAppIcon />
                        {plan.button}
                      </WhatsAppLink>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* ---------- Teaching approach ---------- */}
      {approach.visible && (
        <section className="yg-approach" aria-labelledby="approach-heading">
          {images.approach && (
            <div className="yg-approach-photo" data-rv="">
              <Image src={images.approach.url} alt={images.approach.alt} fill sizes="(max-width: 960px) 100vw, 45vw" />
            </div>
          )}
          <div className="yg-approach-copy">
            <Pill>{approach.pill}</Pill>
            <Heading id="approach-heading" heading={approach.heading} accent={approach.accent} style={delay(90)} />
            {approach.body &&
              paragraphs(approach.body).map((p, i) => (
                <p key={i} data-rv="" style={delay(150)}>
                  {p}
                </p>
              ))}
            {approach.pointsLead && points.length > 0 && (
              <p className="yg-lead" data-rv="">
                {approach.pointsLead}
              </p>
            )}
            {points.length > 0 && (
              <ul className="yg-points">
                {points.map(({ icon, title, text }, i) => {
                  const Icon = ICONS[icon];
                  return (
                    <li key={`${title}-${i}`} data-rv="" style={delay(i * 80)}>
                      <Icon strokeWidth={1.5} aria-hidden />
                      {title && <h3>{title}</h3>}
                      {text && <p>{text}</p>}
                    </li>
                  );
                })}
              </ul>
            )}
            {approach.closing && (
              <p className="yg-closing" data-rv="">
                {approach.closing}
              </p>
            )}
          </div>
        </section>
      )}

      {/* ---------- Why choose ---------- */}
      {why.visible && whyItems.length > 0 && (
        <section className="hj-sec" aria-labelledby="why-heading" style={{ paddingTop: 150 }}>
          <Pill>{why.pill}</Pill>
          <Heading id="why-heading" heading={why.heading} accent={why.accent} style={delay(90)} />
          <ul className="yg-why">
            {whyItems.map((item, i) => (
              <li key={i} data-rv="" style={delay((i % 4) * 70)}>
                <SunMark />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---------- Begin ---------- */}
      {begin.visible && (begin.heading || begin.accent) && (
        <section className="yg-begin" aria-labelledby="begin-heading">
          {images.begin && <Image className="yg-begin-img" src={images.begin.url} alt="" fill sizes="100vw" />}
          <div className="yg-begin-tint" />
          <div className="yg-rays" aria-hidden="true" />
          <Heading id="begin-heading" heading={begin.heading} accent={begin.accent} />
          {begin.body && (
            <div className="yg-body" data-rv="" style={delay(120)}>
              {paragraphs(begin.body).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}
          {wa && (begin.primaryButton || begin.secondaryButton) && (
            <div className="yg-hero-acts" data-rv="" style={delay(200)}>
              {begin.primaryButton && (
                <WhatsAppLink className="hj-cta" href={wa}>
                  <span className="hj-cta-t">
                    <span>{begin.primaryButton}</span>
                    <span aria-hidden="true">{begin.primaryButton}</span>
                  </span>
                  <span className="hj-cta-dot" aria-hidden="true">
                    <WhatsAppIcon />
                  </span>
                </WhatsAppLink>
              )}
              {begin.secondaryButton && (
                <WhatsAppLink className="yg-ghost" href={wa}>
                  <WhatsAppIcon />
                  {begin.secondaryButton}
                </WhatsAppLink>
              )}
            </div>
          )}
        </section>
      )}

      {/* ---------- Contact and registration ---------- */}
      <section className="yg-contact" id="contact" aria-labelledby="contact-heading">
        <div className="yg-contact-top">
          <div>
            {(contact.heading || contact.accent) && (
              <h2 className="hj-foot-h" id="contact-heading">
                {contact.heading} {contact.accent && <span className="hj-serif">{contact.accent}</span>}
              </h2>
            )}
            {brand.tagline && <p>{brand.tagline}</p>}
          </div>
          {wa && nav.cta && (
            <WhatsAppLink className="yg-wa-btn" href={wa}>
              <WhatsAppIcon />
              {nav.cta}
            </WhatsAppLink>
          )}
        </div>

        <div className="yg-contact-cols">
          <div>
            {brand.name && (
              <p className="yg-contact-brand">
                <SunMark />
                {brand.name}
              </p>
            )}
            {(contact.address || contact.whatsapp || instagram) && (
              <ul>
                {contact.address && (
                  <li className="yg-addr">
                    <MapPin strokeWidth={1.6} aria-hidden />
                    {contact.address}
                  </li>
                )}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon />
                      <span>
                        <span className="hj-sr">WhatsApp: </span>
                        {contact.whatsapp}
                      </span>
                    </a>
                  </li>
                )}
                {instagram && (
                  <li>
                    <a href={`https://www.instagram.com/${encodeURIComponent(instagram)}/`} target="_blank" rel="noopener noreferrer">
                      <InstagramIcon />
                      <span>
                        <span className="hj-sr">Instagram: </span>@{instagram}
                      </span>
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>
          {contact.registration.filter(Boolean).length > 0 && (
            <div>
              {contact.registrationHeading && <h3>{contact.registrationHeading}</h3>}
              <ul>
                {contact.registration.filter(Boolean).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
          {contact.payment.filter(Boolean).length > 0 && (
            <div>
              {contact.paymentHeading && <h3>{contact.paymentHeading}</h3>}
              <ul>
                {contact.payment.filter(Boolean).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
          {sectionLinks.length > 0 && (
            <div>
              <h3>{brand.short || brand.name}</h3>
              <ul>
                {sectionLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {(contact.finalMessage || brand.name) && (
          <div className="yg-final">
            {contact.finalMessage && <p>{contact.finalMessage}</p>}
            {brand.name && <strong>{brand.name}</strong>}
            {brand.tagline && <span>{brand.tagline}</span>}
          </div>
        )}

        <footer className="yg-base">
          {/* Hardcoded on purpose: `new Date()` breaks prerender under cacheComponents. */}
          <p>
            &copy; 2026 {brand.name}. All rights reserved.
          </p>
        </footer>
      </section>

      {wa && nav.cta && (
        <a className="yg-float" href={wa} target="_blank" rel="noopener noreferrer" data-on={pastHero ? "" : undefined}>
          <WhatsAppIcon />
          <span>{nav.cta}</span>
        </a>
      )}
    </div>
  );
}
