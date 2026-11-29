import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import {
  Container,
  Section,
  PlaceholderNote,
} from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Mountain High Trekking's privacy policy — the information we collect, how we use it and your rights.",
  alternates: { canonical: "/privacy" },
};

const sections = [
  {
    heading: "Information we collect",
    body: [
      "We collect only the information we need to respond to your enquiry and plan your trip. This may include your name, email address, phone number, preferred destinations and travel dates.",
    ],
  },
  {
    heading: "Device and cookie data",
    body: [
      "If we use analytics on this website, we may collect anonymous device and browsing data to understand how the site is used. The specific cookies and analytics tools in use will be listed here once finalised.",
    ],
  },
  {
    heading: "Booking enquiries",
    body: [
      "Enquiry details are stored only as long as needed to help you plan a trip or to send trip-related communication you have asked for.",
    ],
  },
  {
    heading: "Payment information",
    body: [
      "If payment collection is added in future, we will update this section with the specific payment provider, the data they process and their security practices. At this time, no payment data is collected on this site.",
    ],
  },
  {
    heading: "Purpose of data processing",
    body: [
      "We use your information to answer enquiries, send trip proposals, arrange logistics, and keep in touch about trips you've asked about. We do not sell your data.",
    ],
  },
  {
    heading: "Data retention",
    body: [
      "Enquiry and trip data is retained only as long as required for operational, accounting or legal reasons. On request, we will delete your data wherever doing so does not conflict with a legal requirement.",
    ],
  },
  {
    heading: "Security",
    body: [
      "We take reasonable technical and organisational measures to protect the information we hold. No system is perfectly secure, but we only use services we trust and we limit internal access to the people who need it.",
    ],
  },
  {
    heading: "Third-party services",
    body: [
      "This site may use third-party services for hosting, email, analytics or customer communication. A current list and their roles will be published in this section once finalised.",
    ],
  },
  {
    heading: "International data transfers",
    body: [
      "Depending on the services we use, your data may be processed outside your home country. Any such transfers will be governed by the privacy terms of the relevant providers.",
    ],
  },
  {
    heading: "Your rights",
    body: [
      "You can ask us what data we hold about you, request corrections, ask us to delete it, or withdraw consent to any processing based on consent. Reach us via the contact page to make a request.",
    ],
  },
  {
    heading: "Contact",
    body: [
      "For any privacy-related question, please use the Contact page. The specific email address for privacy requests will be published once verified.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy"
        accent="Policy."
        lede="Last updated: 2026-11-25"
      />

      <Section tone="bone">
        <Container>
          <div className="grid gap-16 lg:grid-cols-12">
            <aside className="lg:col-span-4 lg:sticky lg:top-28 self-start">
              <p className="text-[11px] uppercase tracking-[0.08em] text-charcoal/60">
                On this page
              </p>
              <ol className="mt-5 space-y-2 text-sm">
                {sections.map((s, i) => (
                  <li key={s.heading}>
                    <a
                      href={`#s-${i}`}
                      className="text-charcoal/80 hover:text-ember transition-colors"
                    >
                      {i + 1}. {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
              <div className="mt-6">
                <PlaceholderNote>
                  Draft text. This policy must be reviewed by legal counsel
                  before publication. It does not claim compliance with any
                  specific jurisdiction.
                </PlaceholderNote>
              </div>
            </aside>

            <article className="lg:col-span-8 prose-editorial">
              {sections.map((s, i) => (
                <section
                  key={s.heading}
                  id={`s-${i}`}
                  className="mt-12 first:mt-0"
                >
                  <h2 className="font-display text-2xl md:text-3xl">
                    {i + 1}. {s.heading}
                  </h2>
                  <div className="mt-4">
                    {s.body.map((p, j) => (
                      <p key={j}>{p}</p>
                    ))}
                  </div>
                </section>
              ))}
            </article>
          </div>
        </Container>
      </Section>
    </>
  );
}
