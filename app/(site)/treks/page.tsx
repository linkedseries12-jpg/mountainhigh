import type { Metadata } from "next";
import { ContentHero } from "@/components/site/content-hero";
import { Container, Section } from "@/components/ui/primitives";
import { TrekCatalog } from "@/components/sections/trek-catalog";
import { toTrekCard } from "@/components/sections/trek-grid";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, listDestinations, listTreks } from "@/lib/content/queries";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("treks", "/treks");
}

export default async function TreksPage() {
  const [{ data }, treks, destinations] = await Promise.all([getPage("treks"), listTreks(), listDestinations()]);
  return (
    <>
      <ContentHero hero={data.hero} />

      <Section tone="bone">
        <Container>
          <TrekCatalog
            treks={treks.map(toTrekCard)}
            destinations={destinations.map((d) => ({ slug: d.slug, name: d.name }))}
          />
        </Container>
      </Section>
    </>
  );
}
