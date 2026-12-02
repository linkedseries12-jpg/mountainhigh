import type { Metadata } from "next";
import { Suspense, type ComponentType } from "react";
import { notFound } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  Clock,
  Gauge,
  Minus,
  Mountain,
  Plus,
  Route,
  ShieldCheck,
  Tent,
  Utensils,
} from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { Container, Eyebrow, LinkButton, Pill, Section } from "@/components/ui/primitives";
import { formatAltitude, formatDifficulty, formatDuration, formatMonths } from "@/lib/content/format";
import { itemMetadata } from "@/lib/content/metadata";
import { getPage, getSiteSettings, getTrek, listTreks } from "@/lib/content/queries";
import { fill } from "@/lib/content/schemas/common";
import { RichTextView } from "@/lib/rich-text/render";
import { isRichTextEmpty } from "@/lib/rich-text/text";

// A build needs at least one path; with no treks published the placeholder
// slug simply renders the 404 page.
const NO_TREKS = "__none";

export async function generateStaticParams() {
  const list = await listTreks();
  return list.length ? list.map((t) => ({ slug: t.slug })) : [{ slug: NO_TREKS }];
}

export async function generateMetadata({ params }: PageProps<"/treks/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const trek = await getTrek(slug);
  if (!trek) return {};
  return itemMetadata({
    path: `/treks/${trek.slug}`,
    title: `${trek.title} Trek`,
    description: trek.summary,
    seoTitle: trek.seoTitle,
    seoDescription: trek.seoDescription,
    image: trek.cover,
    ogImage: trek.ogImage,
  });
}

/** A glass fact tile in the page hero (styles in components/journeys/journeys.css). */
function Stat({ icon: Icon, label, value }: { icon: ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div>
      <dt>
        <Icon aria-hidden />
        {label}
      </dt>
      <dd>{value}</dd>
    </div>
  );
}

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// The overview's rich text, styled like the single paragraph it replaced.
const overviewClasses = {
  p: "text-lg leading-relaxed text-charcoal/80",
  h2: "pt-4 font-display text-2xl md:text-3xl",
  h3: "pt-2 font-display text-xl",
  ul: "list-disc pl-5 space-y-1 text-lg leading-relaxed text-charcoal/80",
  ol: "list-decimal pl-5 space-y-1 text-lg leading-relaxed text-charcoal/80",
  blockquote: "border-l-2 border-ember pl-5 text-lg italic text-charcoal/75",
  hr: "border-charcoal/10",
  a: "underline underline-offset-2 hover:text-ember transition-colors",
};

const bodyText = "mt-3 text-sm leading-relaxed text-charcoal/80 whitespace-pre-line";

// `params` is URL data, so it is read inside <Suspense>: with partialPrefetching
// the route's App Shell is shared by every trek link and can't hold one slug's
// content. Slugs from generateStaticParams are still fully prerendered, so a
// direct visit gets the whole page; the fallback (an empty hero band that keeps
// the white nav legible) only shows while a client navigation streams in.
export default function TrekPage({ params }: PageProps<"/treks/[slug]">) {
  return (
    <Suspense fallback={<div className="hj hj-phero" aria-hidden />}>
      <TrekContent params={params} />
    </Suspense>
  );
}

