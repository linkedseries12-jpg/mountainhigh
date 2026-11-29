import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import {
  Container,
  Section,
} from "@/components/ui/primitives";
import { TrekCatalog } from "@/components/sections/trek-catalog";
import { treks } from "@/data/treks";

export const metadata: Metadata = {
  title: "Trekking Experiences",
  description:
    "Our catalogue of Eastern Himalayan treks. Filter by destination, difficulty, duration and experience type.",
  alternates: { canonical: "/treks" },
};

export default function TreksPage() {
  return (
    <>
      <PageHero
        image="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=2400&q=85"
        alt="A trekker crossing a high Himalayan ridge"
        eyebrow="Trekking experiences"
        title="The trails"
        accent="we walk."
        lede="Everything from quiet two-day village walks to committing high-altitude traverses. Operational details are published after verification — we won’t invent what we can’t confirm."
      />

      <Section tone="bone">
        <Container>
          <TrekCatalog treks={treks} />
        </Container>
      </Section>
    </>
  );
}
