"use server";

import { updateTag } from "next/cache";
import { getDb } from "@/db";
import { pages, siteSettings } from "@/db/schema";
import { requireOwner } from "@/lib/auth/require-owner";
import { siteSettingsSchema } from "@/lib/content/schemas/site-settings";
import { tags } from "@/lib/content/tags";
import { missingImages } from "@/lib/admin/data";
import { invalid, type SaveResult } from "@/lib/admin/form/types";
import { pageFormSchema, pageFormSpec, pageInfo, pageKeySchema, settingsSpec } from "@/lib/admin/page-forms";
import type { SeoForm } from "@/lib/admin/schemas";

// Saves for the site settings and the fixed pages. Each checks the owner's
// session first, then the whole value against the page's Zod schema. A save
// goes live straight away: the public pages' cache tags expire here.

export async function saveSettings(input: unknown): Promise<SaveResult> {
  await requireOwner();
  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const missing = await missingImages(settingsSpec(), parsed.data);
  if (missing) return missing;

  await getDb()
    .insert(siteSettings)
    .values({ id: 1, data: parsed.data })
    .onConflictDoUpdate({ target: siteSettings.id, set: { data: parsed.data } });
  updateTag(tags.settings);
  return { ok: true, message: "Settings saved. The site now shows them.", value: parsed.data };
}

export async function savePage(key: string, input: unknown): Promise<SaveResult> {
  await requireOwner();
  const page = pageKeySchema.safeParse(key);
  if (!page.success) return { ok: false, message: "That page doesn't exist." };

  const parsed = pageFormSchema(page.data).safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const missing = await missingImages(pageFormSpec(page.data), parsed.data);
  if (missing) return missing;

  const { seo, ...data } = parsed.data as { seo?: SeoForm } & Record<string, unknown>;
  const columns = {
    data,
    seoTitle: seo?.seoTitle || null,
    seoDescription: seo?.seoDescription || null,
    ogImageId: seo?.ogImageId ?? null,
  };
  await getDb()
    .insert(pages)
    .values({ key: page.data, ...columns })
    .onConflictDoUpdate({ target: pages.key, set: columns });
  updateTag(tags.page(page.data));
  return { ok: true, message: `${pageInfo[page.data].title} saved. The page is updated.`, value: parsed.data };
}
