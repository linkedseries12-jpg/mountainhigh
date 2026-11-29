import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/ui/page-hero";
import {
  Container,
  Eyebrow,
  LinkButton,
  Section,
  SectionTitle,
  PlaceholderNote,
  Pill,
} from "@/components/ui/primitives";
import { guides } from "@/data/guides";

export const metadata: Metadata = {
  title: "Know Your Guides",
  description:
    "The guides at Mountain High Trekking — local expertise in the Eastern Himalayas, with specialisations in high-altitude trekking, birdwatching and village culture.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <>
      <PageHero
        image="https://images.unsplash.com/photo-1502786129293-79981df4e689?auto=format&fit=crop&w=2400&q=85"
        alt="A guide leading walkers along a Himalayan ridge"
        eyebrow="Know your guides"
        title="The people who"
        accent="make the trip."
        lede="Our guides are local — born and raised in the regions we trek through. They know the trails, the weather, the birds and the right homestays better than any guidebook."
      />

      <Section tone="bone">
        <Container>
          <SectionTitle
            eyebrow="Meet the team"
            title="Guide profiles."
            lede="Full biographies, certifications and photographs are being prepared with each guide's consent. Until published, these placeholder cards show the structure of what will appear here."
          />
          <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((g) => (
              <li
                key={g.slug}
                className="reveal rounded-[26px] overflow-hidden bg-stone/40 border border-charcoal/10"
              >
                <div className="relative aspect-[4/5]">
                  <Image
                    src={g.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover grayscale"
                  />
                </div>
                <div className="p-6 md:p-7">
                  <p className="text-[11px] uppercase tracking-[0.08em] text-forest">
                    {g.role}
                  </p>
                  <h3 className="mt-2 font-display text-2xl">
                    {g.name ?? "Guide name — to be published"}
                  </h3>
                  <p className="mt-3 text-sm text-charcoal/75 leading-relaxed">
                    {g.bio ??
                      "Biography pending the guide's consent and verification."}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {g.specializations.map((s) => (
                      <Pill key={s} tone="sage">
                        {s}
                      </Pill>
                    ))}
                  </div>

                  <dl className="mt-6 grid grid-cols-2 gap-2 text-xs text-charcoal/70">
                    <div>
                      <dt className="uppercase tracking-[0.08em] text-[10px] text-charcoal/50">
                        Experience
                      </dt>
                      <dd>
                        {g.experienceYears
                          ? `${g.experienceYears} years`
                          : "To be verified"}
                      </dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-[0.08em] text-[10px] text-charcoal/50">
                        Languages
                      </dt>
                      <dd>
                        {g.languages.length
                          ? g.languages.join(", ")
                          : "To be verified"}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4">
                    <PlaceholderNote>
                      Placeholder profile — pending verification.
                    </PlaceholderNote>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="forest">
        <Container>
          <div className="max-w-3xl reveal">
            <Eyebrow>Working with us</Eyebrow>
            <h2 className="mt-5 font-display text-4xl md:text-5xl leading-[1.05] text-bone">
              Guides, porters and hosts are paid well and treated as team.
            </h2>
            <p className="mt-6 text-lg text-bone/80 leading-relaxed">
              Fair wages, insurance where applicable, warm gear, shared meals
              and credit for the work they do. If you&rsquo;re a local guide
              interested in joining us, we&rsquo;d like to hear from you.
            </p>
            <div className="mt-8">
              <LinkButton href="/contact" variant="light" withArrow>
                Get in touch
              </LinkButton>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
