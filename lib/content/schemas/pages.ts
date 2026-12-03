import { z } from "zod";
import { richTextSchema } from "@/lib/rich-text/schema";
import { group, hero, list, longText, mediaRef, section, text } from "./common";

// One schema per fixed page (pages.key). Each page's form in the admin is built
// from these fields, and every optional section has a show/hide switch.
// "{name}" in the detail-page templates is replaced with the item's name.

const titled = z.object({ title: text(120), text: text(600) });

export const pillarIcons = ["leaf", "users", "mountain", "compass"] as const;

export const homePageSchema = z.object({
  hero: group({
    imageId: mediaRef,
    headingStart: text(60),
    /** Words the headline cycles through, one at a time. */
    rotatingWords: list(z.string().trim().min(1).max(40), 8),
    headingEnd: text(120),
    text: text(400),
    ctaLabel: text(40),
    ctaHoverLabel: text(40),
  }),
  featured: section({
    pill: text(40),
    heading: text(120),
    accent: text(120),
    /** Treks shown in the carousel, in this order. */
    trekIds: list(z.uuid(), 12).meta({
      widget: "select",
      source: "treks",
      title: "Treks in the carousel",
      description: "Shown in this order. Only published treks appear on the site.",
    }),
    allTreksLabel: text(40),
  }),
  about: section({
    pill: text(40),
    text: text(800),
    linkLabel: text(40),
  }),
  travel: section({
    guidedLabel: text(40),
    guidedText: text(300),
    guidedEmphasis: text(120),
    guidedButton: text(40),
    backpackingLabel: text(40),
    backpackingText: text(300),
    backpackingEmphasis: text(120),
    backpackingButton: text(40),
    imageId: mediaRef,
    whoHeading: text(60),
    whoRows: list(z.object({ label: text(40), value: text(120) }), 6),
    waysHeading: text(60),
    waysText: text(200),
    ways: list(z.object({ label: text(40), items: list(z.string().trim().min(1).max(60), 8) }), 5),
  }),
  stats: section({
    /** Value is free text, so "4 of 5" works. */
    items: list(z.object({ value: text(20), label: text(80) }), 6),
  }),
  destinations: section({
    pill: text(40),
    heading: text(120),
    accent: text(120),
    lede: text(400),
  }),
  philosophy: section({
    pill: text(40),
    heading: text(120),
    accent: text(120),
    lede: text(400),
    pillars: list(z.object({ icon: z.enum(pillarIcons).default("leaf"), title: text(80), text: text(400) }), 6),
  }),
  journal: section({
    pill: text(40),
    heading: text(120),
    accent: text(120),
    linkLabel: text(40),
  }),
});

export const aboutPageSchema = z.object({
  hero,
  story: section({ eyebrow: text(60), heading: text(160), body: longText() }),
  philosophy: section({ imageId: mediaRef, eyebrow: text(60), title: text(160), lede: text(600) }),
  why: section({ eyebrow: text(60), title: text(160), items: list(titled, 6) }),
  connection: section({ eyebrow: text(80), heading: text(160), body: longText() }),
  mission: section({ eyebrow: text(60), heading: text(200), text: text(300), button: text(40) }),
});

export const guidesPageSchema = z.object({
  hero,
  /** Shown only when at least one guide is published. */
  team: section({ eyebrow: text(60), title: text(120), lede: text(600) }),
  join: section({ eyebrow: text(60), heading: text(200), text: text(600), button: text(40) }),
});

export const contactPageSchema = z.object({
  hero,
  reach: group({ eyebrow: text(60), title: text(120), lede: text(400), button: text(40) }),
});

export const bookingPageSchema = z.object({
  hero,
  steps: section({
    eyebrow: text(60),
    title: text(120),
    lede: text(400),
    items: list(titled, 6),
  }),
});

export const privacyPageSchema = z.object({
  hero,
  sections: list(z.object({ heading: text(160), body: richTextSchema }), 30),
});

