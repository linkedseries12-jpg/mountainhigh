// Guide profiles are intentionally left as placeholders. Real names,
// biographies, photographs and credentials will be filled in by Mountain
// High; until then the UI presents the structure without inventing people.

export type Guide = {
  slug: string;
  name: string | null;
  role: string;
  image: string;
  bio: string | null;
  experienceYears: number | null;
  languages: string[];
  specializations: string[];
  certifications: string[];
};

export const guides: Guide[] = [
  {
    slug: "guide-placeholder-1",
    name: null,
    role: "Lead Trekking Guide",
    image:
      "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1200&q=80",
    bio: null,
    experienceYears: null,
    languages: [],
    specializations: [
      "High-altitude trekking",
      "Himalayan weather and route finding",
    ],
    certifications: [],
  },
  {
    slug: "guide-placeholder-2",
    name: null,
    role: "Naturalist & Birdwatching Guide",
    image:
      "https://images.unsplash.com/photo-1526585521617-2b2155b1b5be?auto=format&fit=crop&w=1200&q=80",
    bio: null,
    experienceYears: null,
    languages: [],
    specializations: [
      "Eastern Himalayan birds",
      "Neora Valley biodiversity",
      "Wildlife tracking",
    ],
    certifications: [],
  },
  {
    slug: "guide-placeholder-3",
    name: null,
    role: "Cultural & Village Trek Guide",
    image:
      "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=1200&q=80",
    bio: null,
    experienceYears: null,
    languages: [],
    specializations: [
      "Lepcha & Bhutia culture",
      "Homestay-based trekking",
      "Traditional Himalayan food",
    ],
    certifications: [],
  },
];
