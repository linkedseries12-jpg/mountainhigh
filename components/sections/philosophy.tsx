import Image from "next/image";
import { Container, Eyebrow, Section } from "@/components/ui/primitives";
import { Leaf, Users, Mountain, Compass } from "lucide-react";

const pillars = [
  {
    icon: Leaf,
    title: "Responsible tourism",
    detail:
      "Small groups, no single-use plastic on trail, and itineraries designed to leave trails and villages better than we found them.",
  },
  {
    icon: Users,
    title: "Local employment",
    detail:
      "Guides, porters, drivers and homestay hosts are all from the regions we trek through. Their knowledge is the trip.",
  },
  {
    icon: Mountain,
    title: "Respect for nature",
    detail:
      "We stay out of nesting sites, keep distance from wildlife, and treat every forest the way we'd like ours to be treated.",
  },
  {
    icon: Compass,
    title: "Cultural preservation",
    detail:
      "Community-based experiences — monastery visits, village meals, traditional cooking — on the hosts' terms, never performance-led.",
  },
];

export function Philosophy() {
  return (
    <Section tone="forest" aria-labelledby="philosophy-heading">
      <Container>
        <div className="grid gap-16 md:gap-20 md:grid-cols-12 items-start">
          <div className="md:col-span-5 reveal">
            <Eyebrow>Our philosophy</Eyebrow>
            <h2
              id="philosophy-heading"
              className="mt-5 font-serif text-4xl md:text-5xl lg:text-6xl leading-[1.05] text-bone"
            >
              Travel deeper.
              <br />
              <span className="italic">Leave lighter.</span>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-bone/80 max-w-md">
              Four quiet principles guide every trek we run — because the
              Himalayas are not a backdrop, they are a living place with
              people, animals and histories of their own.
            </p>
            {/* IMPECCABLE-ASSET-GATE: philosophy/inline — replace Unsplash
                stock with a real photo of an Eastern-Himalayan trail Mountain
                High actually walks. See .impeccable/launch-gates.md §2 for spec. */}
            <div className="mt-10 relative aspect-[5/4] overflow-hidden rounded-sm">
              <Image
                src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1400&q=80"
                alt="A quiet forest trail in the Eastern Himalayas"
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <ul className="md:col-span-7 grid gap-6 sm:grid-cols-2">
            {pillars.map(({ icon: Icon, title, detail }) => (
              <li
                key={title}
                className="reveal rounded-sm border border-bone/15 bg-forest-dark/40 p-7 md:p-8"
              >
                <Icon className="h-6 w-6 text-ember" aria-hidden />
                <h3 className="mt-5 font-serif text-xl text-bone">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-bone/75">
                  {detail}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
