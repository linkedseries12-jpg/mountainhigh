import type { Metadata } from "next";
import { ContentHero } from "@/components/site/content-hero";
import { Container, Section } from "@/components/ui/primitives";
import { JournalList } from "@/components/sections/journal-list";
import { toJournalCard } from "@/components/sections/journal-strip";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, listJournalCategories, listPosts } from "@/lib/content/queries";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("journal", "/journal");
}

export default async function JournalPage() {
  // listPosts is newest first.
  const [{ data }, posts, categories] = await Promise.all([getPage("journal"), listPosts(), listJournalCategories()]);

  return (
    <>
      <ContentHero hero={data.hero} />

      <Section tone="bone">
        <Container>
          <JournalList posts={posts.map(toJournalCard)} categories={categories} />
        </Container>
      </Section>
    </>
  );
}
