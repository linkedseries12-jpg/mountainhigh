import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Bird, Leaf, Mountain, Users } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { Container, Eyebrow, LinkButton, Section, SectionTitle } from "@/components/ui/primitives";
import { TrekGrid, toTrekCard } from "@/components/sections/trek-grid";
import { itemMetadata } from "@/lib/content/metadata";
import { getDestination, getPage, getSiteSettings, listDestinationTreks, listDestinations } from "@/lib/content/queries";
import { fill, paragraphs } from "@/lib/content/schemas/common";

// A build needs at least one path; with no destinations published the
// placeholder slug simply renders the 404 page.
const NO_DESTINATIONS = "__none";

export async function generateStaticParams() {
  const list = await listDestinations();
  return list.length ? list.map((d) => ({ slug: d.slug })) : [{ slug: NO_DESTINATIONS }];
}

export async function generateMetadata({ params }: PageProps<"/destinations/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const dest = await getDestination(slug);
  if (!dest) return {};
  return itemMetadata({
    path: `/destinations/${dest.slug}`,
    title: dest.name,
    description: dest.tagline,
    seoTitle: dest.seoTitle,
    seoDescription: dest.seoDescription,
    image: dest.hero,
    ogImage: dest.ogImage,
  });
}

const ICONS = { landscape: Mountain, trekking: Leaf, culture: Users, wildlife: Bird } as const;

// `params` is read inside <Suspense> so the shared App Shell stays
// URL-independent and navigation stays instant; see app/treks/[slug]/page.tsx.
export default function DestinationPage({ params }: PageProps<"/destinations/[slug]">) {
  return (
    <Suspense fallback={<div className="hj hj-phero" aria-hidden />}>
      <DestinationContent params={params} />
    </Suspense>
  );
}

async function DestinationContent({ params }: Pick<PageProps<"/destinations/[slug]">, "params">) {
  const { slug } = await params;
  const [dest, { data: page }, { nav }] = await Promise.all([getDestination(slug), getPage("destinations"), getSiteSettings()]);
  if (!dest) notFound();

  const related = (await listDestinationTreks(dest.id)).map(toTrekCard);
  const d = page.detail;
  const intro = paragraphs(dest.intro ?? "");
  const facets = (
    [
      { key: "landscape", title: d.landscapeTitle, text: dest.landscape },
      { key: "trekking", title: d.trekkingTitle, text: dest.trekking },
      { key: "culture", title: d.cultureTitle, text: dest.culture },
      { key: "wildlife", title: d.wildlifeTitle, text: dest.wildlife },
    ] as const
  ).filter((f) => f.text);
  const ctaHeading = fill(d.ctaHeading, dest.name);

  return (
    <>
      <PageHero
        image={dest.hero?.url}
        alt={`${dest.name} landscape`}
        crumbs={[{ href: "/destinations", label: nav.destinations || "Destinations" }]}
        current={dest.name}
        eyebrow={dest.region || undefined}
        title={dest.name}
        lede={dest.tagline || undefined}
      />

      {intro.length > 0 && (
        <Section tone="bone">
          <Container>
            <div className="grid gap-16 lg:grid-cols-12">
              <div className="lg:col-span-4 reveal">
                {d.introEyebrow && <Eyebrow>{d.introEyebrow}</Eyebrow>}
                {d.introHeading && (
                  <h2 className="mt-5 font-display text-3xl md:text-4xl leading-[1.08]">{fill(d.introHeading, dest.name)}</h2>
                )}
              </div>
              <div className="lg:col-span-8 prose-editorial reveal">
                {intro.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </Container>
        </Section>
      )}

      {facets.length > 0 && (
        <Section tone="stone">
          <Container>
            <div className="grid gap-10 md:grid-cols-2">
              {facets.map(({ key, title, text }) => {
                const Icon = ICONS[key];
                return (
                  <article key={key} className="reveal bg-bone border border-charcoal/10 rounded-[26px] p-8 md:p-10">
                    <Icon className="h-6 w-6 text-forest" aria-hidden />
                    {title && <h3 className="mt-5 font-display text-2xl md:text-3xl">{title}</h3>}
                    <p className="mt-4 text-sm leading-relaxed text-charcoal/80 whitespace-pre-line">{text}</p>
                  </article>
                );
              })}
            </div>
          </Container>
        </Section>
      )}

      {related.length > 0 && (
        <TrekGrid treks={related} eyebrow={fill(d.treksEyebrow, dest.name)} heading={d.treksHeading} tone="bone" />
      )}

      {(ctaHeading || d.ctaText || d.ctaButton) && (
        <Section tone="forest">
          <Container>
            <div className="max-w-3xl reveal">
              {ctaHeading && (
                <SectionTitle eyebrow={d.ctaEyebrow || undefined} title={ctaHeading} lede={d.ctaText || undefined} tone="light" />
              )}
              {d.ctaButton && (
                <div className="mt-8">
                  <LinkButton href="/booking" variant="primary" withArrow>
                    {d.ctaButton}
                  </LinkButton>
                </div>
              )}
            </div>
          </Container>
        </Section>
      )}
    </>
  );
}
