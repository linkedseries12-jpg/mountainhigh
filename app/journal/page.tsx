import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import {
  Container,
  Section,
} from "@/components/ui/primitives";
import { JournalList } from "@/components/sections/journal-list";
import { posts } from "@/data/journal";

export const metadata: Metadata = {
  title: "The Journal",
  description:
    "Field notes, trail guides and travel stories from the Eastern Himalayas.",
  alternates: { canonical: "/journal" },
};

export default function JournalPage() {
  const sorted = [...posts].sort((a, b) => b.dateISO.localeCompare(a.dateISO));

  return (
    <>
      <PageHero
        image="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=2400&q=85"
        alt="A field notebook open on a mossy rock in the forest"
        eyebrow="The journal"
        title="Field notes"
        accent="from the trail."
        lede="Trail reports, destination writing, wildlife notes and the occasional opinion piece about how we think Himalayan travel should be done."
      />

      <Section tone="bone">
        <Container>
          <JournalList posts={sorted} />
        </Container>
      </Section>
    </>
  );
}
