import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/ui/page-hero";
import {
  Container,
  Eyebrow,
  LinkButton,
  Section,
  SectionTitle,
} from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "About",
  description:
    "Mountain High Trekking — a small Himalayan trekking company based in Siliguri, running small-group journeys with local guides across Sikkim, Darjeeling, Nepal and Bhutan.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <PageHero
        image="https://images.unsplash.com/photo-1476900543704-4312b78632f8?auto=format&fit=crop&w=2400&q=85"
        alt="Early morning mist over the Himalayan foothills"
        eyebrow="About Mountain High"
        title="A small company for the people who like"
        accent="the quieter trails."
        lede="Based in Siliguri at the foot of the Eastern Himalayas — guiding small groups through Sikkim, Darjeeling, Nepal, Bhutan and the lesser-walked valleys of West Bengal."
      />

      {/* Story */}
      <Section tone="bone">
        <Container>
          <div className="grid gap-16 md:grid-cols-12 items-start">
            <div className="md:col-span-5 reveal">
              <Eyebrow>Our story</Eyebrow>
              <h2 className="mt-5 font-display text-4xl md:text-5xl leading-[1.05]">
                Walking these mountains, a long time.
              </h2>
            </div>
            <div className="md:col-span-7 prose-editorial reveal">
              <p>
                Mountain High Trekking started with a simple idea — that the
                best Himalayan trips are the ones led by the people who
                actually live in the mountains. We guide small groups through
                the Eastern Himalayas on routes we&rsquo;ve walked for years,
                staying with families we&rsquo;ve known for longer.
              </p>
              <p>
                We&rsquo;re not an aggregator and we&rsquo;re not a mass-market
                operator. We&rsquo;re a small team that spends more time in
                the mountains than at a desk, and we build every itinerary
                around the trails, the seasons and the people.
              </p>
              <p className="text-sage text-sm">
                Company details, founding dates and formal credentials will be
                added once verified.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* Philosophy */}
      <Section tone="stone">
        <Container>
          <div className="grid gap-16 md:grid-cols-12 items-center">
            <div className="md:col-span-6 reveal">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[26px]">
                <Image
                  src="https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=85"
                  alt="A trail leading into a cloud-wrapped Himalayan forest"
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="md:col-span-6 reveal">
              <SectionTitle
                eyebrow="Our philosophy"
                title="Travel deeper. Leave lighter."
                lede="We think the mountains are a place to arrive at slowly, and leave gently. Everything we do follows from that."
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* Why Mountain High */}
      <Section tone="bone">
        <Container>
          <SectionTitle
            eyebrow="Why Mountain High"
            title="A few things we care about."
            align="center"
          />
          <ul className="mt-14 grid gap-8 md:grid-cols-3">
            {[
              {
                title: "Local guides",
                body: "Every trip is led by someone from the region — not flown in for the week.",
              },
              {
                title: "Lesser-known trails",
                body: "We spend as much time on quiet routes as on the famous ones. Often more.",
              },
              {
                title: "Small groups",
                body: "Keeps the trail quiet, the service real and the impact small.",
              },
            ].map((item) => (
              <li
                key={item.title}
                className="reveal border-t border-charcoal/15 pt-6"
              >
                <h3 className="font-display text-2xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/75">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Connection */}
      <Section tone="forest" aria-labelledby="connection">
        <Container>
          <div className="grid gap-16 md:grid-cols-12 items-start">
            <div className="md:col-span-6 reveal">
              <Eyebrow>Our connection with the Himalayas</Eyebrow>
              <h2
                id="connection"
                className="mt-5 font-display text-4xl md:text-5xl text-bone leading-[1.05]"
              >
                The mountains are not a product.
              </h2>
            </div>
            <div className="md:col-span-6 prose-editorial [&_p]:text-bone/85 reveal">
              <p>
                The Eastern Himalayas raised our team. Several of our guides
                were born in the villages the trails pass through. Everything
                we offer — routes, meals, homestays — exists because the people
                there made it possible.
              </p>
              <p>
                Our job is to introduce those places carefully, pay fairly,
                and make sure the people who do the work receive the benefit.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* Mission */}
      <Section tone="bone">
        <Container>
          <div className="max-w-3xl mx-auto text-center reveal">
            <Eyebrow>Our mission</Eyebrow>
            <h2 className="mt-5 font-display text-4xl md:text-5xl leading-[1.05]">
              To introduce the Himalayas the way they deserve to be introduced.
            </h2>
            <p className="mt-6 text-lg text-charcoal/75 leading-relaxed">
              Quietly, carefully, and in good company.
            </p>
            <div className="mt-10">
              <LinkButton href="/booking" variant="primary" withArrow>
                Plan Your Adventure
              </LinkButton>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
