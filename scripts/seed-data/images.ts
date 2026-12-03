// Every photo the site used before the CMS, with the alt text it had. The seed
// downloads each working one once, uploads it to Vercel Blob and creates a
// media row, matched on `source` so re-running skips it.
//
// Photos that appear in several places are listed once. Where a page gave a
// photo its own alt text, that text is used; otherwise it comes from the place
// that used it first.

export type SeedImage = {
  /** Stable address used to recognise the photo on a re-run (media.source_url). */
  source: string;
  /** Where to download the full-size file. */
  download: string;
  alt: string;
  /** Already returning 404 on the live site (plan decision D5): skipped. */
  broken?: true;
};

const unsplash = (id: string, alt: string, broken?: true): SeedImage => ({
  source: `https://images.unsplash.com/photo-${id}`,
  download: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2400&q=85&fm=jpg`,
  alt,
  ...(broken ? { broken } : {}),
});

export const seedImages: SeedImage[] = [
  {
    source: "https://kedhar-components.pages.dev/himal-journeys-template/hero.webp",
    download: "https://kedhar-components.pages.dev/himal-journeys-template/hero.webp",
    alt: "Snow peaks at dawn above dark forested ridges",
  },
  unsplash("1483728642387-6c3bdd6c93e5", "A ridgeline trail disappearing into the Himalayan cloud"),
  unsplash("1476900543704-4312b78632f8", "Early morning mist over the Himalayan foothills"),
  unsplash("1500534314209-a25ddb2bd429", "A trail leading into a cloud-wrapped Himalayan forest"),
  unsplash("1502786129293-79981df4e689", "A guide leading walkers along a Himalayan ridge"),
  unsplash("1465056836041-7f43ac27dcb5", "A quiet forest trail in the Eastern Himalayas"),
  unsplash("1519904981063-b0cf448d479e", "A Himalayan valley at dawn, waiting for the day's walking"),
  unsplash("1506905925346-21bda4d32df4", "A trekker crossing a high Himalayan ridge"),
  unsplash("1518709268805-4e9042af9f23", "A field notebook open on a mossy rock in the forest"),
  unsplash("1464822759023-fed622ff2c3b", "Goechala — West Sikkim, India"),
  unsplash("1626621341517-bbf3d9990a23", "Kalimpong landscape"),
  unsplash("1502680390469-be75c86b636f", "Photo for the Lead Trekking Guide profile"),
  unsplash("1444464666168-49d633b86797", "Photo for the Cultural & Village Trek Guide profile"),
  unsplash("1544464605-cb0c6ec0eecd", "A panorama of the Eastern Himalayan ranges", true),
  unsplash("1526481280695-3c4696b46d4a", "Bhutan landscape", true),
  unsplash("1526585521617-2b2155b1b5be", "Photo for the Naturalist & Birdwatching Guide profile", true),
  // Yoga, for the home intro (free Unsplash licence): unsplash.com/photos/
  // woman-doing-yoga-near-river-2QU4HQ1ooXY, woman-performing-yoga-on-cliff-UGiAFwbxQBI,
  // a-person-sitting-on-a-rock-in-the-mountains-LH6QvXK6c18.
  unsplash("1558106340-87553f4cff67", "A woman holding a yoga pose on a riverbank below snow peaks"),
  unsplash("1558106340-d240f13abcef", "A yoga stretch on a rocky ridge above snow-covered mountains"),
  unsplash("1641745143988-6148c50ff668", "A person sitting cross-legged on a rock, facing a mountain valley"),
  // Yoga page, Surya Narayan Yoga Studio (free Unsplash licence, found with
  // unsplash.com search filtered to free photos).
  unsplash("1758274535230-3641d0632878", "A group practising yoga on a lawn as morning sun streams through the trees"),
  unsplash("1767611117396-b4941fbfeb30", "A woman seated cross-legged on a mat, palms joined at her chest"),
  unsplash("1734873475908-d7f4a20f56d7", "A man reaching up and back in a sun salutation on a garden lawn"),
  unsplash("1725083505564-4b47c37c6ded", "A woman in a low lunge on a riverside rock, with temples on the far bank"),
  unsplash("1740152446751-4a91554e95bd", "A man meditating cross-legged on the steps before a carved wooden door"),
  unsplash("1765872978468-b4c7b28e5622", "A teacher guiding a student into a side-angle pose in a bright studio"),
  unsplash("1665950865910-733277270459", "A man with joined hands raised overhead, facing distant hills at dawn"),
  unsplash("1702282561384-dd063e9b0be0", "A silhouette reaching up towards the low sun"),
  unsplash("1608405059861-b21a68ae76a2", "A group raising their arms in a sun salutation at an outdoor class"),
];

/** The registry entry for any image URL the old data files used (query string ignored). */
export function seedImageFor(url: string): SeedImage | undefined {
  const bare = url.split("?")[0];
  return seedImages.find((img) => img.source === bare);
}
