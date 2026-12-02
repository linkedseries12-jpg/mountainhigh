import type { Metadata } from "next";
import Image from "next/image";
import { ContentHero } from "@/components/site/content-hero";
import { Container, Eyebrow, LinkButton, Section, SectionTitle } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/content/metadata";
import { getMediaItems, getPage } from "@/lib/content/queries";
import { paragraphs } from "@/lib/content/schemas/common";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("about", "/about");
}

export default async function AboutPage() {
  const { data } = await getPage("about");
  const { hero, story, philosophy, why, connection, mission } = data;
  const media = await getMediaItems([philosophy.imageId]);
  const philosophyImage = philosophy.imageId ? media[philosophy.imageId] : undefined;
  const storyText = paragraphs(story.body);
  const connectionText = paragraphs(connection.body);
  const whyItems = why.items.filter((item) => item.title || item.text);

  return (
    <>
      <ContentHero hero={hero} />

      {story.visible && (story.heading || storyText.length > 0) && (
        <Section tone="bone">
          <Container>
            <div className="grid gap-16 md:grid-cols-12 items-start">
              <div className="md:col-span-5 reveal">
                {story.eyebrow && <Eyebrow>{story.eyebrow}</Eyebrow>}
                {story.heading && (
                  <h2 className="mt-5 font-display text-4xl md:text-5xl leading-[1.05]">{story.heading}</h2>
                )}
              </div>
              <div className="md:col-span-7 prose-editorial reveal">
                {storyText.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </Container>
        </Section>
      )}

      {philosophy.visible && (philosophy.title || philosophy.lede || philosophyImage) && (
        <Section tone="stone">
          <Container>
            <div className="grid gap-16 md:grid-cols-12 items-center">
              {philosophyImage && (
                <div className="md:col-span-6 reveal">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[26px]">
                    <Image
                      src={philosophyImage.url}
                      alt={philosophyImage.alt}
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              )}
              <div className="md:col-span-6 reveal">
                <SectionTitle
                  eyebrow={philosophy.eyebrow || undefined}
                  title={philosophy.title}
                  lede={philosophy.lede || undefined}
                />
              </div>
            </div>
          </Container>
        </Section>
      )}

      {why.visible && (why.title || whyItems.length > 0) && (
        <Section tone="bone">
          <Container>
            <SectionTitle eyebrow={why.eyebrow || undefined} title={why.title} align="center" />
            {whyItems.length > 0 && (
              <ul className="mt-14 grid gap-8 md:grid-cols-3">
                {whyItems.map((item, i) => (
                  <li key={i} className="reveal border-t border-charcoal/15 pt-6">
                    {item.title && <h3 className="font-display text-2xl">{item.title}</h3>}
                    {item.text && <p className="mt-3 text-sm leading-relaxed text-charcoal/75">{item.text}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Container>
        </Section>
      )}

      {connection.visible && (connection.heading || connectionText.length > 0) && (
        <Section tone="forest" aria-labelledby={connection.heading ? "connection" : undefined}>
          <Container>
            <div className="grid gap-16 md:grid-cols-12 items-start">
              <div className="md:col-span-6 reveal">
                {connection.eyebrow && <Eyebrow>{connection.eyebrow}</Eyebrow>}
                {connection.heading && (
                  <h2 id="connection" className="mt-5 font-display text-4xl md:text-5xl text-bone leading-[1.05]">
                    {connection.heading}
                  </h2>
                )}
              </div>
              <div className="md:col-span-6 prose-editorial [&_p]:text-bone/85 reveal">
                {connectionText.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </Container>
        </Section>
      )}

      {mission.visible && (mission.heading || mission.text || mission.button) && (
        <Section tone="bone">
          <Container>
            <div className="max-w-3xl mx-auto text-center reveal">
              {mission.eyebrow && <Eyebrow>{mission.eyebrow}</Eyebrow>}
              {mission.heading && (
                <h2 className="mt-5 font-display text-4xl md:text-5xl leading-[1.05]">{mission.heading}</h2>
              )}
              {mission.text && <p className="mt-6 text-lg text-charcoal/75 leading-relaxed">{mission.text}</p>}
              {mission.button && (
                <div className="mt-10">
                  <LinkButton href="/booking" variant="primary" withArrow>
                    {mission.button}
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
