import Image from "next/image";
import Link from "next/link";
import { LinkButton } from "@/components/ui/primitives";
import { WordReveal } from "@/components/ui/word-reveal";
import { ArrowRight, ChevronDown } from "lucide-react";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate min-h-[100svh] flex items-end overflow-hidden text-bone"
    >
      {/* IMPECCABLE-ASSET-GATE: hero/background — replace Unsplash stock with a
          real Mountain High trip photograph before launch. See
          .impeccable/launch-gates.md §1 for spec. */}
      <Image
        src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2400&q=85"
        alt="A sweeping view of the Himalayan range at first light"
        priority
        fill
        sizes="100vw"
        className="object-cover animate-drone-reveal"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-charcoal/40 via-charcoal/20 to-charcoal/80"
      />
      <div aria-hidden className="absolute inset-0 bg-forest/10 mix-blend-multiply" />

      <div className="relative z-10 w-full">
        <div className="mx-auto max-w-7xl px-5 md:px-10 pb-24 md:pb-32">
          <p className="reveal text-[11px] md:text-[12px] uppercase tracking-[0.3em] text-bone/80">
            Local guides · Eastern Himalayas
          </p>
          <h1
            id="hero-heading"
            className="mt-6 font-serif text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] max-w-4xl"
          >
            <WordReveal
              as="span"
              text="Walk these ridges"
              className="block"
              initialDelayMs={200}
              staggerMs={75}
            />
            <WordReveal
              as="span"
              text="with the people who live here."
              className="block italic text-bone/95"
              initialDelayMs={200 + 3 * 75}
              staggerMs={75}
            />
          </h1>
          <p className="reveal mt-8 max-w-2xl text-base md:text-lg leading-relaxed text-bone/85">
            Darjeeling, Sikkim, Nepal, Bhutan, Neora Valley, Kalimpong, the
            Dooars — guided by people who grew up on these trails, not
            freelancers flown in for the season.
          </p>
          <div className="reveal mt-10 flex flex-wrap items-center gap-5">
            <LinkButton href="/booking" variant="primary" size="lg" withArrow>
              Plan Your Trek
            </LinkButton>
            <Link
              href="/destinations"
              className="group inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.2em] text-bone/85 hover:text-bone transition-colors"
            >
              Explore destinations
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center text-bone/70"
      >
        <span className="text-[11px] uppercase tracking-[0.3em]">Scroll</span>
        <ChevronDown className="mt-2 h-4 w-4 animate-scroll-hint" />
      </div>
    </section>
  );
}
