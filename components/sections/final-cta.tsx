import Image from "next/image";
import { Container, LinkButton } from "@/components/ui/primitives";

export function FinalCTA() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative isolate overflow-hidden text-bone"
    >
      <Image
        src="https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=2400&q=85"
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-charcoal/70" />
      <div className="relative z-10 py-28 md:py-40">
        <Container>
          <div className="max-w-3xl reveal">
            <p className="text-[11px] uppercase tracking-[0.28em] text-ember">
              Plan with us
            </p>
            <h2
              id="final-cta-heading"
              className="mt-6 font-serif text-4xl md:text-6xl leading-[1.05]"
            >
              Your next story begins
              <br />
              <span className="italic">in the mountains.</span>
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-bone/85">
              Tell us where you want to go. We&rsquo;ll help you plan a
              journey worth remembering — matched to your pace, your interests
              and the season.
            </p>
            <div className="mt-10 flex flex-col items-start gap-4">
              <LinkButton href="/booking" variant="primary" size="lg" withArrow>
                Plan Your Adventure
              </LinkButton>
              <p className="text-xs tracking-wide text-bone/70">
                We reply personally, usually within two working days.
              </p>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
