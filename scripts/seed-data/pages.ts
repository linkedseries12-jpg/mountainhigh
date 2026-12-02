import type { z } from "zod";
import { paragraphsToRichText } from "../../lib/rich-text/text";
import type { siteSettingsSchema } from "../../lib/content/schemas/site-settings";
import type { pageSchemas, PageKey } from "../../lib/content/schemas/pages";

// The site's copy as it was before the CMS, word for word, taken from
// app/(site)/*/page.tsx, components/journeys/{home,site-nav,site-foot,coverflow}.tsx
// and components/site/not-found-content.tsx. Removed on purpose (plan
// decisions D4 and D11, and the spec's "never show placeholder text"):
// support@mountainhigh.in, the "pending verification" notes, the guides lede
// about placeholder cards, and the treks lede's notice sentence.

/** Looks up the media id the seed created for an image source (null when skipped). */
export type ImageLookup = (source: string) => string | null;

const U = (id: string) => `https://images.unsplash.com/photo-${id}`;
const HERO_WEBP = "https://kedhar-components.pages.dev/himal-journeys-template/hero.webp";

export function siteSettingsSeed(img: ImageLookup): z.input<typeof siteSettingsSchema> {
  return {
    brand: { name: "Mountain High", legalName: "Mountain High Trekking" },
    contact: {
      email: "",
      phone: "",
      whatsapp: "",
      address: "Siliguri, West Bengal, India",
      officeHours: "",
      mapEmbedUrl: "",
    },
    social: { instagram: "", facebook: "", youtube: "" },
    nav: {
      about: "About",
      destinations: "Destinations",
      treks: "Treks",
      guides: "Our Guides",
      journal: "Journal",
      contact: "Contact",
      cta: "Book Your Adventure",
    },
    footer: {
      ctaHeading: "Your next story begins",
      ctaAccent: "in the mountains.",
      ctaText:
        "Tell us where you want to go. We’ll help you plan a journey worth remembering — matched to your pace, your interests and the season.",
      ctaButton: "Plan Your Adventure",
      replyNote: "We reply personally, usually within two working days.",
      tagline: "Explore the Untamed Trails of the Himalayas.",
      blurb:
        "Himalayan treks and backpacking journeys guided by locals who have walked these trails their whole lives. Based in Siliguri, West Bengal — exploring Sikkim, Darjeeling, Nepal, Bhutan, Neora Valley and the lesser-known passes in between.",
    },
    notFound: {
      eyebrow: "Off the trail",
      heading: "We can’t find that page.",
      text: "The page you were looking for may have moved, or never existed. The way home is below.",
      homeButton: "Back to home",
      destinationsButton: "Browse destinations",
    },
    seo: {
      defaultTitle: "Mountain High Trekking — Explore the Untamed Trails of the Himalayas",
      description:
        "Himalayan trekking and backpacking with experienced local guides. Darjeeling, Sikkim, Nepal, Bhutan, Neora Valley, Kalimpong, Dooars — authentic journeys on lesser-known trails.",
      keywords: [
        "Himalayan trekking",
        "Sikkim trekking",
        "Darjeeling treks",
        "Sandakphu trek",
        "Goechala trek",
        "Neora Valley",
        "Eastern Himalayas",
        "Nepal trekking",
        "Bhutan trekking",
        "local Himalayan guides",
      ],
      ogTitle: "Mountain High Trekking — Explore the Untamed Trails of the Himalayas",
      ogDescription:
        "Authentic Himalayan treks with local guides. Lesser-known trails across Sikkim, Darjeeling, Nepal and Bhutan.",
      twitterTitle: "Mountain High Trekking",
      twitterDescription: "Himalayan treks with local guides. Lesser-known trails across the Eastern Himalayas.",
      ogImageId: img(HERO_WEBP),
    },
  };
}

type PageSeed<K extends PageKey> = {
  data: z.input<(typeof pageSchemas)[K]>;
  seoTitle: string | null;
  seoDescription: string | null;
};

export type PagesSeed = { [K in PageKey]: PageSeed<K> };

