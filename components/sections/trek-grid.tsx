import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mountain, Clock, Gauge } from "lucide-react";
import { Container, Section, SectionTitle, Pill } from "@/components/ui/primitives";
import { formatAltitude, formatDifficulty, formatDuration, formatMonths } from "@/lib/content/format";
import type { TrekSummary } from "@/lib/content/queries";

/** What a trek card needs. Plain data, so the client-side catalog can filter it. */
export type TrekCardData = {
  slug: string;
  name: string;
  location: string;
  summary: string;
  image: string | null;
  difficulty: string | null;
  durationDays: number | null;
  maxAltitudeM: number | null;
  bestMonths: number[];
  destinationSlug: string | null;
};

export function toTrekCard(t: TrekSummary): TrekCardData {
  return {
    slug: t.slug,
    name: t.title,
    location: t.locationLabel ?? "",
    summary: t.summary ?? "",
    image: t.cover?.url ?? null,
    difficulty: t.difficulty,
    durationDays: t.durationDays,
    maxAltitudeM: t.maxAltitudeM,
    bestMonths: t.bestMonths,
    destinationSlug: t.destination?.slug ?? null,
  };
}

export function TrekCard({ trek }: { trek: TrekCardData }) {
  const difficulty = formatDifficulty(trek.difficulty);
  const duration = formatDuration(trek.durationDays);
  const altitude = formatAltitude(trek.maxAltitudeM);
  const season = formatMonths(trek.bestMonths);

  return (
    <article className="card-lift group overflow-hidden rounded-[26px] bg-bone border border-charcoal/10 flex flex-col">
      {trek.image && (
        <Link
          href={`/treks/${trek.slug}`}
          className="block relative aspect-[4/3] overflow-hidden"
          aria-label={`View ${trek.name} trek details`}
        >
          <Image
            src={trek.image}
            alt={trek.location ? `${trek.name} — ${trek.location}` : trek.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
          />
        </Link>
      )}
      <div className="p-6 md:p-7 flex flex-col flex-1">
        {trek.location && <p className="text-[11px] uppercase tracking-[0.08em] text-forest">{trek.location}</p>}
        <h3 className="mt-2 font-display text-2xl md:text-3xl text-charcoal">
          <Link href={`/treks/${trek.slug}`} className="hover:text-ember transition-colors">
            {trek.name}
          </Link>
        </h3>
        {trek.summary && (
          <p className="mt-3 text-sm leading-relaxed text-charcoal/75 line-clamp-3">{trek.summary}</p>
        )}

        {(difficulty || duration || altitude) && (
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-xs text-charcoal/70">
            {difficulty && (
              <div className="flex items-center gap-2">
                <Gauge className="h-3.5 w-3.5 text-sage" aria-hidden />
                <dt className="sr-only">Difficulty</dt>
                <dd>{difficulty}</dd>
              </div>
            )}
            {duration && (
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-sage" aria-hidden />
                <dt className="sr-only">Duration</dt>
                <dd>{duration}</dd>
              </div>
            )}
            {altitude && (
              <div className="flex items-center gap-2 col-span-2">
                <Mountain className="h-3.5 w-3.5 text-sage" aria-hidden />
                <dt className="sr-only">Max altitude</dt>
                <dd>{altitude}</dd>
              </div>
            )}
          </dl>
        )}

        <div className="mt-6 pt-5 border-t border-charcoal/10 flex items-center justify-between">
          {season && <Pill tone="sage">{season}</Pill>}
          <Link
            href={`/treks/${trek.slug}`}
            className="ml-auto inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.08em] text-ember hover:text-ember-dark transition-colors"
          >
            View details
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TrekGrid({
  treks,
  heading,
  eyebrow,
  lede,
  tone = "stone",
  showSection = true,
}: {
  treks: TrekCardData[];
  heading?: string;
  eyebrow?: string;
  lede?: string;
  tone?: "bone" | "stone" | "forest";
  showSection?: boolean;
}) {
  const body = (
    <>
      {heading && (
        <SectionTitle eyebrow={eyebrow || undefined} title={heading} lede={lede || undefined} id="treks-heading" />
      )}
      <div className="mt-14 grid gap-6 md:gap-8 sm:grid-cols-2 lg:grid-cols-3" data-stagger="80" data-stagger-delay="100">
        {treks.map((t) => (
          <TrekCard key={t.slug} trek={t} />
        ))}
      </div>
    </>
  );
  if (!showSection) return <div>{body}</div>;
  return (
    <Section tone={tone} aria-labelledby={heading ? "treks-heading" : undefined} id="treks">
      <Container>{body}</Container>
    </Section>
  );
}
