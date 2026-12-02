import type { Metadata } from "next";
import { JourneysHome, type HomeImage } from "@/components/journeys/home";
import type { JourneyTrek } from "@/components/journeys/coverflow";
import { formatAltitude, formatDate, formatDifficulty, formatDuration, formatMonths, isoDay } from "@/lib/content/format";
import { pageMetadata } from "@/lib/content/metadata";
import { HomeIntro } from "@/components/site/home-intro";
import {
  getMediaItems,
  getPage,
  getSiteSettings,
  getTrekPlans,
  listDestinations,
  listPosts,
  listTreks,
  type MediaItem,
} from "@/lib/content/queries";

// Everything is read and formatted here, on the server, so the client
// component never formats locale-dependent text during hydration.

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("home", "/");
}

const image = (m: MediaItem | null | undefined): HomeImage | null => (m ? { url: m.url, alt: m.alt } : null);

export default async function HomePage() {
  const [{ data }, allTreks, destinations, posts, settings] = await Promise.all([
    getPage("home"),
    listTreks(),
    listDestinations(),
    listPosts(),
    getSiteSettings(),
  ]);

  // Featured treks in the order the owner chose, skipping any that were unpublished.
  const byId = new Map(allTreks.map((t) => [t.id, t]));
  const featured = data.featured.trekIds.map((id) => byId.get(id)).filter((t) => !!t);
  const [media, plans] = await Promise.all([
    getMediaItems([data.hero.imageId, data.travel.imageId]),
    getTrekPlans(featured.map((t) => t.id)),
  ]);

  const treks: JourneyTrek[] = featured.map((t) => ({
    slug: t.slug,
    name: t.title,
    image: t.cover?.url ?? null,
    location: t.locationLabel ?? "",
    destination: t.destination?.name ?? t.locationLabel ?? "",
    summary: t.summary ?? "",
    overview: t.overview,
    days: formatDuration(t.durationDays),
    difficulty: formatDifficulty(t.difficulty),
    season: formatMonths(t.bestMonths),
    altitude: formatAltitude(t.maxAltitudeM),
    plan: plans[t.id] ?? [],
  }));

  const heroImage = image(data.hero.imageId ? media[data.hero.imageId] : null);

  return (
    <>
    <HomeIntro brand={settings.brand.name} tagline={settings.footer.tagline} image={heroImage} />
    <JourneysHome
      content={data}
      heroImage={heroImage}
      travelImage={image(data.travel.imageId ? media[data.travel.imageId] : null)}
      treks={treks}
      destinations={destinations.map((d) => ({
        slug: d.slug,
        name: d.name,
        region: d.region ?? "",
        tagline: d.tagline ?? "",
        image: d.hero?.url ?? null,
      }))}
      posts={posts.slice(0, 3).map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt ?? "",
        category: p.category?.name ?? "",
        image: p.cover?.url ?? null,
        dateISO: isoDay(p.publishedAt),
        dateLabel: formatDate(p.publishedAt),
      }))}
    />
    </>
  );
}
