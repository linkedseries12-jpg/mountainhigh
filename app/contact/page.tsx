import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { Mail, MapPin, MessageCircle, Camera, Share2, Play } from "lucide-react";
import {
  Container,
  LinkButton,
  Section,
  SectionTitle,
  PlaceholderNote,
} from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Mountain High Trekking — we respond to every trek enquiry personally.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        image="https://images.unsplash.com/photo-1465056836041-7f43ac27dcb5?auto=format&fit=crop&w=2400&q=85"
        alt="A quiet forest trail in the Eastern Himalayas"
        eyebrow="Contact"
        title="Let’s talk about"
        accent="the trail."
        lede="Whether you have a specific trek in mind or just a season and a rough number of days, we’ll help you figure out the right trip."
      />

      <Section tone="bone">
        <Container>
          <div className="grid gap-16 lg:gap-24 lg:grid-cols-12">
            <div className="lg:col-span-5 reveal">
              <SectionTitle
                eyebrow="Reach us"
                title="Direct, personal and quick."
                lede="For trek-specific enquiries, use the booking form. For everything else, this is the easiest way to say hello."
              />

              <ul className="mt-10 space-y-6 text-sm">
                <li className="flex gap-4">
                  <span className="mt-1 text-forest">
                    <Mail className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-lg">Email</p>
                    <a
                      href="mailto:support@mountainhigh.in"
                      className="text-charcoal/80 hover:text-ember transition-colors"
                    >
                      support@mountainhigh.in
                    </a>
                    <PlaceholderNote>
                      Email address pending verification.
                    </PlaceholderNote>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="mt-1 text-forest">
                    <MessageCircle className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-lg">WhatsApp</p>
                    <p className="text-charcoal/70">
                      WhatsApp number will appear here once verified.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="mt-1 text-forest">
                    <MapPin className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-lg">Based in</p>
                    <p className="text-charcoal/80">
                      Siliguri, West Bengal, India
                    </p>
                    <PlaceholderNote>
                      Street address and office hours to be added.
                    </PlaceholderNote>
                  </div>
                </li>
              </ul>

              <div className="mt-10">
                <p className="text-[11px] uppercase tracking-[0.08em] text-charcoal/60">
                  Social
                </p>
                <div className="mt-4 flex items-center gap-5">
                  <a
                    href="#"
                    aria-label="Instagram (link pending verification)"
                    className="text-charcoal/70 hover:text-ember transition-colors"
                  >
                    <Camera className="h-5 w-5" aria-hidden />
                  </a>
                  <a
                    href="#"
                    aria-label="Facebook (link pending verification)"
                    className="text-charcoal/70 hover:text-ember transition-colors"
                  >
                    <Share2 className="h-5 w-5" aria-hidden />
                  </a>
                  <a
                    href="#"
                    aria-label="YouTube (link pending verification)"
                    className="text-charcoal/70 hover:text-ember transition-colors"
                  >
                    <Play className="h-5 w-5" aria-hidden />
                  </a>
                </div>
              </div>

              <div className="mt-10">
                <LinkButton href="/booking" variant="secondary" withArrow>
                  Start an enquiry
                </LinkButton>
              </div>
            </div>

            <div className="lg:col-span-7 reveal">
              <div className="relative aspect-[4/5] md:aspect-[5/4] overflow-hidden rounded-[26px] border border-charcoal/10">
                <div className="absolute inset-0 bg-stone flex items-center justify-center">
                  <div className="text-center max-w-sm px-6">
                    <MapPin className="mx-auto h-8 w-8 text-forest" aria-hidden />
                    <p className="mt-4 font-display text-xl">Map embed</p>
                    <p className="mt-2 text-sm text-charcoal/70">
                      A Google Maps embed will appear here once the registered
                      business address is verified.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
