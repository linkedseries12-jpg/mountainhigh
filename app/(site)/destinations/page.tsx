import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import {
  Container,
  Section,
} from "@/components/ui/primitives";
import { DestinationGrid } from "@/components/sections/destination-grid";

export const metadata: Metadata = {
  title: "Destinations",
  description:
    "Seven corners of the Eastern Himalayas — Darjeeling, Kalimpong, Sikkim, Dooars, Neora Valley, Nepal and Bhutan. Each with its own trails, culture and quiet corners.",
  alternates: { canonical: "/destinations" },
};

export default function DestinationsPage() {
  return (
    <>
      <PageHero
        image="https://images.unsplash.com/photo-1544464605-cb0c6ec0eecd?auto=format&fit=crop&w=2400&q=85"
        alt="A panorama of the Eastern Himalayan ranges"
        eyebrow="Destinations"
        title="Where the"
        accent="trails begin."
        lede="Seven regions we know well, from tea-garden hills to high glacial passes."
      />

      <Section tone="bone">
        <Container>
          <DestinationGrid heading="All destinations." withSection={false} />
        </Container>
      </Section>
    </>
  );
}