async function TrekContent({ params }: Pick<PageProps<"/treks/[slug]">, "params">) {
  const { slug } = await params;
  const [trek, { data: page }, { nav }] = await Promise.all([getTrek(slug), getPage("treks"), getSiteSettings()]);
  if (!trek) notFound();

  const d = page.detail;
  const dest = trek.destination;
  const difficulty = formatDifficulty(trek.difficulty);
  const duration = formatDuration(trek.durationDays);
  const altitude = formatAltitude(trek.maxAltitudeM);
  const season = formatMonths(trek.bestMonths);
  const hasOverview = !isRichTextEmpty(trek.description);
  const planHeading = fill(d.planHeading, trek.title);
  const pills = [
    difficulty && `Difficulty · ${difficulty}`,
    duration,
    trek.groupSize && `Group · ${trek.groupSize}`,
    trek.priceFromInr && `From ${inr(trek.priceFromInr)}`,
  ].filter((p): p is string => !!p);

  return (
    <>
      <PageHero
        image={trek.cover?.url}
        alt={trek.locationLabel ? `${trek.title} — ${trek.locationLabel}` : trek.title}
        crumbs={[{ href: "/treks", label: nav.treks || "Treks" }]}
        current={trek.title}
        eyebrow={trek.locationLabel || undefined}
        title={trek.title}
        lede={trek.summary || undefined}
      >
        {(difficulty || duration || altitude || season) && (
          <dl className="hj-phero-stats">
            {difficulty && <Stat icon={Gauge} label="Difficulty" value={difficulty} />}
            {duration && <Stat icon={Clock} label="Duration" value={duration} />}
            {altitude && <Stat icon={Mountain} label="Max altitude" value={altitude} />}
            {season && <Stat icon={CalendarDays} label="Best season" value={season} />}
          </dl>
        )}
      </PageHero>

      <Section tone="bone">
        <Container>
          <div className="grid gap-16 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {hasOverview && (
                <div className="reveal">
                  {d.overviewEyebrow && <Eyebrow>{d.overviewEyebrow}</Eyebrow>}
                  {d.overviewHeading && (
                    <h2 className="mt-5 font-display text-3xl md:text-4xl leading-[1.08]">{d.overviewHeading}</h2>
                  )}
                  <div className="mt-6 max-w-3xl space-y-4">
                    <RichTextView doc={trek.description} classes={overviewClasses} />
                  </div>
                </div>
              )}

              {trek.route && (
                <section className="reveal mt-14">
                  <h3 className="flex items-center gap-2 font-display text-2xl md:text-3xl">
                    <Route className="h-5 w-5 text-forest" aria-hidden /> Route
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-charcoal/80 whitespace-pre-line">{trek.route}</p>
                </section>
              )}

              {trek.itinerary.length > 0 && (
                <section className="reveal mt-14">
                  <h3 className="flex items-center gap-2 font-display text-2xl md:text-3xl">
                    <CalendarDays className="h-5 w-5 text-forest" aria-hidden /> Day-wise itinerary
                  </h3>
                  <ol className="mt-6 space-y-5">
                    {trek.itinerary.map((day) => {
                      const facts = [
                        day.distanceKm && `${Number(day.distanceKm).toLocaleString("en-GB")} km`,
                        formatAltitude(day.altitudeM),
                      ].filter(Boolean);
                      return (
                        <li key={day.dayNumber} className="rounded-[26px] border border-charcoal/10 p-5">
                          <p className="text-[11px] uppercase tracking-[0.08em] text-forest">
                            Day {day.dayNumber}
                            {facts.length > 0 && <span className="text-charcoal/50"> · {facts.join(" · ")}</span>}
                          </p>
                          <h4 className="mt-1 font-display text-xl">{day.title}</h4>
                          {day.description && (
                            <p className="mt-2 text-sm leading-relaxed text-charcoal/80 whitespace-pre-line">
                              {day.description}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </section>
              )}

              {(trek.accommodation || trek.meals) && (
                <section className="reveal mt-14 grid gap-8 md:grid-cols-2">
                  {trek.accommodation && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <Tent className="h-5 w-5 text-forest" aria-hidden /> Accommodation
                      </h3>
                      <p className={bodyText}>{trek.accommodation}</p>
                    </div>
                  )}
                  {trek.meals && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <Utensils className="h-5 w-5 text-forest" aria-hidden /> Meals
                      </h3>
                      <p className={bodyText}>{trek.meals}</p>
                    </div>
                  )}
                </section>
              )}

              {(trek.inclusions.length > 0 || trek.exclusions.length > 0) && (
                <section className="reveal mt-14 grid gap-8 md:grid-cols-2">
                  {trek.inclusions.length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <Plus className="h-5 w-5 text-sage" aria-hidden /> Inclusions
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-charcoal/80">
                        {trek.inclusions.map((item) => (
                          <li key={item} className="pl-4 relative">
                            <span aria-hidden className="absolute left-0 top-2 h-1.5 w-1.5 rounded-full bg-sage" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {trek.exclusions.length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <Minus className="h-5 w-5 text-ember" aria-hidden /> Exclusions
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-charcoal/80">
                        {trek.exclusions.map((item) => (
                          <li key={item} className="pl-4 relative">
                            <span aria-hidden className="absolute left-0 top-2 h-1.5 w-1.5 rounded-full bg-ember" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}

              {(trek.preparation || trek.safety) && (
                <section className="reveal mt-14 grid gap-8 md:grid-cols-2">
                  {trek.preparation && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <BookOpen className="h-5 w-5 text-forest" aria-hidden /> Preparation
                      </h3>
                      <p className={bodyText}>{trek.preparation}</p>
                    </div>
                  )}
                  {trek.safety && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <ShieldCheck className="h-5 w-5 text-forest" aria-hidden /> Safety
                      </h3>
                      <p className={bodyText}>{trek.safety}</p>
                    </div>
                  )}
                </section>
              )}

              {trek.faqs.length > 0 && (
                <section className="reveal mt-14">
                  <h3 className="font-display text-2xl md:text-3xl">Frequently asked</h3>
                  <dl className="mt-6 space-y-5">
                    {trek.faqs.map((f, i) => (
                      <div key={i} className="border-b border-charcoal/10 pb-5">
                        <dt className="font-display text-lg">{f.question}</dt>
                        <dd className="mt-2 text-sm text-charcoal/80 leading-relaxed whitespace-pre-line">{f.answer}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-28 self-start reveal">
              <div className="rounded-[26px] border border-charcoal/15 bg-stone/40 p-7">
                {d.planEyebrow && <p className="text-[11px] uppercase tracking-[0.08em] text-forest">{d.planEyebrow}</p>}
                {planHeading && <h3 className="mt-3 font-display text-2xl">{planHeading}</h3>}
                {d.planText && <p className="mt-3 text-sm leading-relaxed text-charcoal/75">{d.planText}</p>}
                {(d.planButton || (dest && d.destinationButton)) && (
                  <div className="mt-6 flex flex-col gap-3">
                    {d.planButton && (
                      <LinkButton href="/booking" variant="secondary" withArrow>
                        {d.planButton}
                      </LinkButton>
                    )}
                    {dest && d.destinationButton && (
                      <LinkButton href={`/destinations/${dest.slug}`} variant="ghost">
                        {fill(d.destinationButton, dest.name)}
                      </LinkButton>
                    )}
                  </div>
                )}
                {pills.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {pills.map((p) => (
                      <Pill key={p} tone="neutral">
                        {p}
                      </Pill>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </Container>
      </Section>
    </>
  );
}
