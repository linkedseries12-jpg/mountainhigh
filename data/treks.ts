// Operational trek details (difficulty, duration, altitude, price, itinerary)
// are left as `null` or empty arrays by design. Mountain High will verify and
// publish the real numbers; until then the UI shows a "Details coming soon"
// treatment rather than invented data.

export type Difficulty = "easy" | "moderate" | "challenging" | "strenuous" | null;

export type Trek = {
  slug: string;
  name: string;
  destinationSlug: string;
  location: string;
  image: string;
  summary: string;
  overview: string;
  difficulty: Difficulty;
  durationDays: number | null;
  maxAltitudeM: number | null;
  bestSeasons: string[];
  route: string | null;
  itinerary: { day: number; title: string; detail: string }[];
  accommodation: string | null;
  meals: string | null;
  inclusions: string[];
  exclusions: string[];
  preparation: string | null;
  safety: string | null;
  faqs: { q: string; a: string }[];
  featured?: boolean;
};

const placeholder = null;

export const treks: Trek[] = [
  {
    slug: "goechala",
    name: "Goechala",
    destinationSlug: "sikkim",
    location: "West Sikkim, India",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=80",
    summary:
      "The classic Sikkim traverse through rhododendron forests and alpine meadows to a close-up view of Kanchenjunga.",
    overview:
      "A high-altitude trek that starts in Yuksom and climbs steadily through thick forest, yak pastures and glacial moraine to one of the most dramatic sunrise views in the Himalayas.",
    difficulty: placeholder,
    durationDays: placeholder,
    maxAltitudeM: placeholder,
    bestSeasons: [],
    route: placeholder,
    itinerary: [],
    accommodation: placeholder,
    meals: placeholder,
    inclusions: [],
    exclusions: [],
    preparation: placeholder,
    safety: placeholder,
    faqs: [],
    featured: true,
  },
  {
    slug: "sandakphu",
    name: "Sandakphu",
    destinationSlug: "darjeeling",
    location: "Singalila ridge, West Bengal",
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=2000&q=80",
    summary:
      "Walk the Singalila ridge to the highest point in West Bengal — four of the five tallest peaks on the planet in one sweep.",
    overview:
      "Mountain High's signature introduction to the Eastern Himalayas. Rhododendron forests, border-line villages and a sunrise panorama from Everest to Kanchenjunga.",
    difficulty: placeholder,
    durationDays: placeholder,
    maxAltitudeM: placeholder,
    bestSeasons: [],
    route: placeholder,
    itinerary: [],
    accommodation: placeholder,
    meals: placeholder,
    inclusions: [],
    exclusions: [],
    preparation: placeholder,
    safety: placeholder,
    faqs: [],
    featured: true,
  },
  {
    slug: "phalut",
    name: "Phalut",
    destinationSlug: "darjeeling",
    location: "Singalila National Park",
    image:
      "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?auto=format&fit=crop&w=2000&q=80",
    summary:
      "The quieter continuation of the Singalila ridge — long open walks, few crowds and vast views.",
    overview:
      "Beyond Sandakphu the trail thins out and the walking gets wonderful. Phalut is the point where the Singalila meets Sikkim and Nepal.",
    difficulty: placeholder,
    durationDays: placeholder,
    maxAltitudeM: placeholder,
    bestSeasons: [],
    route: placeholder,
    itinerary: [],
    accommodation: placeholder,
    meals: placeholder,
    inclusions: [],
    exclusions: [],
    preparation: placeholder,
    safety: placeholder,
    faqs: [],
    featured: true,
  },
  {
    slug: "singalila",
    name: "Singalila Traverse",
    destinationSlug: "darjeeling",
    location: "Darjeeling–Sikkim border",
    image:
      "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=2000&q=80",
    summary:
      "An end-to-end ridge walk between India, Nepal and Sikkim — one of the truly great Himalayan traverses.",
    overview:
      "Linking Tumling, Tonglu, Sandakphu, Sabargram, Phalut and down into the forests around Gorkhey. Big mountain days, big nights at small village homestays.",
    difficulty: placeholder,
    durationDays: placeholder,
    maxAltitudeM: placeholder,
    bestSeasons: [],
    route: placeholder,
    itinerary: [],
    accommodation: placeholder,
    meals: placeholder,
    inclusions: [],
    exclusions: [],
    preparation: placeholder,
    safety: placeholder,
    faqs: [],
    featured: true,
  },
  {
    slug: "gorkhey",
    name: "Gorkhey & Samanden",
    destinationSlug: "neora-valley",
    location: "Neora Valley, West Bengal",
    image:
      "https://images.unsplash.com/photo-1502786129293-79981df4e689?auto=format&fit=crop&w=2000&q=80",
    summary:
      "Two of the quietest mountain villages in the Eastern Himalayas — a short walk that reaches somewhere far away.",
    overview:
      "Short distances, deep forest, a river and a cluster of homestays that have barely changed. A gentle introduction to the slower side of Himalayan travel.",
    difficulty: placeholder,
    durationDays: placeholder,
    maxAltitudeM: placeholder,
    bestSeasons: [],
    route: placeholder,
    itinerary: [],
    accommodation: placeholder,
    meals: placeholder,
    inclusions: [],
    exclusions: [],
    preparation: placeholder,
    safety: placeholder,
    faqs: [],
    featured: true,
  },
  {
    slug: "neora-valley",
    name: "Neora Valley Forest Walk",
    destinationSlug: "neora-valley",
    location: "Kalimpong district, West Bengal",
    image:
      "https://images.unsplash.com/photo-1465056836041-7f43ac27dcb5?auto=format&fit=crop&w=2000&q=80",
    summary:
      "Walk through one of India's finest primary forests — serious biodiversity, serious quiet.",
    overview:
      "A guided forest walk for birders, naturalists and anyone who wants to feel what the Eastern Himalayas were like before the roads arrived.",
    difficulty: placeholder,
    durationDays: placeholder,
    maxAltitudeM: placeholder,
    bestSeasons: [],
    route: placeholder,
    itinerary: [],
    accommodation: placeholder,
    meals: placeholder,
    inclusions: [],
    exclusions: [],
    preparation: placeholder,
    safety: placeholder,
    faqs: [],
    featured: true,
  },
];

export function getTrek(slug: string): Trek | undefined {
  return treks.find((t) => t.slug === slug);
}

export function getFeaturedTreks(): Trek[] {
  return treks.filter((t) => t.featured);
}

export function getTreksByDestination(slug: string): Trek[] {
  return treks.filter((t) => t.destinationSlug === slug);
}
