import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { media } from "./media";

const tz = { withTimezone: true } as const;

export const contentStatus = pgEnum("content_status", ["draft", "published", "scheduled"]);
export const trekDifficulty = pgEnum("trek_difficulty", ["easy", "moderate", "challenging", "strenuous"]);

// Shared column sets. Drizzle builds fresh columns for each table that
// spreads them in.
const timestamps = {
  createdAt: timestamp("created_at", tz).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", tz)
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  /** Set when an item is moved to the Trash; purged after 30 days. */
  deletedAt: timestamp("deleted_at", tz),
};

const seo = {
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  ogImageId: uuid("og_image_id").references(() => media.id, { onDelete: "set null" }),
};

const mediaRef = (name: string) => uuid(name).references(() => media.id, { onDelete: "set null" });

// ---------------------------------------------------------------- singletons

/** One row (id = 1): business details, nav, footer and default SEO. */
export const siteSettings = pgTable(
  "site_settings",
  {
    id: integer("id").primaryKey().default(1),
    data: jsonb("data").notNull(),
    updatedAt: timestamp("updated_at", tz)
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [check("site_settings_single_row", sql`${t.id} = 1`)]
);

/** One row per fixed page (home, about, ...). `data` is checked by that page's Zod schema. */
export const pages = pgTable("pages", {
  key: text("key").primaryKey(),
  data: jsonb("data").notNull(),
  ...seo,
  updatedAt: timestamp("updated_at", tz)
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// -------------------------------------------------------------- destinations

export const destinations = pgTable(
  "destinations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    region: text("region"),
    tagline: text("tagline"),
    intro: text("intro"),
    landscape: text("landscape"),
    trekking: text("trekking"),
    culture: text("culture"),
    wildlife: text("wildlife"),
    heroImageId: mediaRef("hero_image_id"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: contentStatus("status").notNull().default("draft"),
    ...seo,
    ...timestamps,
  },
  (t) => [index("destinations_status_order_idx").on(t.status, t.sortOrder)]
);

export const destinationImages = pgTable(
  "destination_images",
  {
    destinationId: uuid("destination_id")
      .notNull()
      .references(() => destinations.id, { onDelete: "cascade" }),
    mediaId: uuid("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    altOverride: text("alt_override"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.destinationId, t.mediaId] })]
);

// --------------------------------------------------------------------- treks

export const treks = pgTable(
  "treks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    /** Home destination: the trek's own region. */
    destinationId: uuid("destination_id").references(() => destinations.id, { onDelete: "set null" }),
    locationLabel: text("location_label"),
    summary: text("summary"),
    /** Overview as rich-text JSON (see lib/rich-text). */
    description: jsonb("description"),
    difficulty: trekDifficulty("difficulty"),
    durationDays: smallint("duration_days"),
    maxAltitudeM: integer("max_altitude_m"),
    /** Best months to walk it, 1 (January) to 12 (December). */
    bestMonths: smallint("best_months").array().notNull().default(sql`'{}'::smallint[]`),
    priceFromInr: integer("price_from_inr"),
    groupSize: text("group_size"),
    route: text("route"),
    accommodation: text("accommodation"),
    meals: text("meals"),
    preparation: text("preparation"),
    safety: text("safety"),
    inclusions: text("inclusions").array().notNull().default(sql`'{}'::text[]`),
    exclusions: text("exclusions").array().notNull().default(sql`'{}'::text[]`),
    coverImageId: mediaRef("cover_image_id"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: contentStatus("status").notNull().default("draft"),
    ...seo,
    ...timestamps,
  },
  (t) => [
    index("treks_status_order_idx").on(t.status, t.sortOrder),
    index("treks_destination_idx").on(t.destinationId),
  ]
);

/** Other destinations a trek is also listed on ("also show on"). */
export const trekDestinations = pgTable(
  "trek_destinations",
  {
    trekId: uuid("trek_id")
      .notNull()
      .references(() => treks.id, { onDelete: "cascade" }),
    destinationId: uuid("destination_id")
      .notNull()
      .references(() => destinations.id, { onDelete: "cascade" }),
    /** Order among the destination's extra treks; they follow the treks based there. */
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.trekId, t.destinationId] })]
);

export const trekItineraryDays = pgTable(
  "trek_itinerary_days",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    trekId: uuid("trek_id")
      .notNull()
      .references(() => treks.id, { onDelete: "cascade" }),
    dayNumber: smallint("day_number").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    distanceKm: numeric("distance_km", { precision: 6, scale: 1 }),
    altitudeM: integer("altitude_m"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("trek_itinerary_days_trek_idx").on(t.trekId)]
);

export const trekFaqs = pgTable(
  "trek_faqs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    trekId: uuid("trek_id")
      .notNull()
      .references(() => treks.id, { onDelete: "cascade" }),
    question: text("question").notNull(),
    answer: text("answer").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("trek_faqs_trek_idx").on(t.trekId)]
);

export const trekImages = pgTable(
  "trek_images",
  {
    trekId: uuid("trek_id")
      .notNull()
      .references(() => treks.id, { onDelete: "cascade" }),
    mediaId: uuid("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    altOverride: text("alt_override"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.trekId, t.mediaId] })]
);

// -------------------------------------------------------------------- guides

export const guides = pgTable(
  "guides",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Internal key; guides have no page of their own. */
    slug: text("slug").notNull().unique(),
    name: text("name"),
    role: text("role"),
    photoId: mediaRef("photo_id"),
    bio: text("bio"),
    specialisations: text("specialisations").array().notNull().default(sql`'{}'::text[]`),
    experienceYears: smallint("experience_years"),
    languages: text("languages").array().notNull().default(sql`'{}'::text[]`),
    certifications: text("certifications").array().notNull().default(sql`'{}'::text[]`),
    sortOrder: integer("sort_order").notNull().default(0),
    status: contentStatus("status").notNull().default("draft"),
    ...timestamps,
  },
  (t) => [index("guides_status_order_idx").on(t.status, t.sortOrder)]
);
