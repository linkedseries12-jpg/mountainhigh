import type { Metadata } from "next";
import { ContentHero } from "@/components/site/content-hero";
import { Container, Section } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage } from "@/lib/content/queries";
import { editorialClasses, RichTextView } from "@/lib/rich-text/render";
import { isRichTextEmpty } from "@/lib/rich-text/text";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("privacy", "/privacy");
}

export default async function PrivacyPage() {
  const { data } = await getPage("privacy");
  const sections = data.sections.filter((s) => s.heading || !isRichTextEmpty(s.body));

  return (
    <>
      <ContentHero hero={data.hero} />

      {sections.length > 0 && (
        <Section tone="bone">
          <Container>
            <div className="grid gap-16 lg:grid-cols-12">
              <aside className="lg:col-span-4 lg:sticky lg:top-28 self-start">
                <p className="text-[11px] uppercase tracking-[0.08em] text-charcoal/60">On this page</p>
                <ol className="mt-5 space-y-2 text-sm">
                  {sections.map((s, i) =>
                    s.heading ? (
                      <li key={i}>
                        <a href={`#s-${i}`} className="text-charcoal/80 hover:text-ember transition-colors">
                          {i + 1}. {s.heading}
                        </a>
                      </li>
                    ) : null
                  )}
                </ol>
              </aside>

              <article className="lg:col-span-8 prose-editorial">
                {sections.map((s, i) => (
                  <section key={i} id={`s-${i}`} className="mt-12 first:mt-0">
                    {s.heading && (
                      <h2 className="font-display text-2xl md:text-3xl">
                        {i + 1}. {s.heading}
                      </h2>
                    )}
                    <div className="mt-4">
                      <RichTextView doc={s.body} classes={editorialClasses} />
                    </div>
                  </section>
                ))}
              </article>
            </div>
          </Container>
        </Section>
      )}
    </>
  );
}