const privacySections: { heading: string; body: string[] }[] = [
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

const unsplashPhoto = (id: string) => `https://images.unsplash.com/photo-${id}`;

export function pagesSeed(img: ImageLookup, featuredTrekIds: string[], stats: { value: string; label: string }[]): PagesSeed {
  return {
    intro: {
      seoTitle: null,
      seoDescription: null,
      data: {
        hero: {
          lead: "Two ways to find your high",
          rest: "in the Eastern Himalayas: walk the ridges and forest trails, or slow down with yoga in the hills.",
          note: "Scroll to wander",
          landscapeImageId: img(unsplashPhoto("1558106340-87553f4cff67")),
          portraitImageId: img(unsplashPhoto("1500534314209-a25ddb2bd429")),
        },
        about: {
          kicker: "Trek or yoga,\nyou choose",
          lead: "Mountain High is a small team from these hills.",
          rest: "We guide treks on the trails we grew up walking, and yoga for the days you would rather be still, with the peaks never far away.",
        },
        prints: [
          { imageId: img(unsplashPhoto("1506905925346-21bda4d32df4")), label: "Ridge mornings" },
          { imageId: img(unsplashPhoto("1558106340-d240f13abcef")), label: "Yoga with\na view" },
          { imageId: img(unsplashPhoto("1641745143988-6148c50ff668")), label: "Time to\nbreathe" },
        ],
        promise: {
          muted: "Most trips hurry you from one viewpoint to the next.",
          bold: "We keep groups small and the pace unhurried, on the trail and on the mat.",
          note: "guided by\nlocals",
        },
        closing: {
          title: "Where would you like to begin?",
          note: "Hold Yoga or Trek below",
          skyImageId: img(HERO_WEBP),
        },
        buttons: { yoga: "Yoga", trek: "Trek", holding: "Keep holding", done: "Welcome" },
      },
    },
    home: {
      seoTitle: null,
      seoDescription: null,
      data: {
        hero: {
          imageId: img(HERO_WEBP),
          headingStart: "Walk these",
          rotatingWords: ["ridges", "forest trails", "tea-garden paths", "high passes"],
          headingEnd: "with the people who live here.",
          text: "Darjeeling, Sikkim, Nepal, Bhutan, Neora Valley, Kalimpong, the Dooars — guided by people who grew up on these trails, not freelancers flown in for the season.",
          ctaLabel: "Plan Your Trek",
          ctaHoverLabel: "Book Your Adventure",
        },
        featured: {
          visible: true,
          pill: "Featured treks",
          heading: "A short list of",
          accent: "trails we know well.",
          trekIds: featuredTrekIds,
          allTreksLabel: "View all treks",
        },
        about: {
          visible: true,
          pill: "Who we are",
          text: "Mountain High is run from the Eastern Himalayas, by people from the Eastern Himalayas. Our routes favour quiet over famous, slow over fast, and the knowledge of the people who live along the trail over anything else.",
          linkLabel: "Our story",
        },
        travel: {
          visible: true,
          guidedLabel: "guided trek",
          guidedText: "Classic Himalayan treks, guided end to end and paced to the season and your group —",
          guidedEmphasis: "quiet over famous, slow over fast.",
          guidedButton: "Plan a Trek",
          backpackingLabel: "backpacking",
          backpackingText:
            "Lighter village-to-village backpacking, with homestays, monastery visits and meals cooked by your hosts —",
          backpackingEmphasis: "on their terms.",
          backpackingButton: "Go Backpacking",
          imageId: img(U("1483728642387-6c3bdd6c93e5")),
          whoHeading: "Who walks with you",
          whoRows: [
            { label: "Guides & hosts", value: "From Darjeeling, Sikkim & the Dooars" },
            { label: "Group size", value: "Small groups" },
            { label: "Based in", value: "Siliguri, West Bengal" },
            { label: "We reply", value: "Within two working days" },
          ],
          waysHeading: "Ways to be here",
          waysText: "Pick one, or stitch a few together — most of our trips do.",
          ways: [
            { label: "On the trail", items: ["Guided trekking", "Backpacking", "Trail discoveries"] },
            { label: "In the forest", items: ["Birdwatching", "Photography"] },
            { label: "In the village", items: ["Cultural exploration", "Local food"] },
          ],
        },
        stats: { visible: true, items: stats },
        destinations: {
          visible: true,
          pill: "Destinations",
          heading: "Where",
          accent: "we go.",
          lede: "Seven corners of the Eastern Himalayas, each with its own trails, villages and quiet corners we come back to.",
        },
        philosophy: {
          visible: true,
          pill: "Our philosophy",
          heading: "Travel deeper.",
          accent: "Leave lighter.",
          lede: "Four quiet principles guide every trek we run — because the Himalayas are not a backdrop, they are a living place with people, animals and histories of their own.",
          pillars: [
            {
              icon: "leaf",
              title: "Responsible tourism",
              text: "Small groups, no single-use plastic on trail, and itineraries designed to leave trails and villages better than we found them.",
            },
            {
              icon: "users",
              title: "Local employment",
              text: "Guides, porters, drivers and homestay hosts are all from the regions we trek through. Their knowledge is the trip.",
            },
            {
              icon: "mountain",
              title: "Respect for nature",
              text: "We stay out of nesting sites, keep distance from wildlife, and treat every forest the way we'd like ours to be treated.",
            },
            {
              icon: "compass",
              title: "Cultural preservation",
              text: "Community-based experiences — monastery visits, village meals, traditional cooking — on the hosts' terms, never performance-led.",
            },
          ],
        },
        journal: {
          visible: true,
          pill: "The journal",
          heading: "Field notes",
          accent: "from the trail.",
          linkLabel: "Read the journal",
        },
      },
    },

    about: {
      seoTitle: "About",
      seoDescription:
        "Mountain High Trekking — a small Himalayan trekking company based in Siliguri, running small-group journeys with local guides across Sikkim, Darjeeling, Nepal and Bhutan.",
      data: {
        hero: {
          imageId: img(U("1476900543704-4312b78632f8")),
          eyebrow: "About Mountain High",
          title: "A small company for the people who like",
          accent: "the quieter trails.",
          lede: "Based in Siliguri at the foot of the Eastern Himalayas — guiding small groups through Sikkim, Darjeeling, Nepal, Bhutan and the lesser-walked valleys of West Bengal.",
        },
        story: {
          visible: true,
          eyebrow: "Our story",
          heading: "Walking these mountains, a long time.",
          body: [
            "Mountain High Trekking started with a simple idea — that the best Himalayan trips are the ones led by the people who actually live in the mountains. We guide small groups through the Eastern Himalayas on routes we’ve walked for years, staying with families we’ve known for longer.",
            "We’re not an aggregator and we’re not a mass-market operator. We’re a small team that spends more time in the mountains than at a desk, and we build every itinerary around the trails, the seasons and the people.",
          ].join("\n\n"),
        },
        philosophy: {
          visible: true,
          imageId: img(U("1500534314209-a25ddb2bd429")),
          eyebrow: "Our philosophy",
          title: "Travel deeper. Leave lighter.",
          lede: "We think the mountains are a place to arrive at slowly, and leave gently. Everything we do follows from that.",
        },
        why: {
          visible: true,
          eyebrow: "Why Mountain High",
          title: "A few things we care about.",
          items: [
            { title: "Local guides", text: "Every trip is led by someone from the region — not flown in for the week." },
            { title: "Lesser-known trails", text: "We spend as much time on quiet routes as on the famous ones. Often more." },
            { title: "Small groups", text: "Keeps the trail quiet, the service real and the impact small." },
          ],
        },
        connection: {
          visible: true,
          eyebrow: "Our connection with the Himalayas",
          heading: "The mountains are not a product.",
          body: [
            "The Eastern Himalayas raised our team. Several of our guides were born in the villages the trails pass through. Everything we offer — routes, meals, homestays — exists because the people there made it possible.",
            "Our job is to introduce those places carefully, pay fairly, and make sure the people who do the work receive the benefit.",
          ].join("\n\n"),
        },
        mission: {
          visible: true,
          eyebrow: "Our mission",
          heading: "To introduce the Himalayas the way they deserve to be introduced.",
          text: "Quietly, carefully, and in good company.",
          button: "Plan Your Adventure",
        },
      },
    },

    guides: {
      seoTitle: "Know Your Guides",
      seoDescription:
        "The guides at Mountain High Trekking — local expertise in the Eastern Himalayas, with specialisations in high-altitude trekking, birdwatching and village culture.",
      data: {
        hero: {
          imageId: img(U("1502786129293-79981df4e689")),
          eyebrow: "Know your guides",
          title: "The people who",
          accent: "make the trip.",
          lede: "Our guides are local — born and raised in the regions we trek through. They know the trails, the weather, the birds and the right homestays better than any guidebook.",
        },
        team: { visible: true, eyebrow: "Meet the team", title: "Guide profiles.", lede: "" },
        join: {
          visible: true,
          eyebrow: "Working with us",
          heading: "Guides, porters and hosts are paid well and treated as team.",
          text: "Fair wages, insurance where applicable, warm gear, shared meals and credit for the work they do. If you’re a local guide interested in joining us, we’d like to hear from you.",
          button: "Get in touch",
        },
      },
    },

    contact: {
      seoTitle: "Contact",
      seoDescription: "Get in touch with Mountain High Trekking — we respond to every trek enquiry personally.",
      data: {
        hero: {
          imageId: img(U("1465056836041-7f43ac27dcb5")),
          eyebrow: "Contact",
          title: "Let’s talk about",
          accent: "the trail.",
          lede: "Whether you have a specific trek in mind or just a season and a rough number of days, we’ll help you figure out the right trip.",
        },
        reach: {
          eyebrow: "Reach us",
          title: "Direct, personal and quick.",
          lede: "For trek-specific enquiries, use the booking form. For everything else, this is the easiest way to say hello.",
          button: "Start an enquiry",
        },
      },
    },

    booking: {
      seoTitle: "Book Your Adventure",
      seoDescription:
        "Plan a Himalayan trek with Mountain High. Tell us your dates, destinations and experience level — we reply personally within two working days.",
      data: {
        hero: {
          imageId: img(U("1519904981063-b0cf448d479e")),
          eyebrow: "Book your adventure",
          title: "Let’s plan something",
          accent: "quietly brilliant.",
          lede: "Share a few details and we’ll come back with a tailored trek proposal — routes, dates and a straight price.",
        },
        steps: {
          visible: true,
          eyebrow: "How it works",
          title: "Simple, personal and honest.",
          lede: "Every enquiry is answered by a member of the team — not a template.",
          items: [
            { title: "Tell us the basics", text: "Dates, destinations, group size, experience." },
            { title: "We reply with options", text: "Usually within two working days, with routes that fit." },
            { title: "We finalise together", text: "We lock in dates, logistics and fair pricing." },
          ],
        },
      },
    },

    privacy: {
      seoTitle: "Privacy Policy",
      seoDescription:
        "Mountain High Trekking's privacy policy — the information we collect, how we use it and your rights.",
      data: {
        hero: { imageId: null, eyebrow: "Legal", title: "Privacy", accent: "Policy.", lede: "Last updated: 2026-11-25" },
        sections: privacySections.map((s) => ({ heading: s.heading, body: paragraphsToRichText(s.body) })),
      },
    },

    destinations: {
      seoTitle: "Destinations",
      seoDescription:
        "Seven corners of the Eastern Himalayas — Darjeeling, Kalimpong, Sikkim, Dooars, Neora Valley, Nepal and Bhutan. Each with its own trails, culture and quiet corners.",
      data: {
        hero: {
          // The Darjeeling panorama is broken upstream (D5), so the hero starts plain.
          imageId: img(U("1544464605-cb0c6ec0eecd")),
          eyebrow: "Destinations",
          title: "Where the",
          accent: "trails begin.",
          lede: "Seven regions we know well, from tea-garden hills to high glacial passes.",
        },
        gridHeading: "All destinations.",
        detail: {
          introEyebrow: "Introduction",
          introHeading: "A first word about {name}.",
          landscapeTitle: "Landscape & nature",
          trekkingTitle: "Trekking opportunities",
          cultureTitle: "Culture & local experiences",
          wildlifeTitle: "Wildlife & birds",
          treksEyebrow: "{name} treks",
          treksHeading: "Related treks.",
          ctaEyebrow: "Plan this one",
          ctaHeading: "Interested in {name}?",
          ctaText:
            "Tell us when you're thinking of travelling and what kind of walking you have in mind — we'll suggest a route that suits.",
          ctaButton: "Start an enquiry",
        },
      },
    },

    treks: {
      seoTitle: "Trekking Experiences",
      seoDescription:
        "Our catalogue of Eastern Himalayan treks. Filter by destination, difficulty, duration and experience type.",
      data: {
        hero: {
          imageId: img(U("1506905925346-21bda4d32df4")),
          eyebrow: "Trekking experiences",
          title: "The trails",
          accent: "we walk.",
          lede: "Everything from quiet two-day village walks to committing high-altitude traverses.",
        },
        detail: {
          overviewEyebrow: "Overview",
          overviewHeading: "About this trek.",
          planEyebrow: "Plan this trek",
          planHeading: "Walk {name} with us.",
          planText:
            "Pick a season, tell us about your group and we’ll send a verified operational brief and current pricing.",
          planButton: "Start an enquiry",
          destinationButton: "About {name}",
        },
      },
    },

    journal: {
      seoTitle: "The Journal",
      seoDescription: "Field notes, trail guides and travel stories from the Eastern Himalayas.",
      data: {
        hero: {
          imageId: img(U("1518709268805-4e9042af9f23")),
          eyebrow: "The journal",
          title: "Field notes",
          accent: "from the trail.",
          lede: "Trail reports, destination writing, wildlife notes and the occasional opinion piece about how we think Himalayan travel should be done.",
        },
        detail: {
          shareLabel: "Share this story",
          relatedEyebrow: "Related reading",
          relatedHeading: "You might also like.",
        },
      },
    },
  };
}