export const destinationsPageSchema = z.object({
  hero,
  gridHeading: text(120),
  detail: group({
    introEyebrow: text(60),
    introHeading: text(160),
    landscapeTitle: text(80),
    trekkingTitle: text(80),
    cultureTitle: text(80),
    wildlifeTitle: text(80),
    treksEyebrow: text(80),
    treksHeading: text(120),
    ctaEyebrow: text(60),
    ctaHeading: text(160),
    ctaText: text(400),
    ctaButton: text(40),
  }),
});

export const treksPageSchema = z.object({
  hero,
  detail: group({
    overviewEyebrow: text(60),
    overviewHeading: text(160),
    planEyebrow: text(60),
    planHeading: text(160),
    planText: text(400),
    planButton: text(40),
    destinationButton: text(60),
  }),
});

export const journalPageSchema = z.object({
  hero,
  detail: group({
    shareLabel: text(60),
    relatedEyebrow: text(60),
    relatedHeading: text(120),
  }),
});

/** A photo print on the intro sheet, with its handwritten label. */
const print = z.object({ imageId: mediaRef, label: text(60) });

/**
 * The intro screen in front of the home page (components/site/home-intro.tsx):
 * a paper sheet that slides sideways as you scroll, with the Yoga and Trek
 * hold buttons floating at the bottom. "Lead" text is inked; "rest" is grey.
 */
export const introPageSchema = z.object({
  hero: group({
    lead: text(120),
    rest: text(240),
    /** Handwritten note under the prints, with an arrow. */
    note: text(60),
    /** The wide print, then the tall one. */
    landscapeImageId: mediaRef,
    portraitImageId: mediaRef,
  }),
  about: group({
    /** Handwritten; a line break starts a new line. */
    kicker: text(80),
    lead: text(120),
    rest: text(400),
  }),
  /** Three tall prints, each with a handwritten label. */
  prints: list(print, 3),
  promise: group({
    muted: text(300),
    bold: text(300),
    /** Handwritten aside; a line break starts a new line. */
    note: text(80),
  }),
  closing: group({
    title: text(160),
    note: text(80),
    /** A wide, soft photo that fades in behind the closing words. */
    skyImageId: mediaRef,
  }),
  buttons: group({
    /** An empty label hides the Yoga button. */
    yoga: text(30),
    /** The way into the site; it shows "Enter" when left empty. */
    trek: text(30),
    holding: text(30),
    done: text(30),
  }),
});

// ------------------------------------------------------------------ yoga

export const yogaIcons = ["body", "mind", "spirit", "align", "breath", "presence", "guide"] as const;

const yogaPoint = z.object({ icon: z.enum(yogaIcons).default("body"), title: text(80), text: text(400) });

/** One of the three pillars behind the studio's name. */
const yogaChapter = z.object({
  /** "01", "02", "03". */
  number: text(4),
  label: text(80),
  title: text(120),
  /** Blank lines separate paragraphs. */
  body: longText(1600),
  /** A photo beside the story; without one the highlight shows on its own card. */
  imageId: mediaRef,
  highlight: group({ value: text(40), label: text(160) }),
});

const yogaPlan = z.object({
  name: text(80),
  price: text(30),
  unit: text(40),
  text: text(400),
  /** Shown above the features, e.g. "Our therapeutic sessions may include:". */
  featuresLead: text(120),
  features: list(text(200), 10),
  timingLabel: text(40),
  timing: text(60),
  /** A highlighted offer inside the card. */
  offer: group({ label: text(60), price: text(30), unit: text(40), text: text(200) }),
  closing: text(400),
  /** Small print, e.g. that therapeutic yoga does not replace medical care. */
  note: text(400),
  button: text(40),
  /** Draws the card in the dark, highlighted style. */
  featured: z.boolean().default(false),
});

/**
 * The yoga page (/yoga) for Surya Narayan Yoga Studio, in the trekking site's
 * layout. Its buttons open WhatsApp at `contact.whatsapp`.
 */
