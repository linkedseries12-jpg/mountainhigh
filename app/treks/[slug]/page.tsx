import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/ui/page-hero";
import { notFound } from "next/navigation";
import {
  Container,
  Eyebrow,
  LinkButton,
  Section,
  PlaceholderNote,
  Pill,
} from "@/components/ui/primitives";
import { treks, getTrek, type Trek } from "@/data/treks";
import { getDestination } from "@/data/destinations";
import {
  Gauge,
  Clock,
  Mountain,
  CalendarDays,
  Route,
  Tent,
  Utensils,
  ShieldCheck,
  BookOpen,
  Plus,
  Minus,
} from "lucide-react";

export async function generateStaticParams() {
  return treks.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/treks/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const trek = getTrek(slug);
  if (!trek) return {};
  return {
    title: `${trek.name} Trek`,
    description: trek.summary,
    alternates: { canonical: `/treks/${trek.slug}` },
    openGraph: {
      title: `${trek.name} · Mountain High Trekking`,
      description: trek.summary,
      images: [trek.image],
    },
  };
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  // A glass fact tile in the page hero (styles in components/journeys/journeys.css).
  return (
    <div>
      <dt>
        <Icon aria-hidden />
        {label}
      </dt>
      <dd data-tbc={value === "Coming soon" ? "" : undefined}>{value}</dd>
    </div>
  );
}

function fmtDifficulty(d: Trek["difficulty"]) {
  return d ? d[0].toUpperCase() + d.slice(1) : "Coming soon";
}
function fmtDuration(d: Trek["durationDays"]) {
  return d ? `${d} days` : "Coming soon";
}
function fmtAltitude(a: Trek["maxAltitudeM"]) {
  return a ? `${a.toLocaleString()} m` : "Coming soon";
}
function fmtSeason(s: string[]) {
  return s.length ? s.join(", ") : "Coming soon";
}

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

