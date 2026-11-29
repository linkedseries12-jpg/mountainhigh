import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mountain, Clock, Gauge } from "lucide-react";
import type { Trek } from "@/data/treks";
import {
  Container,
  Section,
  SectionTitle,
  Pill,
} from "@/components/ui/primitives";

function formatDifficulty(d: Trek["difficulty"]) {
  if (!d) return "Details coming soon";
  return d[0].toUpperCase() + d.slice(1);
}

function formatDuration(days: Trek["durationDays"]) {
  if (!days) return "Details coming soon";
  return `${days} days`;
}

export function TrekCard({ trek }: { trek: Trek }) {
  return (
    <article className="card-lift group overflow-hidden rounded-[26px] bg-bone border border-charcoal/10 flex flex-col">
      <Link
        href={`/treks/${trek.slug}`}
        className="block relative aspect-[4/3] overflow-hidden"
        aria-label={`View ${trek.name} trek details`}
      >
        <Image
          src={trek.image}
          alt={`${trek.name} — ${trek.location}`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
        />
      </Link>
      <div className="p-6 md:p-7 flex flex-col flex-1">
        <p className="text-[11px] uppercase tracking-[0.08em] text-forest">
          {trek.location}
        </p>
        <h3 className="mt-2 font-display text-2xl md:text-3xl text-charcoal">
          <Link
            href={`/treks/${trek.slug}`}
            className="hover:text-ember transition-colors"
          >
            {trek.name}
          </Link>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/75 line-clamp-3">
          {trek.summary}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-xs text-charcoal/70">
          <div className="flex items-center gap-2">
            <Gauge className="h-3.5 w-3.5 text-sage" aria-hidden />
            <dt className="sr-only">Difficulty</dt>
            <dd>{formatDifficulty(trek.difficulty)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-sage" aria-hidden />
            <dt className="sr-only">Duration</dt>
            <dd>{formatDuration(trek.durationDays)}</dd>
          </div>
          <div className="flex items-center gap-2 col-span-2">
            <Mountain className="h-3.5 w-3.5 text-sage" aria-hidden />
            <dt className="sr-only">Max altitude</dt>
            <dd>
              {trek.maxAltitudeM
                ? `${trek.maxAltitudeM.toLocaleString()} m`
                : "Altitude — coming soon"}
            </dd>
          </div>
        </dl>

        <div className="mt-6 pt-5 border-t border-charcoal/10 flex items-center justify-between">
          {trek.bestSeasons.length === 0 ? (
            <Pill tone="neutral">Season — TBC</Pill>
          ) : (
            <Pill tone="sage">{trek.bestSeasons.join(" · ")}</Pill>
          )}
          <Link
            href={`/treks/${trek.slug}`}
            className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.08em] text-ember hover:text-ember-dark transition-colors"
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
  heading = "Featured treks.",
  eyebrow = "Trekking experiences",
  lede,
  tone = "stone",
  showSection = true,
}: {
  treks: Trek[];
  heading?: string;
  eyebrow?: string;
  lede?: string;
  tone?: "bone" | "stone" | "forest";
  showSection?: boolean;
}) {
  const body = (
    <>
      <SectionTitle
        eyebrow={eyebrow}
        title={heading}
        lede={lede}
        id="treks-heading"
      />
      <div
        className="mt-14 grid gap-6 md:gap-8 sm:grid-cols-2 lg:grid-cols-3"
        data-stagger="80"
        data-stagger-delay="100"
      >
        {treks.map((t) => (
          <TrekCard key={t.slug} trek={t} />
        ))}
      </div>
    </>
  );
  if (!showSection) return <div>{body}</div>;
  return (
    <Section tone={tone} aria-labelledby="treks-heading" id="treks">
      <Container>{body}</Container>
    </Section>
  );
}
