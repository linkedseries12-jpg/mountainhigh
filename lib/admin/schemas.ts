import { z } from "zod";
import { group, list, longText, mediaRef, text } from "@/lib/content/schemas/common";
import { articleSchema, emptyRichText, richTextSchema } from "@/lib/rich-text/schema";

// What the admin forms for treks, destinations, guides, journal posts and
// journal categories send. Each schema draws its form (lib/admin/form/spec.ts) and checks the
// save on the server. The actions map these shapes onto the database columns.

/** Lowercase words joined by dashes, like "sandakphu-phalut". */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

export const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .max(80)
  .regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Use lowercase letters, numbers and single dashes, like sandakphu-trek.")
  .default("")
  .meta({
    title: "Web address",
    description: "The last part of the page address. Leave it empty to make one from the name. Changing it breaks old links.",
  });

const status = z
  .enum(["draft", "published"])
  .default("draft")
  .meta({ title: "Status", description: "Drafts are hidden from the site." });

const int = (min: number, max: number) => z.number().int().min(min).max(max).nullable().default(null);

const lines = (max: number, each = 200) => list(z.string().trim().min(1).max(each), max);

/** Search and sharing fields on every page and item. */
export const seoForm = group({
  seoTitle: text(120).meta({ title: "Search result title", description: "Leave empty to use the page's own title." }),
  seoDescription: text(300).meta({
    title: "Search result description",
    description: "One or two sentences, shown under the title in search results.",
  }),
  ogImageId: mediaRef.meta({ title: "Sharing image", description: "Shown when the page is shared on WhatsApp, Facebook or X." }),
}).meta({ title: "Search and sharing" });

export type SeoForm = z.infer<typeof seoForm>;

// --------------------------------------------------------------------- treks

export const trekDifficulties = ["easy", "moderate", "challenging", "strenuous"] as const;

export const trekFormSchema = z.object({
  title: z.string().trim().min(1).max(120).meta({ title: "Name" }),
  slug: slugField,
  status,
  featured: z.boolean().default(false).meta({
    title: "Featured on the home page",
    description: "Adds the trek to the end of the home page carousel. Reorder the carousel in Pages → Home.",
  }),
  destinationId: z.uuid().nullable().default(null).meta({
    widget: "select",
    source: "destinations",
    title: "Home destination",
    description: "The region the trek belongs to.",
  }),
  alsoShowOn: z.array(z.uuid()).max(10).default([]).meta({
    widget: "select",
    source: "destinations",
    title: "Also show on",
    description: "Other destination pages that list this trek, after their own treks.",
  }),
  locationLabel: text(120).meta({ title: "Location", description: "For example: Singalila National Park, West Bengal." }),
  summary: text(400).meta({ description: "One or two sentences for trek cards." }),
  coverImageId: mediaRef.meta({ title: "Cover photo" }),
  description: richTextSchema.default(emptyRichText).meta({ title: "Overview" }),
  facts: group({
    difficulty: z.enum(trekDifficulties).nullable().default(null),
    durationDays: int(1, 60).meta({ title: "Duration (days)" }),
    maxAltitudeM: int(0, 9000).meta({ title: "Highest point (metres)" }),
    bestMonths: z
      .array(z.number().int().min(1).max(12))
      .max(12)
      .default([])
      .meta({ widget: "months", title: "Best months" }),
    priceFromInr: int(0, 10_000_000).meta({ title: "Price from (₹)" }),
    groupSize: text(60).meta({ description: "For example: 2 to 8 people." }),
  }).meta({ title: "Trek facts", description: "Facts left empty are hidden on the site." }),
  details: group({
    route: longText(4000),
    accommodation: longText(4000),
    meals: longText(4000),
    preparation: longText(4000),
    safety: longText(4000),
    inclusions: lines(30).meta({ title: "What's included" }),
    exclusions: lines(30).meta({ title: "What's not included" }),
  }).meta({ title: "Details", description: "Sections left empty are hidden on the site." }),
  itinerary: group({
    days: list(
      z.object({
        dayNumber: z.number().int().min(1).max(60).meta({ title: "Day" }),
        title: z.string().trim().min(1).max(160),
        description: longText(2000),
        distanceKm: z.number().min(0).max(100).nullable().default(null).meta({ title: "Distance (km)" }),
        altitudeM: int(0, 9000).meta({ title: "Altitude (metres)" }),
      }),
      40
    ).meta({ title: "Days", itemLabel: "Day" }),
  }).meta({ title: "Day by day" }),
  faqs: group({
    items: list(
      z.object({
        question: z.string().trim().min(1).max(300),
        answer: z.string().trim().min(1).max(2000).meta({ widget: "multiline" }),
      }),
      30
    ).meta({ title: "Questions", itemLabel: "Question" }),
  }).meta({ title: "FAQs" }),
  seo: seoForm,
});

