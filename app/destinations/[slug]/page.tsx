import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/ui/page-hero";
import { notFound } from "next/navigation";
import {
  Container,
  Eyebrow,
  LinkButton,
  Section,
  SectionTitle,
} from "@/components/ui/primitives";
import { TrekGrid } from "@/components/sections/trek-grid";
import { destinations, getDestination } from "@/data/destinations";
import { getTreksByDestination, treks } from "@/data/treks";
import { Leaf, Mountain, Users, Bird } from "lucide-react";

export async function generateStaticParams() {
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/destinations/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const dest = getDestination(slug);
  if (!dest) return {};
  return {
    title: dest.name,
    description: dest.tagline,
    alternates: { canonical: `/destinations/${dest.slug}` },
    openGraph: {
      title: `${dest.name} · Mountain High Trekking`,
      description: dest.tagline,
      images: [dest.image],
    },
  };
}

const sections = [
  { key: "landscape", title: "Landscape & nature", icon: Mountain },
  { key: "trekking", title: "Trekking opportunities", icon: Leaf },
  { key: "culture", title: "Culture & local experiences", icon: Users },
  { key: "wildlife", title: "Wildlife & birds", icon: Bird },
] as const;

// `params` is read inside <Suspense> so the shared App Shell stays
// URL-independent and navigation stays instant; see app/treks/[slug]/page.tsx.
export default function DestinationPage({
  params,
}: PageProps<"/destinations/[slug]">) {
  return (
    <Suspense fallback={<div className="hj hj-phero" aria-hidden />}>
      <DestinationContent params={params} />
    </Suspense>
  );
}

async function DestinationContent({
  params,
}: Pick<PageProps<"/destinations/[slug]">, "params">) {
  const { slug } = await params;
  const dest = getDestination(slug);
  if (!dest) notFound();

  const related = Array.from(
    new Set([
      ...getTreksByDestination(dest.slug).map((t) => t.slug),
      ...dest.relatedTrekSlugs,
    ])
  )
    .map((s) => treks.find((t) => t.slug === s))
    .filter((t): t is NonNullable<typeof t> => !!t);

  return (
    <>
      <PageHero
        image={dest.image}
        alt={`${dest.name} landscape`}
        crumbs={[{ href: "/destinations", label: "Destinations" }]}
        current={dest.name}
        eyebrow={dest.region}
        title={dest.name}
        lede={dest.tagline}
      />

      <Section tone="bone">
        <Container>
          <div className="grid gap-16 lg:grid-cols-12">
            <div className="lg:col-span-4 reveal">
              <Eyebrow>Introduction</Eyebrow>
              <h2 className="mt-5 font-display text-3xl md:text-4xl leading-[1.08]">
                A first word about {dest.name}.
              </h2>
            </div>
            <div className="lg:col-span-8 prose-editorial reveal">
              <p>{dest.intro}</p>
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="stone">
        <Container>
          <div className="grid gap-10 md:grid-cols-2">
            {sections.map(({ key, title, icon: Icon }) => (
              <article
                key={key}
                className="reveal bg-bone border border-charcoal/10 rounded-[26px] p-8 md:p-10"
              >
                <Icon className="h-6 w-6 text-forest" aria-hidden />
                <h3 className="mt-5 font-display text-2xl md:text-3xl">{title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-charcoal/80">
                  {dest[key as keyof typeof dest] as string}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      {related.length > 0 && (
        <TrekGrid
          treks={related}
          eyebrow={`${dest.name} treks`}
          heading="Related treks."
          tone="bone"
        />
      )}

      <Section tone="forest">
        <Container>
          <div className="max-w-3xl reveal">
            <SectionTitle
              eyebrow="Plan this one"
              title={`Interested in ${dest.name}?`}
              lede="Tell us when you're thinking of travelling and what kind of walking you have in mind — we'll suggest a route that suits."
              tone="light"
            />
            <div className="mt-8">
              <LinkButton href="/booking" variant="primary" withArrow>
                Start an enquiry
              </LinkButton>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
