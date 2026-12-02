import type { Metadata } from "next";
import Image from "next/image";
import { ContentHero } from "@/components/site/content-hero";
import { Container, Eyebrow, LinkButton, Pill, Section, SectionTitle } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, listGuides } from "@/lib/content/queries";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("guides", "/guides");
}

const label = "uppercase tracking-[0.08em] text-[10px] text-charcoal/50";

export default async function GuidesPage() {
  const [{ data }, guides] = await Promise.all([getPage("guides"), listGuides()]);
  const { hero, team, join } = data;

  return (
    <>
      <ContentHero hero={hero} />

      {/* Only published guides are listed; with none, the section stays hidden. */}
      {team.visible && guides.length > 0 && (
        <Section tone="bone">
          <Container>
            {team.title && (
              <SectionTitle eyebrow={team.eyebrow || undefined} title={team.title} lede={team.lede || undefined} />
            )}
            <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((g) => (
                <li key={g.id} className="reveal rounded-[26px] overflow-hidden bg-stone/40 border border-charcoal/10">
                  {g.photo && (
                    <div className="relative aspect-[4/5]">
                      <Image
                        src={g.photo.url}
                        alt={g.photo.alt}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6 md:p-7">
                    {g.role && <p className="text-[11px] uppercase tracking-[0.08em] text-forest">{g.role}</p>}
                    <h3 className="mt-2 font-display text-2xl">{g.name}</h3>
                    {g.bio && <p className="mt-3 text-sm text-charcoal/75 leading-relaxed">{g.bio}</p>}

                    {g.specialisations.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {g.specialisations.map((s) => (
                          <Pill key={s} tone="sage">
                            {s}
                          </Pill>
                        ))}
                      </div>
                    )}

                    {(g.experienceYears || g.languages.length > 0 || g.certifications.length > 0) && (
                      <dl className="mt-6 grid grid-cols-2 gap-2 text-xs text-charcoal/70">
                        {g.experienceYears ? (
                          <div>
                            <dt className={label}>Experience</dt>
                            <dd>{g.experienceYears} years</dd>
                          </div>
                        ) : null}
                        {g.languages.length > 0 && (
                          <div>
                            <dt className={label}>Languages</dt>
                            <dd>{g.languages.join(", ")}</dd>
                          </div>
                        )}
                        {g.certifications.length > 0 && (
                          <div className="col-span-2">
                            <dt className={label}>Certifications</dt>
                            <dd>{g.certifications.join(", ")}</dd>
                          </div>
                        )}
                      </dl>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      {join.visible && (join.heading || join.text || join.button) && (
        <Section tone="forest">
          <Container>
            <div className="max-w-3xl reveal">
              {join.eyebrow && <Eyebrow>{join.eyebrow}</Eyebrow>}
              {join.heading && (
                <h2 className="mt-5 font-display text-4xl md:text-5xl leading-[1.05] text-bone">{join.heading}</h2>
              )}
              {join.text && <p className="mt-6 text-lg text-bone/80 leading-relaxed">{join.text}</p>}
              {join.button && (
                <div className="mt-8">
                  <LinkButton href="/contact" variant="light" withArrow>
                    {join.button}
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
