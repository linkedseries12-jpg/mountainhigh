export type Destination = {
  slug: string;
  name: string;
  region: string;
  tagline: string;
  intro: string;
  image: string;
  landscape: string;
  trekking: string;
  culture: string;
  wildlife: string;
  relatedTrekSlugs: string[];
};

export const destinations: Destination[] = [
  {
    slug: "darjeeling",
    name: "Darjeeling",
    region: "West Bengal, India",
    tagline: "Tea gardens, Kanchenjunga sunrises and old hill-town charm.",
    intro:
      "The Queen of the Hills opens the door to the Eastern Himalayas. Colonial-era railways, rolling tea estates and a crown of 8,000-metre peaks on the horizon — Darjeeling is where many Himalayan journeys begin.",
    // IMPECCABLE-ASSET-GATE: destinations/darjeeling — this card spans 2x2 in
    // the homepage grid; replace Unsplash stock with a real Mountain High
    // Darjeeling trip photograph before launch. See .impeccable/launch-gates.md §3.
    image:
      "https://images.unsplash.com/photo-1544464605-cb0c6ec0eecd?auto=format&fit=crop&w=2000&q=80",
    landscape:
      "Terraced tea gardens fall away from ridgelines that look straight across at Kanchenjunga. Pine forests, misty valleys and the Teesta river below.",
    trekking:
      "The Singalila ridge — Sandakphu, Phalut, Tonglu, Tumling — gives you one of the most dramatic sunrise views of the Himalayas anywhere on the subcontinent.",
    culture:
      "Nepali, Lepcha, Tibetan and Bhutia communities share these hills. Monasteries, momos, Darjeeling tea and a laid-back hill-town rhythm.",
    wildlife:
      "Red pandas in the surrounding forests, rhododendron blooms in spring and a bird list that keeps serious birders coming back.",
    relatedTrekSlugs: ["sandakphu", "singalila", "phalut"],
  },
  {
    slug: "kalimpong",
    name: "Kalimpong",
    region: "West Bengal, India",
    tagline: "A quieter ridge, with Tibetan monasteries and mountain views.",
    intro:
      "Perched on a ridge above the Teesta, Kalimpong is the quieter cousin to Darjeeling — slower, greener and still full of character. It is the gateway to Neora Valley and the lesser-walked trails of the East.",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=2000&q=80",
    landscape:
      "Flower nurseries, cypress forests and ridge-top viewpoints facing the Kanchenjunga massif.",
    trekking:
      "Day hikes around Deolo and Durpin, and access points into the Neora Valley forest.",
    culture:
      "Bhutia and Lepcha heritage, old monasteries like Durpin Dzong, and a growing scene of small cafés and artisans.",
    wildlife:
      "The surrounding forests host clouded leopards, red pandas and a rich hornbill population.",
    relatedTrekSlugs: ["neora-valley", "gorkhey"],
  },
  {
    slug: "sikkim",
    name: "Sikkim",
    region: "Northeast India",
    tagline: "High passes, hidden valleys and the living shadow of Kanchenjunga.",
    intro:
      "Sikkim is a small state with a very big spirit. Monasteries cling to mountainsides, prayer flags thread between villages, and the trails climb from rhododendron forests into the high alpine shadow of Kanchenjunga.",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=2000&q=80",
    landscape:
      "From sub-tropical valleys around Namchi up to glacial lakes near Goechala — Sikkim packs five climate zones into a day's drive.",
    trekking:
      "Goechala is the headline, but the state is full of lesser-known routes — Dzongri, Varsey, the Green Lake trail and more.",
    culture:
      "Buddhist monasteries like Rumtek and Pemayangtse, Lepcha and Bhutia villages, and some of the most welcoming trail communities in the Himalayas.",
    wildlife:
      "Blue sheep, Himalayan monals, musk deer and — if luck is on your side — snow leopards in the high reaches.",
    relatedTrekSlugs: ["goechala"],
  },
  {
    slug: "dooars",
    name: "Dooars",
    region: "West Bengal, India",
    tagline: "Where the Himalayas meet the plains and the forests.",
    intro:
      "The Dooars is the flat green belt where the Himalayas drop into the plains. Sal forests, tea gardens and rivers that come straight off the glaciers — it is a different kind of Himalayan journey.",
    image:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=2000&q=80",
    landscape:
      "Alluvial forests, grasslands, oxbow lakes and a mosaic of tea gardens broken by foothills on the horizon.",
    trekking:
      "More walking safaris than high trekking — forest trails, river walks and quiet village circuits.",
    culture:
      "Adivasi communities, tea-garden towns and small forest settlements with deep local knowledge.",
    wildlife:
      "One of the richest wildlife belts in India — elephants, Indian rhinos, gaur, leopards and an exceptional bird list.",
    relatedTrekSlugs: [],
  },
  {
    slug: "neora-valley",
    name: "Neora Valley",
    region: "West Bengal, India",
    tagline: "A biodiversity hotspot of untouched old-growth forest.",
    intro:
      "Neora Valley is as wild as the Eastern Himalayas get on the Indian side — dense primary forest, ridgelines wrapped in cloud and a cluster of villages at Gorkhey that feel like another century.",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=2000&q=80",
    landscape:
      "Dense cloud forest with oaks, magnolias, bamboo and rhododendrons — a different mountain feeling altogether.",
    trekking:
      "Multi-day walks between Gorkhey, Rechila and the Neora watershed. Steep, remote and rewarding.",
    culture:
      "A few small, close-knit mountain villages — Gorkhey and Samanden stand out for the welcome and the simplicity.",
    wildlife:
      "One of the last habitats of the Indian red panda, with clouded leopard, Himalayan black bear and an exceptional bird community.",
    relatedTrekSlugs: ["neora-valley", "gorkhey"],
  },
  {
    slug: "nepal",
    name: "Nepal",
    region: "Nepal",
    tagline: "The home of the great Himalayan trekking tradition.",
    intro:
      "The country that trained modern mountain trekking. Nepal is as much about the people and the trails as it is about the giants — a deep well of walking tradition from the Mahabharat range up to the shoulders of Everest.",
    image:
      "https://images.unsplash.com/photo-1476900543704-4312b78632f8?auto=format&fit=crop&w=2000&q=80",
    landscape:
      "Terraced middle hills, rhododendron forests, high alpine passes and the great peaks of the north.",
    trekking:
      "From gentle middle-hill walks to committing high-altitude routes. We focus on quieter alternatives and community-run teahouse trails.",
    culture:
      "A deep Buddhist and Hindu mountain culture, warm teahouse hospitality and one of the most welcoming trekking communities in the world.",
    wildlife:
      "Himalayan tahr, musk deer, pheasants, vultures and an outstanding monsoon bird list.",
    relatedTrekSlugs: [],
  },
  {
    slug: "bhutan",
    name: "Bhutan",
    region: "Bhutan",
    tagline: "A kingdom of monasteries, forests and careful tourism.",
    intro:
      "Bhutan protects its mountains with intent. Trekking here means respecting a slower rhythm — fewer visitors, more silence, and some of the best-managed forests in Asia.",
    image:
      "https://images.unsplash.com/photo-1526481280695-3c4696b46d4a?auto=format&fit=crop&w=2000&q=80",
    landscape:
      "Fortress-dzongs on ridgelines, deep forested valleys and high passes where prayer flags do most of the talking.",
    trekking:
      "Classic trails like the Druk Path, plus longer high-altitude routes to Jomolhari. Every itinerary is coordinated with Bhutan's responsible-tourism framework.",
    culture:
      "Vajrayana Buddhism is everywhere — the dzongs, the monasteries, the festivals and the quiet daily rituals of village life.",
    wildlife:
      "Takin, red pandas, blue sheep and a very serious bird list — including the black-necked crane in Phobjikha.",
    relatedTrekSlugs: [],
  },
];

export function getDestination(slug: string): Destination | undefined {
  return destinations.find((d) => d.slug === slug);
}
