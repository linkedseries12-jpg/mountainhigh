import Image from "next/image";
import {
  Container,
  Eyebrow,
  LinkButton,
  Section,
} from "@/components/ui/primitives";

export function BrandIntro() {
  return (
    <Section tone="bone">
      <Container>
        <div className="grid gap-16 md:gap-20 md:grid-cols-12 items-center">
          <div className="md:col-span-6 reveal">
            <Eyebrow>Who we are</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl md:text-5xl lg:text-6xl leading-[1.05]">
              Guides who grew up
              <br />
              <span className="italic">on these ridges.</span>
            </h2>
            <div className="prose-editorial mt-8 max-w-xl">
              <p>
                Mountain High is run from the Eastern Himalayas, by people from
                the Eastern Himalayas. Guides, porters, drivers, homestay hosts
                — all from Darjeeling, Sikkim and the Dooars. Not freelancers
                flown in for the season.
              </p>
              <p>
                Our routes favour quiet over famous, slow over fast, and the
                knowledge of the people who live along the trail over anything
                else.
              </p>
            </div>
            <div className="mt-10">
              <LinkButton href="/about" variant="ghost" withArrow>
                Our story
              </LinkButton>
            </div>
          </div>

          <div className="md:col-span-6 reveal">
            <div className="relative aspect-[4/5] md:aspect-[5/6] overflow-hidden rounded-sm">
              <Image
                src="https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?auto=format&fit=crop&w=1600&q=85"
                alt="A ridgeline trail disappearing into the Himalayan cloud"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
