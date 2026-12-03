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
    // Surya Narayan Yoga Studio's copy, word for word as the owner supplied it.
    yoga: {
      seoTitle: "Surya Narayan Yoga Studio · Yoga in Salbari, Siliguri",
      seoDescription:
        "Hatha, Ashtanga, Vinyasa and meditation at Surya Narayan Yoga Studio in Salbari, Siliguri. Personal sessions, morning group classes and therapeutic yoga. Book on WhatsApp.",
      data: {
        brand: { name: "Surya Narayan Yoga Studio", short: "Surya Narayan", tagline: "Find Your Light. Find Your Balance." },
        nav: {
          philosophy: "Philosophy",
          story: "Our Story",
          programs: "Programs",
          pricing: "Pricing",
          contact: "Contact",
          cta: "WhatsApp Us",
        },
        hero: {
          imageId: img(unsplashPhoto("1758274535230-3641d0632878")),
          heading: "Find Your Balance.",
          // From the supplied hero, the closing message and the tagline.
          phrases: ["Discover Your Inner Strength.", "Calm Your Mind.", "Find Your Light."],
          subheading: "A journey towards a healthier body, a calmer mind, and a more awakened soul.",
          primaryButton: "Book Your Session",
          secondaryButton: "Explore Our Classes",
        },
        welcome: {
          pill: "Welcome",
          text: "Welcome to Surya Narayan Yoga Studio, a space dedicated to the timeless wisdom of yoga, mindful living, and holistic well-being. Located in Salbari, Siliguri, we offer thoughtfully guided yoga sessions designed to help you build strength, improve flexibility, cultivate mental clarity, and reconnect with yourself.",
          more: "Whether you are stepping onto a yoga mat for the first time or deepening an established practice, we welcome you to experience yoga at your own pace.",
        },
        // The pricing and timings below repeat the supplied plans and registration details.
        practice: {
          firstLabel: "Group",
          firstText: "Learn, practice, and grow alongside a supportive community of fellow yoga practitioners.",
          firstEmphasis: "₹2,500 per month",
          firstButton: "Join a Group Class",
          secondLabel: "Personal",
          secondText: "Experience private, one-on-one yoga instruction with personalized attention.",
          secondEmphasis: "₹600 per session",
          secondButton: "Book a Personal Session",
          imageId: img(unsplashPhoto("1608405059861-b21a68ae76a2")),
          detailsHeading: "Class details",
          details: [
            { label: "Batch timing", value: "7:00 AM – 8:00 AM" },
            { label: "Location", value: "Salbari, Siliguri" },
            { label: "Admission", value: "₹1,000, valid for one year" },
            { label: "Payment", value: "Google Pay (preferred)" },
          ],
          offerValue: "₹2,000",
          offerHeading: "Special Advance Payment Offer",
          offerText: "Per month for group classes, when the nine-month package is paid in advance.",
        },
        stats: {
          items: [
            { value: "4", label: "Yoga programs, from Hatha to meditation" },
            { value: "3", label: "Pillars behind the name Surya Narayan" },
            { value: "7:00 AM", label: "Morning group batch, until 8:00 AM" },
            { value: "1980", label: "Sankar Nepali High School established" },
          ],
        },
        philosophy: {
          pill: "Our Yoga Philosophy",
          heading: "Yoga Is More Than a Practice.",
          accent: "It Is a Way of Life.",
          body: [
            "At Surya Narayan Yoga Studio, we believe that true wellness comes from nurturing the body, mind, and spirit together.",
            "Our approach brings together traditional yogic wisdom and mindful contemporary practices. Through asanas, breathwork, meditation, and mindful awareness, we encourage individuals to develop a deeper understanding of themselves.",
            "We believe yoga should be accessible to everyone, regardless of age, experience, or physical ability.",
          ].join("\n\n"),
          pillarsLead: "Our teaching philosophy is rooted in three essential pillars:",
          pillars: [
            {
              icon: "body",
              title: "Physical Well-being",
              text: "Develop strength, flexibility, balance, mobility, and a healthier relationship with your body.",
            },
            {
              icon: "mind",
              title: "Mental Clarity",
              text: "Cultivate focus, emotional balance, mindfulness, and a calmer approach to everyday life.",
            },
            {
              icon: "spirit",
              title: "Spiritual Awareness",
              text: "Explore inner stillness, self-awareness, gratitude, and a deeper connection with yourself.",
            },
          ],
        },
        story: {
          pill: "The Story Behind Our Name",
          heading: "Inspired by Legacy.",
          accent: "Guided by Light.",
          lede: [
            "The name Surya Narayan carries a deeper meaning and reflects the values on which our yoga studio was founded.",
            "Our inspiration comes from three important pillars.",
          ].join("\n\n"),
          chapters: [
            {
              number: "01",
              label: "The Legacy of Education",
              title: "Mr. Surya Narayan Das Lama",
              body: [
                "Our founder draws inspiration from his grandfather, Mr. Surya Narayan Das Lama, who established Sankar Nepali High School in the Alipurduar district in 1980.",
                "At a time when educational opportunities were limited for many, he worked towards bringing education to the Nepali community. His dedication, love for books, and determination created a lasting legacy.",
                "His life reminds us that meaningful change begins with knowledge, discipline, and service to others.",
              ].join("\n\n"),
              imageId: null,
              highlight: { value: "1980", label: "Sankar Nepali High School, established in the Alipurduar district" },
            },
            {
              number: "02",
              label: "The Wisdom of Vipassana",
              title: "S. N. Goenka",
              body: [
                "The teachings and philosophy of Shri Satya Narayan Goenka, widely known for popularizing Vipassana meditation, inspire our appreciation for mindfulness and self-awareness.",
                "His emphasis on observing the connection between mind and body reminds us of the importance of awareness, discipline, and inner balance.",
                "We draw inspiration from these principles in our approach to meditation and mindful living.",
              ].join("\n\n"),
              imageId: null,
              highlight: { value: "Vipassana", label: "Observing the connection between mind and body" },
            },
            {
              number: "03",
              label: "The Divine Energy of Surya Narayan",
              title: "Surya, the Sun",
              body: [
                "Surya, the Hindu deity representing the Sun, symbolizes light, warmth, vitality, and life-giving energy.",
                "The Sun is a reminder of the energy that sustains life and the importance of gratitude for the natural world.",
                "Inspired by this symbolism, we embrace the practice of Surya Namaskar and the values of positivity, discipline, and renewal.",
              ].join("\n\n"),
              imageId: img(unsplashPhoto("1702282561384-dd063e9b0be0")),
              highlight: { value: "Surya Namaskar", label: "Positivity, discipline, and renewal" },
            },
          ],
          beliefLabel: "Our belief",
          belief: "Just as the Sun brings light to the world, yoga can help bring awareness and balance into our lives.",
        },
        programs: {
          pill: "Our Yoga Programs",
          heading: "A Practice for Every Body.",
          accent: "A Journey for Every Individual.",
          lede: "We offer different learning experiences to support individuals at different stages of their wellness journey.",
          items: [
            {
              imageId: img(unsplashPhoto("1767611117396-b4941fbfeb30")),
              title: "Hatha Yoga",
              text: "Discover the foundations of traditional yoga through mindful postures, controlled breathing, and steady movement. A wonderful way to develop body awareness, flexibility, strength, and balance.",
            },
            {
              imageId: img(unsplashPhoto("1734873475908-d7f4a20f56d7")),
              title: "Ashtanga Yoga",
              text: "Experience a structured and disciplined approach to yoga through synchronized breathing and a progressive sequence of postures. Designed for practitioners looking to develop consistency, strength, stamina, and focus.",
            },
            {
              imageId: img(unsplashPhoto("1725083505564-4b47c37c6ded")),
              title: "Vinyasa Flow",
              text: "Explore the connection between breath and movement through flowing sequences of yoga postures. A dynamic practice that encourages mobility, coordination, flexibility, and mindful movement.",
            },
            {
              imageId: img(unsplashPhoto("1740152446751-4a91554e95bd")),
              title: "Meditation & Mindfulness",
              text: "Create space for stillness and self-awareness through guided meditation and breathing practices. Develop greater awareness, concentration, and a calmer relationship with everyday experiences.",
            },
          ],
        },
        pricing: {
          pill: "Classes & Membership",
          heading: "Choose Your Path",
          accent: "to Wellness.",
          lede: "Whether you prefer individual attention or the motivation of a group, we have a learning experience suited to your needs.",
          plans: [
            {
              name: "Personal Yoga Sessions",
              price: "₹600",
              unit: "per session",
              text: "Experience private, one-on-one yoga instruction with personalized attention.",
              features: [
                "Individual guidance from a dedicated instructor.",
                "Practice adapted to your personal goals and abilities.",
                "Flexible scheduling based on mutual convenience.",
                "Suitable for beginners and those who prefer individual instruction.",
              ],
              button: "Book a Personal Session",
            },
            {
              name: "General Group Classes",
              price: "₹2,500",
              unit: "per month",
              text: "Learn, practice, and grow alongside a supportive community of fellow yoga practitioners.",
              features: [
                "Beginner-friendly group environment.",
                "Guided yoga practice.",
                "Supportive learning atmosphere.",
                "Consistent practice and personal development.",
              ],
              timingLabel: "Batch Timing",
              timing: "7:00 AM – 8:00 AM",
              offer: {
                label: "Special Advance Payment Offer",
                price: "₹2,000",
                unit: "per month",
                text: "Available when the nine-month package is paid in advance.",
              },
              button: "Join a Group Class",
              featured: true,
            },
            {
              name: "Therapeutic Yoga Sessions",
              price: "₹699",
              unit: "per session",
              text: "A specialized, personalized yoga program for individuals with specific health concerns who require additional attention and carefully adapted practices.",
              featuresLead: "Our therapeutic sessions may include:",
              features: [
                "Individual assessment and practice planning.",
                "Carefully selected yoga postures based on individual needs.",
                "Guided breathing and relaxation techniques.",
                "Ayurvedic-inspired food and lifestyle guidance.",
                "Meditation and mindfulness practices.",
                "Recommendations for relevant medical evaluations or investigations when appropriate.",
              ],
              closing:
                "Each session is approached with care, attention, and an understanding that every individual's needs are different.",
              note: "Therapeutic yoga is a complementary wellness practice and does not replace medical diagnosis, treatment, or professional healthcare.",
              button: "Enquire About Therapeutic Yoga",
            },
          ],
        },
        approach: {
          pill: "Our Teaching Approach",
          heading: "Personal Attention. Mindful Guidance.",
          accent: "Meaningful Progress.",
          imageId: img(unsplashPhoto("1765872978468-b4c7b28e5622")),
          body: "As a certified yoga teacher, I am dedicated to helping individuals explore the physical, mental, and spiritual dimensions of yoga.",
          pointsLead: "My teaching approach focuses on:",
          points: [
            {
              icon: "align",
              title: "Safe Alignment",
              text: "Understanding postures and practicing with appropriate alignment and modifications.",
            },
            {
              icon: "breath",
              title: "Breathwork",
              text: "Using conscious breathing to develop awareness and connect the body with the mind.",
            },
            {
              icon: "presence",
              title: "Mindfulness",
              text: "Encouraging presence, patience, and awareness throughout every practice.",
            },
            {
              icon: "guide",
              title: "Personalized Guidance",
              text: "Offering appropriate adjustments and modifications so practitioners can work within their individual abilities.",
            },
          ],
          closing:
            "Whether you are a complete beginner or an experienced practitioner, our goal is to make your yoga journey comfortable, meaningful, and empowering.",
        },
        why: {
          pill: "Why Choose Us",
          heading: "Why Choose",
          accent: "Surya Narayan Yoga Studio?",
          items: [
            "Certified yoga instruction",
            "Traditional yoga practices with a mindful approach",
            "Beginner-friendly learning environment",
            "Personal and group training options",
            "Specialized therapeutic yoga sessions",
            "Focus on physical, mental, and spiritual well-being",
            "Individual attention and practice modifications",
            "A welcoming space for consistent growth and self-discovery",
          ],
        },
        begin: {
          imageId: img(unsplashPhoto("1665950865910-733277270459")),
          heading: "Your Journey Towards Balance",
          accent: "Begins Here.",
          body: [
            "You do not need to be flexible to begin yoga. You simply need the willingness to start.",
            "Take the first step towards a healthier, stronger, and more mindful version of yourself.",
            "Join Surya Narayan Yoga Studio and discover the transformative value of consistent yoga practice.",
          ].join("\n\n"),
          primaryButton: "Start Your Yoga Journey",
          secondaryButton: "WhatsApp Us Today",
        },
        contact: {
          heading: "Contact &",
          accent: "Registration",
          address: "Salbari, Siliguri, West Bengal.",
          whatsapp: "+91 93822 84713",
          instagram: "suryanaryanyog",
          registrationHeading: "Registration Details",
          registration: [
            "One-time admission fee: ₹1,000.",
            "Admission validity: One year.",
            "No additional admission fee is required for continuing students after the initial year.",
          ],
          paymentHeading: "Preferred Payment Methods",
          payment: [
            "Google Pay (preferred).",
            "Other online payment options accepted.",
            "Online payments are encouraged; cash payments are discouraged.",
          ],
          finalMessage:
            "Let the wisdom of yoga guide your body, calm your mind, and illuminate your journey within.",
        },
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
