import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import {
  Container,
  Section,
  SectionTitle,
  PlaceholderNote,
} from "@/components/ui/primitives";
import { BookingForm } from "@/components/sections/booking-form";

export const metadata: Metadata = {
  title: "Book Your Adventure",
  description:
    "Plan a Himalayan trek with Mountain High. Tell us your dates, destinations and experience level — we reply personally within two working days.",
  alternates: { canonical: "/booking" },
};

export default function BookingPage() {
  return (
    <>
      <PageHero
        image="https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=2400&q=85"
        alt="A Himalayan valley at dawn, waiting for the day's walking"
        eyebrow="Book your adventure"
        title="Let’s plan something"
        accent="quietly brilliant."
        lede="Share a few details and we’ll come back with a tailored trek proposal — routes, dates and a straight price."
      />

      <Section tone="bone">
        <Container>
          <div className="grid gap-16 lg:gap-24 lg:grid-cols-12">
            <aside className="lg:col-span-4 reveal">
              <SectionTitle
                eyebrow="How it works"
                title="Simple, personal and honest."
                lede="Every enquiry is answered by a member of the team — not a template."
              />
              <ol className="mt-8 space-y-6 text-sm text-charcoal/80">
                <li className="border-l-2 border-ember pl-5">
                  <p className="font-display text-lg text-charcoal">1. Tell us the basics</p>
                  <p className="mt-1">Dates, destinations, group size, experience.</p>
                </li>
                <li className="border-l-2 border-ember/60 pl-5">
                  <p className="font-display text-lg text-charcoal">2. We reply with options</p>
                  <p className="mt-1">Usually within two working days, with routes that fit.</p>
                </li>
                <li className="border-l-2 border-ember/40 pl-5">
                  <p className="font-display text-lg text-charcoal">3. We finalise together</p>
                  <p className="mt-1">We lock in dates, logistics and fair pricing.</p>
                </li>
              </ol>
              <div className="mt-10">
                <PlaceholderNote>
                  Backend email/CRM integration is not yet configured. The form
                  validates on both client and server, but will show a clear
                  message in place of a fake &ldquo;sent&rdquo; confirmation
                  until delivery is wired up.
                </PlaceholderNote>
              </div>
            </aside>

            <div className="lg:col-span-8 reveal">
              <BookingForm />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
