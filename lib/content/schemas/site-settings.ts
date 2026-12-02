import { z } from "zod";
import { email, group, httpsUrl, list, mediaRef, text } from "./common";

// Site settings: one row (site_settings.id = 1). Business details, the nav and
// footer copy, the 404 page and the default SEO. Empty contact fields are
// hidden everywhere they appear.

const phone = z
  .string()
  .trim()
  .max(40)
  .regex(/^[+\d][\d\s()-]*$|^$/, "Use digits, spaces, brackets, dashes and an optional leading +")
  .default("");

/** Only Google Maps embed links can be framed on the contact page. */
const mapEmbedUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === "" || v.startsWith("https://www.google.com/maps/embed?"), "Paste the link from Google Maps → Share → Embed a map")
  .default("");

export const siteSettingsSchema = z.object({
  brand: group({
    /** Shown next to the logo mark in the nav and footer. */
    name: text(60),
    /** Used in the copyright line and as the site name in search results. */
    legalName: text(120),
  }),
  contact: group({
    email,
    phone,
    whatsapp: phone,
    address: text(200),
    officeHours: text(200),
    mapEmbedUrl,
  }),
  social: group({
    instagram: httpsUrl,
    facebook: httpsUrl,
    youtube: httpsUrl,
  }),
  nav: group({
    about: text(40),
    destinations: text(40),
    treks: text(40),
    guides: text(40),
    journal: text(40),
    contact: text(40),
    /** The booking button in the nav and the footer's link list. */
    cta: text(40),
  }),
  footer: group({
    ctaHeading: text(120),
    ctaAccent: text(120),
    ctaText: text(400),
    ctaButton: text(40),
    replyNote: text(160),
    tagline: text(160),
    blurb: text(600),
  }),
  notFound: group({
    eyebrow: text(60),
    heading: text(160),
    text: text(400),
    homeButton: text(40),
    destinationsButton: text(40),
  }),
  seo: group({
    defaultTitle: text(120),
    description: text(300),
    keywords: list(z.string().trim().min(1).max(60), 30),
    ogTitle: text(120),
    ogDescription: text(300),
    twitterTitle: text(120),
    twitterDescription: text(300),
    ogImageId: mediaRef,
  }),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
