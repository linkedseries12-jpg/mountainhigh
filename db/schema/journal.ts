import { index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { contentStatus } from "./content";
import { media } from "./media";

const tz = { withTimezone: true } as const;

export const journalCategories = pgTable("journal_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", tz).notNull().defaultNow(),
});

export const journalPosts = pgTable(
  "journal_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    categoryId: uuid("category_id").references(() => journalCategories.id, { onDelete: "set null" }),
    excerpt: text("excerpt"),
    coverImageId: uuid("cover_image_id").references(() => media.id, { onDelete: "set null" }),
    /** Body as rich-text JSON (see lib/rich-text). */
    body: jsonb("body"),
    /** Counted from the body on save; reading time is derived from it. */
    wordCount: integer("word_count").notNull().default(0),
    authorName: text("author_name"),
    /** Publication date shown on the post. Scheduled posts go live at this time. */
    publishedAt: timestamp("published_at", tz),
    status: contentStatus("status").notNull().default("draft"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    ogImageId: uuid("og_image_id").references(() => media.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", tz).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", tz)
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    deletedAt: timestamp("deleted_at", tz),
  },
  (t) => [index("journal_posts_status_published_idx").on(t.status, t.publishedAt)]
);
