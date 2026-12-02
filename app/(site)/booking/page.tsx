import type { Metadata } from "next";
import { clsx } from "clsx";
import { ContentHero } from "@/components/site/content-hero";
import { Container, Section, SectionTitle, PlaceholderNote } from "@/components/ui/primitives";
import { BookingForm } from "@/components/sections/booking-form";
import { pageMetadata } from "@/lib/content/metadata";
import { getPage, listDestinations, listTreks } from "@/lib/content/queries";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("booking", "/booking");
}

// Each step's rule fades a little more than the one before.
const stepBorders = ["border-ember", "border-ember/60", "border-ember/40"];

export default async function BookingPage() {
  const [{ data }, destinations, treks] = await Promise.all([getPage("booking"), listDestinations(), listTreks()]);
  const { hero, steps } = data;
  const items = steps.items.filter((s) => s.title || s.text);

  return (
    <>
      <ContentHero hero={hero} />

      <Section tone="bone">
        <Container>
          <div className="grid gap-16 lg:gap-24 lg:grid-cols-12">
            <aside className="lg:col-span-4 reveal">
              {steps.visible && (
                <>
                  {steps.title && (
                    <SectionTitle eyebrow={steps.eyebrow || undefined} title={steps.title} lede={steps.lede || undefined} />
                  )}
                  {items.length > 0 && (
                    <ol className="mt-8 space-y-6 text-sm text-charcoal/80">
                      {items.map((s, i) => (
                        <li key={i} className={clsx("border-l-2 pl-5", stepBorders[Math.min(i, stepBorders.length - 1)])}>
                          {s.title && (
                            <p className="font-display text-lg text-charcoal">
                              {i + 1}. {s.title}
                            </p>
                          )}
                          {s.text && <p className="mt-1">{s.text}</p>}
                        </li>
                      ))}
                    </ol>
                  )}
                </>
              )}
              <div className="mt-10">
                <PlaceholderNote>
                  Backend email/CRM integration is not yet configured. The form validates on both client and server,
                  but will show a clear message in place of a fake &ldquo;sent&rdquo; confirmation until delivery is
                  wired up.
                </PlaceholderNote>
              </div>
            </aside>

            <div className="lg:col-span-8 reveal">
              <BookingForm destinationNames={destinations.map((d) => d.name)} trekNames={treks.map((t) => t.title)} />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
