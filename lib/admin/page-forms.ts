import { z } from "zod";
import { pageKeys, pageSchemas, type PageKey } from "@/lib/content/schemas/pages";
import { siteSettingsSchema } from "@/lib/content/schemas/site-settings";
import { buildSpec, type GroupSpec } from "./form/spec";
import { seoForm } from "./schemas";

// The fixed pages the owner can edit, in the order the admin lists them, and
// the form each one gets: the page's own schema plus its search and sharing
// fields (the intro screen sits in front of the home page and has none).

export const pageInfo: Record<PageKey, { title: string; description: string; path: string }> = {
  intro: { title: "Intro screen", description: "The photo sheet with the Yoga and Trek buttons, in front of the home page.", path: "/" },
  home: { title: "Home", description: "Hero, featured treks, how you travel, stats, philosophy.", path: "/" },
  about: { title: "About", description: "Your story, philosophy, why travel with you, mission.", path: "/about" },
  destinations: { title: "Destinations", description: "The destinations list, and the words on every destination page.", path: "/destinations" },
  treks: { title: "Treks", description: "The treks list, and the words on every trek page.", path: "/treks" },
  guides: { title: "Guides", description: "Hero, team introduction, working with you.", path: "/guides" },
  journal: { title: "Journal", description: "The journal list, and the words on every post.", path: "/journal" },
  contact: { title: "Contact", description: "Hero and the reach-us section.", path: "/contact" },
  booking: { title: "Booking", description: "Hero and the how-it-works steps.", path: "/booking" },
  privacy: { title: "Privacy policy", description: "Have it reviewed by a legal adviser before relying on it.", path: "/privacy" },
  yoga: { title: "Yoga", description: "The Surya Narayan Yoga Studio page.", path: "/yoga" },
};

export const pageOrder = Object.keys(pageInfo) as PageKey[];

export const pageKeySchema = z.enum(pageKeys as [PageKey, ...PageKey[]]);

const hasSeo = (key: PageKey) => key !== "intro";

export function pageFormSchema(key: PageKey): z.ZodObject {
  const schema = pageSchemas[key] as unknown as z.ZodObject;
  return hasSeo(key) ? schema.extend({ seo: seoForm }) : schema;
}

const specs = new Map<string, GroupSpec>();

export function pageFormSpec(key: PageKey): GroupSpec {
  let spec = specs.get(key);
  if (!spec) specs.set(key, (spec = buildSpec(pageFormSchema(key))));
  return spec;
}

export function settingsSpec(): GroupSpec {
  let spec = specs.get("@settings");
  if (!spec) specs.set("@settings", (spec = buildSpec(siteSettingsSchema)));
  return spec;
}
