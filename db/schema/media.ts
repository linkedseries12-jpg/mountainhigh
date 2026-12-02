import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

const tz = { withTimezone: true } as const;

// Every image on the site. Files live in Vercel Blob; this row holds the
// address, the size and the alt text. Content rows point here by id.
export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  url: text("url").notNull(),
  pathname: text("pathname").notNull().unique(),
  contentType: text("content_type").notNull(),
  size: integer("size").notNull(),
  width: integer("width"),
  height: integer("height"),
  /** Describes the image for screen readers. Required before the image can be used. */
  alt: text("alt").notNull().default(""),
  /** Where the seed downloaded the image from, so re-running it skips images it already imported. */
  sourceUrl: text("source_url").unique(),
  createdAt: timestamp("created_at", tz).notNull().defaultNow(),
  deletedAt: timestamp("deleted_at", tz),
});