async function TrekContent({
  params,
}: Pick<PageProps<"/treks/[slug]">, "params">) {
  const { slug } = await params;
  const trek = getTrek(slug);
  if (!trek) notFound();
  const dest = getDestination(trek.destinationSlug);

  const hasNoOperationalDetails =
    !trek.difficulty &&
    !trek.durationDays &&
    !trek.maxAltitudeM &&
    trek.bestSeasons.length === 0 &&
    !trek.route &&
    trek.itinerary.length === 0 &&
    trek.inclusions.length === 0 &&
    trek.exclusions.length === 0;

  return (
    <>
      <PageHero
        image={trek.image}
        alt={`${trek.name} — ${trek.location}`}
        crumbs={[{ href: "/treks", label: "Treks" }]}
        current={trek.name}
        eyebrow={trek.location}
        title={trek.name}
        lede={trek.summary}
      >
        <dl className="hj-phero-stats">
          <Stat icon={Gauge} label="Difficulty" value={fmtDifficulty(trek.difficulty)} />
          <Stat icon={Clock} label="Duration" value={fmtDuration(trek.durationDays)} />
          <Stat icon={Mountain} label="Max altitude" value={fmtAltitude(trek.maxAltitudeM)} />
          <Stat icon={CalendarDays} label="Best season" value={fmtSeason(trek.bestSeasons)} />
        </dl>
      </PageHero>

      <Section tone="bone">
        <Container>
          <div className="grid gap-16 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="reveal">
                <Eyebrow>Overview</Eyebrow>
                <h2 className="mt-5 font-display text-3xl md:text-4xl leading-[1.08]">
                  About this trek.
                </h2>
                <p className="mt-6 text-lg leading-relaxed text-charcoal/80 max-w-3xl">
                  {trek.overview}
                </p>
              </div>

              {hasNoOperationalDetails && (
                <div className="reveal mt-10 rounded-[26px] border border-dashed border-charcoal/25 bg-stone/40 p-6">
                  <p className="text-sm text-charcoal/75 leading-relaxed">
                    <strong className="font-display text-base text-charcoal block mb-1">
                      Operational details coming soon.
                    </strong>
                    Day-wise itinerary, route, accommodation, meals, inclusions
                    and preparation notes are being verified with our guides.
                    Start an enquiry below and we&rsquo;ll share the current
                    operational brief directly.
                  </p>
                </div>
              )}

              {trek.route && (
                <section className="reveal mt-14">
                  <h3 className="flex items-center gap-2 font-display text-2xl md:text-3xl">
                    <Route className="h-5 w-5 text-forest" aria-hidden /> Route
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-charcoal/80">
                    {trek.route}
                  </p>
                </section>
              )}

              {trek.itinerary.length > 0 && (
                <section className="reveal mt-14">
                  <h3 className="flex items-center gap-2 font-display text-2xl md:text-3xl">
                    <CalendarDays className="h-5 w-5 text-forest" aria-hidden />{" "}
                    Day-wise itinerary
                  </h3>
                  <ol className="mt-6 space-y-5">
                    {trek.itinerary.map((d) => (
                      <li
                        key={d.day}
                        className="rounded-[26px] border border-charcoal/10 p-5"
                      >
                        <p className="text-[11px] uppercase tracking-[0.08em] text-forest">
                          Day {d.day}
                        </p>
                        <h4 className="mt-1 font-display text-xl">{d.title}</h4>
                        <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
                          {d.detail}
                        </p>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {(trek.accommodation || trek.meals) && (
                <section className="reveal mt-14 grid gap-8 md:grid-cols-2">
                  {trek.accommodation && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <Tent className="h-5 w-5 text-forest" aria-hidden />{" "}
                        Accommodation
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                        {trek.accommodation}
                      </p>
                    </div>
                  )}
                  {trek.meals && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <Utensils className="h-5 w-5 text-forest" aria-hidden />{" "}
                        Meals
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                        {trek.meals}
                      </p>
                    </div>
                  )}
                </section>
              )}

              {(trek.inclusions.length > 0 || trek.exclusions.length > 0) && (
                <section className="reveal mt-14 grid gap-8 md:grid-cols-2">
                  {trek.inclusions.length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <Plus className="h-5 w-5 text-sage" aria-hidden />{" "}
                        Inclusions
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-charcoal/80">
                        {trek.inclusions.map((i) => (
                          <li key={i} className="pl-4 relative">
                            <span
                              aria-hidden
                              className="absolute left-0 top-2 h-1.5 w-1.5 rounded-full bg-sage"
                            />
                            {i}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {trek.exclusions.length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <Minus className="h-5 w-5 text-ember" aria-hidden />{" "}
                        Exclusions
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-charcoal/80">
                        {trek.exclusions.map((i) => (
                          <li key={i} className="pl-4 relative">
                            <span
                              aria-hidden
                              className="absolute left-0 top-2 h-1.5 w-1.5 rounded-full bg-ember"
                            />
                            {i}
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
                        <BookOpen className="h-5 w-5 text-forest" aria-hidden />{" "}
                        Preparation
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                        {trek.preparation}
                      </p>
                    </div>
                  )}
                  {trek.safety && (
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-xl">
                        <ShieldCheck className="h-5 w-5 text-forest" aria-hidden />{" "}
                        Safety
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                        {trek.safety}
                      </p>
                    </div>
                  )}
                </section>
              )}

              {trek.faqs.length > 0 && (
                <section className="reveal mt-14">
                  <h3 className="font-display text-2xl md:text-3xl">
                    Frequently asked
                  </h3>
                  <dl className="mt-6 space-y-5">
                    {trek.faqs.map((f, i) => (
                      <div
                        key={i}
                        className="border-b border-charcoal/10 pb-5"
                      >
                        <dt className="font-display text-lg">{f.q}</dt>
                        <dd className="mt-2 text-sm text-charcoal/80 leading-relaxed">
                          {f.a}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-28 self-start reveal">
              <div className="rounded-[26px] border border-charcoal/15 bg-stone/40 p-7">
                <p className="text-[11px] uppercase tracking-[0.08em] text-forest">
                  Plan this trek
                </p>
                <h3 className="mt-3 font-display text-2xl">
                  Walk {trek.name} with us.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/75">
                  Pick a season, tell us about your group and we&rsquo;ll send
                  a verified operational brief and current pricing.
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  <LinkButton href="/booking" variant="secondary" withArrow>
                    Start an enquiry
                  </LinkButton>
                  {dest && (
                    <LinkButton
                      href={`/destinations/${dest.slug}`}
                      variant="ghost"
                    >
                      About {dest.name}
                    </LinkButton>
                  )}
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Pill tone="neutral">
                    Difficulty · {fmtDifficulty(trek.difficulty)}
                  </Pill>
                  <Pill tone="neutral">
                    {fmtDuration(trek.durationDays)}
                  </Pill>
                </div>
                <div className="mt-5">
                  <PlaceholderNote>
                    Prices, inclusions and itinerary are shared directly on
                    enquiry and never invented.
                  </PlaceholderNote>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </Section>
    </>
  );
}