export const yogaPageSchema = z.object({
  brand: group({ name: text(80), short: text(40), tagline: text(120) }),
  nav: group({
    philosophy: text(30),
    story: text(30),
    programs: text(30),
    pricing: text(30),
    contact: text(30),
    cta: text(30),
  }),
  hero: group({
    imageId: mediaRef,
    heading: text(80),
    /** The serif line under the heading; with several, it morphs from one to the next. */
    phrases: list(z.string().trim().min(1).max(60), 6),
    subheading: text(200),
    primaryButton: text(40),
    secondaryButton: text(40),
  }),
  welcome: section({ pill: text(40), text: text(800), more: text(600) }),
  /** The trekking home page's bento, for the ways to practise. */
  practice: section({
    /** A switch flips the dark card between two offers. */
    firstLabel: text(30),
    firstText: text(300),
    firstEmphasis: text(120),
    firstButton: text(40),
    secondLabel: text(30),
    secondText: text(300),
    secondEmphasis: text(120),
    secondButton: text(40),
    imageId: mediaRef,
    detailsHeading: text(40),
    details: list(z.object({ label: text(40), value: text(120) }), 6),
    offerValue: text(20),
    offerHeading: text(80),
    offerText: text(300),
  }),
  /** Rolling counters; the value is free text, so "7:00 AM" works. */
  stats: section({ items: list(z.object({ value: text(20), label: text(80) }), 6) }),
  philosophy: section({
    pill: text(40),
    heading: text(120),
    accent: text(120),
    body: longText(2000),
    pillarsLead: text(200),
    pillars: list(yogaPoint, 3),
  }),
  story: section({
    pill: text(60),
    heading: text(120),
    accent: text(120),
    lede: longText(800),
    chapters: list(yogaChapter, 3),
    beliefLabel: text(40),
    belief: text(300),
  }),
  programs: section({
    pill: text(40),
    heading: text(120),
    accent: text(120),
    lede: text(400),
    items: list(z.object({ imageId: mediaRef, title: text(60), text: text(500) }), 6),
  }),
  pricing: section({
    pill: text(40),
    heading: text(120),
    accent: text(120),
    lede: text(400),
    plans: list(yogaPlan, 4),
  }),
  approach: section({
    pill: text(40),
    heading: text(120),
    accent: text(120),
    imageId: mediaRef,
    body: longText(1000),
    pointsLead: text(120),
    points: list(yogaPoint, 6),
    closing: text(400),
  }),
  why: section({ pill: text(40), heading: text(120), accent: text(120), items: list(text(160), 12) }),
  begin: section({
    imageId: mediaRef,
    heading: text(120),
    accent: text(120),
    body: longText(1000),
    primaryButton: text(40),
    secondaryButton: text(40),
  }),
  contact: group({
    heading: text(120),
    accent: text(120),
    address: text(200),
    /** International format, e.g. "+91 93822 84713". The WhatsApp links are built from its digits. */
    whatsapp: text(30),
    /** Without the @. */
    instagram: text(60),
    registrationHeading: text(60),
    registration: list(text(200), 6),
    paymentHeading: text(60),
    payment: list(text(200), 6),
    finalMessage: text(300),
  }),
});

export const pageSchemas = {
  intro: introPageSchema,
  yoga: yogaPageSchema,
  home: homePageSchema,
  about: aboutPageSchema,
  guides: guidesPageSchema,
  contact: contactPageSchema,
  booking: bookingPageSchema,
  privacy: privacyPageSchema,
  destinations: destinationsPageSchema,
  treks: treksPageSchema,
  journal: journalPageSchema,
} as const;

export type PageKey = keyof typeof pageSchemas;
export type PageData<K extends PageKey> = z.infer<(typeof pageSchemas)[K]>;
export const pageKeys = Object.keys(pageSchemas) as PageKey[];
