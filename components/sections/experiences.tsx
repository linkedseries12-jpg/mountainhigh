import {
  Container,
  Section,
  SectionTitle,
} from "@/components/ui/primitives";
import { Mountain, Binoculars, Flame } from "lucide-react";

const families = [
  {
    icon: Mountain,
    title: "On the trail",
    detail:
      "Classic Himalayan treks and lighter village-to-village backpacking — guided end to end, paced to the season and your group.",
    items: "Guided trekking · Backpacking · Trail discoveries",
  },
  {
    icon: Binoculars,
    title: "In the forest",
    detail:
      "Quieter days in Neora Valley, the Dooars and the Eastern mid-hills — species-focused birding and photography walks built around the best light.",
    items: "Birdwatching · Photography",
  },
  {
    icon: Flame,
    title: "In the village",
    detail:
      "Monastery visits, festival days, and meals cooked on a kitchen stove by the people hosting you — the cultural beats the trail runs through.",
    items: "Cultural exploration · Local food",
  },
];

export function Experiences() {
  return (
    <Section tone="bone" aria-labelledby="experiences-heading">
      <Container>
        <SectionTitle
          eyebrow="How we travel"
          title="Three ways to be here."
          lede="Pick one, or stitch a few together — most of our trips do."
          id="experiences-heading"
        />
        <ul className="mt-14 grid gap-5 sm:gap-6 lg:grid-cols-3">
          {families.map(({ icon: Icon, title, detail, items }) => (
            <li
              key={title}
              className="reveal group border border-charcoal/10 p-7 md:p-8 bg-bone hover:bg-stone/50 transition-colors rounded-sm"
            >
              <Icon
                className="h-6 w-6 text-forest group-hover:text-ember transition-colors"
                aria-hidden
              />
              <h3 className="mt-5 font-serif text-2xl">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/75">
                {detail}
              </p>
              <p className="mt-5 text-xs uppercase tracking-[0.2em] text-charcoal/55">
                {items}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
