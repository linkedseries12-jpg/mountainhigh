import type { Metadata } from "next";
import { YogaPage, type YogaImage } from "@/components/yoga/yoga-page";
import { whatsappLink } from "@/components/yoga/links";
import { SITE_URL } from "@/lib/content/metadata";
import { getMediaItems, getPage, type MediaItem } from "@/lib/content/queries";

// Surya Narayan Yoga Studio. Everything is read here, on the server, and the
// client component only lays it out.

const PATH = "/yoga";

export async function generateMetadata(): Promise<Metadata> {
  const { data, seoTitle, seoDescription } = await getPage("yoga");
  const media = await getMediaItems([data.hero.imageId]);
  const hero = data.hero.imageId ? media[data.hero.imageId] : null;
  const title = seoTitle || data.brand.name || "Yoga";
  const description = seoDescription || data.hero.subheading || undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: PATH },
    openGraph: {
      title,
      description,
      url: PATH,
      siteName: data.brand.name || undefined,
      locale: "en_IN",
      type: "website",
      images: hero ? [{ url: hero.url, width: hero.width ?? undefined, height: hero.height ?? undefined, alt: hero.alt }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

const image = (m: MediaItem | null | undefined): YogaImage | null => (m ? { url: m.url, alt: m.alt } : null);

/** "₹2,500" → "2500", for structured data. */
const amount = (price: string) => price.replace(/[^\d.]/g, "");

export default async function Page() {
  const { data, seoDescription } = await getPage("yoga");
  const media = await getMediaItems([
    data.hero.imageId,
    data.practice.imageId,
    data.approach.imageId,
    data.begin.imageId,
    ...data.story.chapters.map((c) => c.imageId),
    ...data.programs.items.map((p) => p.imageId),
  ]);
  const photo = (id: string | null) => image(id ? media[id] : null);

  // Search engines read the studio, its contact details and its prices from here.
  const wa = whatsappLink(data.contact.whatsapp);
  const hero = photo(data.hero.imageId);
  const instagram = data.contact.instagram.replace(/^@/, "");
  const jsonLd = data.brand.name
    ? {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name: data.brand.name,
        description: seoDescription || data.hero.subheading || undefined,
        slogan: data.brand.tagline || undefined,
        url: `${SITE_URL}${PATH}`,
        image: hero?.url,
        telephone: data.contact.whatsapp || undefined,
        address: data.contact.address || undefined,
        sameAs: [instagram && `https://www.instagram.com/${instagram}/`, wa].filter(Boolean),
        makesOffer: data.pricing.plans
          .filter((p) => p.name && amount(p.price))
          .map((p) => ({
            "@type": "Offer",
            name: p.name,
            description: p.text || undefined,
            price: amount(p.price),
            priceCurrency: "INR",
          })),
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <YogaPage
        content={data}
        images={{
          hero,
          practice: photo(data.practice.imageId),
          chapters: data.story.chapters.map((c) => photo(c.imageId)),
          programs: data.programs.items.map((p) => photo(p.imageId)),
          approach: photo(data.approach.imageId),
          begin: photo(data.begin.imageId),
        }}
      />
    </>
  );
}
