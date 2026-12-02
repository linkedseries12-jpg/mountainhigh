import type { PageKey } from "./schemas/pages";

// Cache tags for the public reads in ./queries.ts. Admin saves call
// updateTag() with the tags their change affects.
export const tags = {
  settings: "settings",
  page: (key: PageKey) => `page:${key}`,
  destinations: "destinations",
  treks: "treks",
  guides: "guides",
  journal: "journal",
  media: "media",
} as const;
