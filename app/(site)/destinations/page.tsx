import type { Metadata } from "next";
import { ContentHero } from "@/components/site/content-hero";
import { Container, Section } from "@/components/ui/primitives";
import { DestinationGrid } from "@/components/sections/destination-grid";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, listDestinations } from "@/lib/content/queries";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("destinations", "/destinations");
}

export default async function DestinationsPage() {
  const [{ data }, destinations] = await Promise.all([getPage("destinations"), listDestinations()]);
  return (
    <>
      <ContentHero hero={data.hero} />

      {destinations.length > 0 && (
        <Section tone="bone">
          <Container>
            <DestinationGrid destinations={destinations} heading={data.gridHeading} withSection={false} />
          </Container>
        </Section>
      )}
    </>
  );
}