export type TrekForm = z.infer<typeof trekFormSchema>;

// -------------------------------------------------------------- destinations

export const destinationFormSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: slugField,
  status,
  region: text(120),
  tagline: text(200),
  heroImageId: mediaRef.meta({ title: "Photo", description: "Used at the top of the page and on its card." }),
  intro: longText(3000).meta({ title: "Introduction" }),
  sections: group({
    landscape: longText(3000),
    trekking: longText(3000),
    culture: longText(3000),
    wildlife: longText(3000),
  }).meta({ title: "Page sections", description: "Sections left empty are hidden on the site." }),
  seo: seoForm,
});

export type DestinationForm = z.infer<typeof destinationFormSchema>;

// -------------------------------------------------------------------- guides

export const guideFormSchema = z
  .object({
    name: text(120),
    role: text(120).meta({ description: "For example: Lead trek guide." }),
    status,
    photoId: mediaRef.meta({ title: "Photo" }),
    bio: longText(2000).meta({ title: "About" }),
    experienceYears: int(0, 80).meta({ title: "Years of experience" }),
    specialisations: lines(10, 80),
    languages: lines(10, 60),
    certifications: lines(10, 160),
  })
  .superRefine((g, ctx) => {
    if (g.status === "published" && !g.name) {
      ctx.addIssue({ code: "custom", path: ["name"], message: "Add a name before publishing." });
    }
  });

export type GuideForm = z.infer<typeof guideFormSchema>;

// ---------------------------------------------------------------- categories

export const categoryFormSchema = z.object({
  name: z.string().trim().min(1).max(60),
  slug: slugField,
});

export type CategoryForm = z.infer<typeof categoryFormSchema>;

// ------------------------------------------------------------------- journal

export const postStatuses = ["draft", "published", "scheduled"] as const;

export const postFormSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    slug: slugField,
    status: z.enum(postStatuses).default("draft").meta({
      title: "Status",
      description: "Drafts are hidden from the site. A scheduled post goes live by itself at its publish date.",
    }),
    publishedAt: z
      .union([z.literal(""), z.iso.datetime({ offset: true })])
      .default("")
      .meta({
        widget: "datetime",
        title: "Publish date",
        description: "Shown on the post. Leave it empty to use the moment you publish.",
      }),
    categoryId: z.uuid().nullable().default(null).meta({ widget: "select", source: "categories", title: "Category" }),
    authorName: text(120).meta({ title: "Author" }),
    excerpt: text(400).meta({
      title: "Summary",
      description: "One or two sentences for the journal list and search results.",
    }),
    coverImageId: mediaRef.meta({ title: "Cover photo" }),
    body: articleSchema.default(emptyRichText).meta({ title: "Post" }),
    seo: seoForm,
  })
  .superRefine((post, ctx) => {
    if (post.status !== "scheduled") return;
    if (!post.publishedAt) {
      ctx.addIssue({ code: "custom", path: ["publishedAt"], message: "Choose when the post should go live." });
    } else if (Date.parse(post.publishedAt) <= Date.now()) {
      ctx.addIssue({
        code: "custom",
        path: ["publishedAt"],
        message: "A scheduled post needs a date in the future. To publish now, set the status to Published.",
      });
    }
  });

export type PostForm = z.infer<typeof postFormSchema>;

