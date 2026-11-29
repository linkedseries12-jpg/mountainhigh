import { JourneysHome } from "@/components/journeys/home";
import type { JourneyTrek } from "@/components/journeys/coverflow";
import { getFeaturedTreks, treks } from "@/data/treks";
import { destinations, getDestination } from "@/data/destinations";
import { posts } from "@/data/journal";

// Everything is mapped and formatted here, on the server, so the client
// component never formats locale-dependent text during hydration.

function country(region: string) {
  return region.includes("India") ? "India" : region;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function HomePage() {
  // Operational fields stay null until Mountain High verifies them (PRODUCT.md);
  // the UI shows "Coming soon" for each one.
  const featured: JourneyTrek[] = getFeaturedTreks()
    .slice(0, 6)
    .map((t) => ({
      slug: t.slug,
      name: t.name,
      image: t.image,
      location: t.location,
      destination: getDestination(t.destinationSlug)?.name ?? t.location,
      summary: t.summary,
      overview: t.overview,
      days: t.durationDays ? `${t.durationDays} days` : null,
      difficulty: t.difficulty ? t.difficulty[0].toUpperCase() + t.difficulty.slice(1) : null,
      season: t.bestSeasons.length ? t.bestSeasons.join(" · ") : null,
      altitude: t.maxAltitudeM ? `${t.maxAltitudeM.toLocaleString("en-GB")} m` : null,
      plan: t.itinerary.map(({ day, title }) => ({ day, title })),
    }));

  const latestPosts = [...posts]
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
    .slice(0, 3)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      category: p.category,
      image: p.image,
      dateISO: p.dateISO,
      dateLabel: formatDate(p.dateISO),
    }));

  // Counted from the data, or stated in the site's own copy (the Sandakphu
  // trek: "four of the five tallest peaks on the planet in one sweep").
  const countries = Array.from(new Set(destinations.map((d) => country(d.region))));
  const stats = [
    { value: String(treks.length), label: "Treks we know well" },
    { value: String(destinations.length), label: "Regions we walk" },
    { value: String(countries.length), label: `Countries — ${countries.join(", ")}` },
    { value: "4 of 5", label: "Tallest peaks, seen from Sandakphu" },
  ];

  return (
    <JourneysHome
      treks={featured}
      destinations={destinations.map(({ slug, name, region, tagline, image }) => ({
        slug,
        name,
        region,
        tagline,
        image,
      }))}
      posts={latestPosts}
      stats={stats}
    />
  );
}
