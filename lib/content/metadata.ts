import "server-only";

import type { Metadata } from "next";
import { getMediaItems, getPage, getSiteSettings, type MediaItem } from "./queries";
import type { PageKey } from "./schemas/pages";

// Metadata for public pages. Each field uses the item's own SEO value first,
// then the page's, then the site defaults from the settings.

export const SITE_URL = "https://mountainhigh.in";

function ogImages(image: MediaItem | null | undefined) {
  return image ? [{ url: image.url, width: image.width ?? undefined, height: image.height ?? undefined, alt: image.alt }] : undefined;
}

/** The root layout's defaults. */
export async function siteMetadata(): Promise<Metadata> {
  const { brand, seo } = await getSiteSettings();
  const media = await getMediaItems([seo.ogImageId]);
  const image = seo.ogImageId ? media[seo.ogImageId] : null;
  const siteName = brand.legalName || brand.name;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seo.defaultTitle || siteName, template: `%s · ${siteName}` },
    description: seo.description || undefined,
    keywords: seo.keywords.length ? seo.keywords : undefined,
    authors: [{ name: siteName }],
    openGraph: {
      title: seo.ogTitle || seo.defaultTitle || siteName,
      description: seo.ogDescription || seo.description || undefined,
      url: SITE_URL,
      siteName,
      locale: "en_IN",
      type: "website",
      images: ogImages(image),
    },
    twitter: {
      card: "summary_large_image",
      title: seo.twitterTitle || siteName,
      description: seo.twitterDescription || seo.description || undefined,
    },
    robots: { index: true, follow: true },
  };
}

/** A fixed page: its SEO fields, falling back to the site defaults. */
export async function pageMetadata(key: PageKey, path: string): Promise<Metadata> {
  const page = await getPage(key);
  const metadata: Metadata = { alternates: { canonical: path } };
  if (page.seoTitle) metadata.title = page.seoTitle;
  if (page.seoDescription) metadata.description = page.seoDescription;
  if (page.ogImageId) {
    const [{ seo, brand }, media] = await Promise.all([getSiteSettings(), getMediaItems([page.ogImageId])]);
    metadata.openGraph = {
      title: page.seoTitle || seo.ogTitle || brand.legalName,
      description: page.seoDescription || seo.ogDescription || undefined,
      images: ogImages(media[page.ogImageId]),
    };
  }
  return metadata;
}

/** A trek, destination or post. */
export async function itemMetadata(item: {
  path: string;
  title: string;
  description: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  image: MediaItem | null;
  ogImage: MediaItem | null;
  article?: { publishedTime: string };
}): Promise<Metadata> {
  const { brand } = await getSiteSettings();
  const title = item.seoTitle || item.title;
  const description = item.seoDescription || item.description || undefined;
  return {
    title,
    description,
    alternates: { canonical: item.path },
    openGraph: {
      title: item.article ? title : `${title} · ${brand.legalName}`,
      description,
      ...(item.article ? { type: "article", publishedTime: item.article.publishedTime } : {}),
      images: ogImages(item.ogImage ?? item.image),
    },
  };
}
