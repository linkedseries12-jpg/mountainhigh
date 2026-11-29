export type JournalCategory =
  | "Trekking Guides"
  | "Himalayan Destinations"
  | "Travel Stories"
  | "Local Culture"
  | "Wildlife and Birdwatching"
  | "Responsible Tourism"
  | "Trail Discoveries";

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  category: JournalCategory;
  image: string;
  dateISO: string;
  readingMinutes: number;
  body: string[];
};

export const posts: Post[] = [
  {
    slug: "sandakphu-sunrise-guide",
    title: "The Sandakphu Sunrise, and What Nobody Tells You About It",
    excerpt:
      "Four of the five tallest peaks on the planet in a single horizon — and a few things you only learn after walking there a dozen times.",
    category: "Trekking Guides",
    image:
      "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?auto=format&fit=crop&w=2000&q=80",
    dateISO: "2026-03-14",
    readingMinutes: 7,
    body: [
      "The Sandakphu sunrise is one of those Himalayan cliches that earns its reputation on the first morning you see it. From the highest point in West Bengal, four of the five tallest mountains in the world line up on one horizon — Everest, Kanchenjunga, Lhotse and Makalu. It is quite a view to walk to.",
      "What people don't tell you is how much the trek is about the ridge itself — the villages, the rhododendron tunnels in April, the border-line huts where India meets Nepal — rather than the single morning at the top. If you walk this trek chasing a photo, you will probably get the photo. If you walk it paying attention, you will get something better.",
      "Start slow, carry water, and keep your camera in your pack for the first hour of light. Watch, then photograph. The mountains have been doing this for a while.",
    ],
  },
  {
    slug: "neora-valley-red-pandas",
    title: "A Weekend in Neora Valley, Looking For Red Pandas",
    excerpt:
      "One of India's last primary forests, a very patient guide and a couple of lucky sightings.",
    category: "Wildlife and Birdwatching",
    image:
      "https://images.unsplash.com/photo-1465056836041-7f43ac27dcb5?auto=format&fit=crop&w=2000&q=80",
    dateISO: "2026-02-02",
    readingMinutes: 6,
    body: [
      "Neora Valley is one of the quietest places you can reach from Siliguri in half a day. Dense forest, almost no roads, and a canopy that moves with things you cannot quite see.",
      "You go there for the forest first, and the red pandas second. If you are patient, slow and respectful of the guide's pace, you have a reasonable chance of a sighting. If you try to rush the forest, it closes.",
      "This is the kind of place that makes a case for leaving no trace — no plastic, no shouting, no drones, no short-cuts off-trail. Walk softly.",
    ],
  },
  {
    slug: "gorkhey-homestay-evening",
    title: "An Evening at a Gorkhey Homestay",
    excerpt:
      "Wood stoves, buckwheat chapatis and a river loud enough to sleep by.",
    category: "Travel Stories",
    image:
      "https://images.unsplash.com/photo-1502786129293-79981df4e689?auto=format&fit=crop&w=2000&q=80",
    dateISO: "2026-01-18",
    readingMinutes: 5,
    body: [
      "Gorkhey is barely a village — a cluster of stone houses by a river, high in the Neora watershed. There is no hotel. There is no menu. There is a stove, a family, and whatever came out of the fields this week.",
      "This is the kind of trekking we care about most. Not a hundred strangers in a dining hall, but five people sitting on the floor with the people who live there.",
    ],
  },
  {
    slug: "responsible-tourism-himalayas",
    title: "Travel Deeper, Leave Lighter — What We Mean By It",
    excerpt:
      "A quiet list of the things we try to do, and the things we try not to do, on every trek we run.",
    category: "Responsible Tourism",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=2000&q=80",
    dateISO: "2025-12-05",
    readingMinutes: 4,
    body: [
      "Responsible tourism is a phrase that gets used often and meant rarely. For us, it is not a certification — it is a set of small, repeated decisions.",
      "Walk small groups. Stay with families who live on the route. Carry out every piece of plastic. Pay fair wages. Let the forest be the forest.",
      "The mountains do not need our help. The people who live in them sometimes do. That is where we try to show up.",
    ],
  },
];

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getRelatedPosts(slug: string, limit = 3): Post[] {
  const post = getPost(slug);
  if (!post) return [];
  return posts
    .filter((p) => p.slug !== slug && p.category === post.category)
    .slice(0, limit);
}
