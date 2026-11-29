import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { destinations } from "@/data/destinations";
import {
  Container,
  Section,
  SectionTitle,
} from "@/components/ui/primitives";

export function DestinationGrid({
  heading = "Where we go.",
  eyebrow = "Destinations",
  lede,
  tone = "bone",
  withSection = true,
}: {
  heading?: string;
  eyebrow?: string;
  lede?: string;
  tone?: "bone" | "stone";
  withSection?: boolean;
}) {
  const body = (
    <>
      <SectionTitle
        eyebrow={eyebrow}
        title={heading}
        lede={lede}
        id="destinations-heading"
      />
      <ul
        className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        data-stagger="90"
        data-stagger-delay="100"
      >
        {destinations.map((d, i) => (
          <li
            key={d.slug}
            className={`card-lift group relative overflow-hidden rounded-[26px] bg-charcoal ${
              i === 0 ? "sm:col-span-2 lg:col-span-2 lg:row-span-2" : ""
            }`}
          >
            <Link
              href={`/destinations/${d.slug}`}
              className="block h-full"
              aria-label={`Explore ${d.name}`}
            >
              <div
                className={`relative w-full ${
                  i === 0
                    ? "aspect-[4/3] sm:aspect-[16/11] lg:aspect-auto lg:h-full lg:min-h-[560px]"
                    : "aspect-[4/5]"
                }`}
              >
                <Image
                  src={d.image}
                  alt={`${d.name} landscape`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/20 to-charcoal/10"
                />
              </div>
              <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8 text-bone">
                <p className="text-[11px] uppercase tracking-[0.24em] text-bone/75">
                  {d.region}
                </p>
                <h3 className="mt-2 font-display text-3xl md:text-4xl">
                  {d.name}
                </h3>
                <p className="mt-3 max-w-md text-sm md:text-base text-bone/85 leading-relaxed">
                  {d.tagline}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.08em] text-ember">
                  Explore destination
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );

  if (!withSection) return <div>{body}</div>;
  return (
    <Section
      tone={tone}
      aria-labelledby="destinations-heading"
      id="destinations"
    >
      <Container>{body}</Container>
    </Section>
  );
}
