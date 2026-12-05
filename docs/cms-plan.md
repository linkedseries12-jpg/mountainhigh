# Mountain High CMS: Phase 0 audit and plan

Status: **Phase 4 built** (media library with uploads, the Tiptap editor with inline photos, journal posts with scheduling, and previews). Phase 3 (admin forms for settings, the 11 pages, treks, destinations, guides and journal categories, with reordering and the Trash) is live. Phase 2 is live. Phase 1 (database client, sign-in, the three locks on /admin) is live. Approved with the recommended answers to D1–D11; `ADMIN_EMAILS` is set to the Resend account address from D3.

Changes from this plan made during Phase 1:
- **Driver:** `drizzle-orm/neon-http` instead of the WebSocket Pool. Better Auth's Drizzle adapter runs without transactions on Postgres, and the writes that must be atomic (reordering, the seed) use `db.batch([...])`, which Neon runs as one transaction. HTTP keeps nothing open between requests.
- **Route handlers** also use `unauthorized()` (Next supports it there), so every admin action and route answers 401 the same way. Admin pages use `ownerOrLogin()`, which redirects to the login page instead.
- **The `(site)` route-group move** happened in Phase 1, because the admin root layout needs it.
- **Neon's variables carry a `NEON_` prefix** (`NEON_DATABASE_URL`, `NEON_DATABASE_URL_UNPOOLED`), because Supabase's connection already owns the plain `POSTGRES_*` names. They can drop the prefix once Supabase is removed in Phase 5.
- **Resend** is registered for `mountainhigh.in`, which looks expired (its DNS points to dns-expired.com). Emails come from `onboarding@resend.dev` until the domain is renewed and verified.

Changes from this plan made during Phase 2:
- **Rich text renderer:** `lib/rich-text/render.tsx` instead of `@tiptap/static-renderer`. It walks JSON that has already passed the Zod allowlist in `lib/rich-text/schema.ts` and maps each node to a React element. Links pass `safeHref` (`/`, `http(s)`, `mailto:`, `tel:` only), and external links open in a new tab with `rel="noopener noreferrer nofollow"`. The public site ships no Tiptap code, and there's still no `dangerouslySetInnerHTML`.
- **The seed only inserts what's missing.** Every content type, not only the pages, is matched by slug or key and left alone if it exists, so a re-run never overwrites your edits. `--force` overwrites.
- **`trek_destinations.sort_order`** (migration `0002`) keeps the "also show on" treks in the order they had on each destination page.
- **Previews move to Phase 4**, alongside the editor. Until then the public site shows published rows only.
- **Guides are seeded as drafts**, because their details aren't verified. `/guides` shows its hero and the "Working with us" band until you publish one.
- **Removed, per "hide empty fields, never show placeholder text":**
  - `support@mountainhigh.in` and the "pending verification" notes
  - the trek page's "Operational details coming soon" box, its "Coming soon" stats and its sidebar note
  - the catalogue's "to be published" filter options. The difficulty and duration filters appear once a trek has those values.
  - the guides placeholder cards, the privacy draft note and the about page's "added once verified" line
  - the contact page's map placeholder. It shows the map when you set a map URL, otherwise the page photo.
  - The booking form's backend note stays until Phase 5.
- **Images:** everything is in Blob now, and `remotePatterns` allows only the Blob store. The destinations hero photo is broken upstream (D5), so that hero is plain navy until you choose a photo.

Changes from this plan made during Phase 3:
- **Forms are drawn from the Zod schemas** (`lib/admin/form/spec.ts` → `components/admin/form/schema-form.tsx`) instead of being hand-written with react-hook-form. The schema that checks a save also lays out its form, so a field added to a schema appears in the admin with no extra work. Labels come from field names or `.meta({ title, description })`.
- **Images are picked from the library** (the photos the seed imported). Uploading, alt-text editing and the drag-and-drop image field stay in Phase 4 with the media library.
- **Formatted text** (trek overviews, privacy sections) can be edited as plain paragraphs when it has no formatting; text with bold, links or lists shows read-only and is saved back unchanged until the Tiptap editor lands in Phase 4.
- **Journal categories** are deleted directly (no Trash); their posts keep existing, without a category.
- **A trashed trek stays in the home carousel's list.** The site skips it while it's in the Trash, and it reappears in place if restored.
- **Trash** is emptied of items older than 30 days whenever something is moved to the Trash or the Trash page opens.

Changes from this plan made during Phase 4:
- **Uploads go straight from the browser to Blob** with a token from `/api/admin/upload`. A server action (`registerMedia`) then reads the file's own bytes with `image-size`: anything that isn't a real JPEG, PNG, WebP or AVIF is deleted from Blob and never joins the library. Width and height come from the file, corrected for phone-camera rotation.
- **Every image needs a description before it can be used.** The picker asks for one when it's missing, and saving a form with an undescribed image is refused with a message on that field.
- **An image can't go to the Trash while anything uses it.** The library's detail view lists every place it's used (trek and destination photos and galleries, guides, journal covers and bodies, page and settings data) with links. Deleting it for good from the Trash also deletes the file from Blob.
- **Formatted text has two shapes.** Trek overviews and privacy sections allow headings, lists, quotes, links, bold and italic. Journal posts allow the same plus inline photos from the library. The editor only produces what the schema allows; anything else (pasted styles, code, nested lists, other headings) is dropped as you type.
- **Scheduling:** a scheduled post needs a future date and goes live by itself once that date passes. The public journal checks dates when its cache refreshes (hourly), and an admin save refreshes it straight away.
- **Previews** cover treks, destinations, guides and journal posts. Single pages show drafts and scheduled items while preview is on; lists, the sitemap and the home page stay as visitors see them.

---

## 1. Decisions needed before Phase 1

Each item has a recommendation. Reply "go with your recommendations" or override any of them.

| # | Decision | Recommendation |
|---|---|---|
| D1 | **Database.** Supabase is already provisioned (it holds the `enquiries` table, which has 0 rows). The spec asks for Neon. | **Use Neon, as specified.** Move enquiries there in Phase 5, then remove the Supabase resource (I'll ask before deleting it). Neon's free plan scales to zero and wakes on the next request. Supabase's free plan pauses inactive projects, which is risky for a mostly cached site. |
| D2 | **ADMIN_EMAILS.** Which address or addresses may sign in? | You tell me. |
| D3 | **Resend.** It creates a free Resend account through the Vercel Marketplace (3,000 emails a month). Without a verified sending domain, Resend only delivers to the Resend account's own address (your Vercel email, linkedseries12@gmail.com). | Create it. Until a domain is verified, the admin email should be that same address. If you own `mountainhigh.in`, verify it in Resend later. |
| D4 | **support@mountainhigh.in** is a placeholder. The footer says so, and PRODUCT.md forbids placeholder contact details. | **Seed it empty.** The email rows then hide until the owner enters a real address. The only visible change is that the email disappears from the footer and contact page. |
| D5 | **Three images are already broken on the live site** (404 from Unsplash): Darjeeling (its card and the /destinations hero), Bhutan, and guide card #2. | Seed them with no image, and give the image slots a plain tinted panel (the page hero already has one) until the owner uploads real photos. I won't substitute other stock photos. |
| D6 | **Reading time.** Posts show 7, 6, 5 and 4 minutes, but their bodies are 73–148 words, so word count gives 1 minute each. | Accept "1 min read". The current numbers aren't true. |
| D7 | **Two experimental Next.js flags.** `globalNotFound` is needed for a separate admin root layout, so admin CSS never mixes with the public site. `authInterrupts` provides `unauthorized()` for real 401s from server actions. | Turn both on. I'll check that each 401 really comes back as 401 in Phase 1. |
| D8 | **Cloudinary** becomes redundant once images live in Vercel Blob. | Remove its `next.config.ts` entry after the seed has moved everything to Blob. |
| D9 | **Trek fields missing from the spec.** The current trek page already renders route, accommodation, meals, preparation, safety and FAQs; guides have certifications. | Keep them as optional fields, hidden when empty. |
| D10 | **Home stats** are counted from the data today (6 treks, 7 regions, 3 countries, "4 of 5"). | They become owner-edited values seeded with today's numbers, so they no longer update on their own. The value is free text, because "4 of 5" isn't a number. |
| D11 | **Treks index lede.** Its second sentence ("Operational details are published after verification — we won't invent what we can't confirm.") reads as a notice. | Drop that sentence in the seed. The owner can add text back. |

---

## 2. Audit: what's there now

**Stack**
- Next.js 16.4.6, App Router, React 19.3, TypeScript.
- `cacheComponents: true` and `partialPrefetching: true` are on.
- Tailwind v4.3 (brand tokens in `app/globals.css` `@theme`), plus `components/journeys/journeys.css` from the Himal Journeys template.
- Zod 4 and lucide-react.
- There's no UI library: the site uses its own primitives in `components/ui/primitives.tsx` and `page-hero.tsx`.

**Where content lives now**
- `data/destinations.ts`: 7 destinations.
- `data/treks.ts`: 6 treks, all with operational fields null.
- `data/guides.ts`: 3 placeholder guides with no names.
- `data/journal.ts`: 4 posts, with bodies as arrays of paragraphs.
- Every other word is hardcoded in page files: `app/**/page.tsx`, `components/journeys/home.tsx`, `site-nav.tsx`, `site-foot.tsx`, and the root `layout.tsx` metadata.

**Enquiries**
- `/api/enquiry` validates the form with Zod plus a honeypot, then inserts into Supabase `public.enquiries` with `@supabase/supabase-js`.
- The booking form's client branch handles 503 "pending integration".

**Hosting**
- Vercel Hobby plan, project `mountainhigh/mountainhigh`.
- Production builds from the `main` branch of the private GitHub repo.

**Dead code** (imported nowhere, still holds old hardcoded copy)
- `components/sections/{hero,philosophy,final-cta,brand-intro,experiences}.tsx`
- `components/layout/{site-header,site-footer}.tsx`
- `components/ui/word-reveal.tsx`, which is the source of the repo's only lint error.
- Plan: delete all of these in Phase 2.

**Rules that change**
- PRODUCT.md says empty operational data shows "Details coming soon". Your spec reverses that: empty fields are hidden.
- The no-fabrication rule stays. I'll update PRODUCT.md to match.

---

## 3. Content inventory

Legend: **[img]** is an image. **[auto]** is derived from other content, so it isn't edited here. **[remove]** is a placeholder or developer notice that the spec removes.

### Global: root metadata, nav, footer, 404
- **Metadata defaults** (`app/layout.tsx`):
  - default title and title template `%s · Mountain High Trekking`
  - description and 10 keywords
  - OpenGraph title, description, site name and locale `en_IN`
  - Twitter title and description
  - There's no default OG image today.
- **Nav:**
  - brand "Mountain High": a Peak icon plus text, with no logo file
  - 6 links: About, Destinations, Treks, Our Guides, Journal, Contact
  - CTA "Book Your Adventure" → /booking, shown on both desktop and mobile
- **Footer:**
  - CTA band: heading "Your next story begins" with the accent "in the mountains.", a paragraph, and the button "Plan Your Adventure"
  - two tag lines: "We reply personally…" and "Explore the Untamed Trails…"
  - brand blurb
  - "Navigate" column with 7 links
  - "Destinations" column **[auto]**
  - "Reach us": "Siliguri, West Bengal, India" and support@mountainhigh.in (see D4)
  - "© 2026 Mountain High Trekking. All rights reserved."
  - "Contact details are placeholders pending verification." **[remove]**
  - legal links: Privacy, Contact
- **404:** eyebrow "Off the trail", heading, paragraph, and two buttons.

### Home `/` (`components/journeys/home.tsx`)
1. **Hero**
   - **[img]** the template's `hero.webp`, which the template README says is AI-generated (launch gate 1)
   - alt text
   - heading: "Walk these" + rotating words (ridges, forest trails, tea-garden paths, high passes) + "with the people who live here."
   - subheading paragraph
   - CTA "Plan Your Trek", with the hover label "Book Your Adventure" → /booking
2. **Featured treks**
   - pill
   - heading "A short list of" with the accent "trails we know well."
   - coverflow of featured treks **[auto from treks]**
   - its sheet shows "Coming soon" details and the note "itinerary… published once verified" **[remove]**
3. **Who we are:** pill, paragraph, and the link "Our story" → /about.
4. **How we travel** (bento)
   - toggle labels "guided trek" and "backpacking"
   - two blurbs, each with a bold closing phrase
   - two CTA labels, "Plan a Trek" and "Go Backpacking"
   - **[img]** ridgeline photo, with alt text
   - "Who walks with you" panel: 4 label/value rows
   - "Ways to be here" tile: heading, paragraph, and 3 groups (each a label plus a list of items)
5. **Stats:** 4 tiles, each a value plus a label (D10).
6. **Destinations:** pill, heading "Where" with the accent "we go.", and a lede. The cards **[auto]** show the destination image, region, name and tagline.
7. **Philosophy:** pill, heading "Travel deeper." with the accent "Leave lighter.", a lede, and 4 pillars (icon from a fixed set, title, text).
8. **Journal:** pill, heading "Field notes" with the accent "from the trail.", the 3 latest posts **[auto]**, and the link "Read the journal".

The home page has no final CTA band of its own. The site-wide one is in the footer.

### About `/about`
- **Hero:** **[img]** misty foothills, alt, eyebrow, title, accent, lede.
- **Our story:**
  - eyebrow, heading, 2 paragraphs
  - "Company details, founding dates… added once verified." **[remove]**
- **Philosophy:** **[img]** cloud-forest trail, alt, eyebrow, title, lede.
- **Why Mountain High:** eyebrow, title, and 3 items (title plus text).
- **Connection:** eyebrow, heading, 2 paragraphs.
- **Mission:** eyebrow, heading, line, and the button "Plan Your Adventure".
- **Meta:** title and description.

### Destinations index `/destinations` and the 7 detail pages
- **Index:**
  - hero **[img]** (this is the broken Darjeeling photo, D5)
  - alt, eyebrow, title, accent, lede
  - grid heading "All destinations."
  - cards **[auto]**
- **Each destination:**
  - name, region, tagline, intro
  - landscape, trekking, culture, wildlife
  - **[img]** hero and card image
  - Darjeeling and Bhutan are broken; Kalimpong and Sikkim share the same photo
- **Related treks**
  - Today this is the union of treks whose home is this destination and a manual `relatedTrekSlugs` list. For example, Kalimpong shows Neora Valley and Gorkhey, whose home destination is Neora Valley.
  - To keep the pages identical, treks get a **primary destination plus "also show on" destinations** (see the schema).
- **Text repeated on every destination page:**
  - "Introduction" and "A first word about {name}."
  - 4 section titles
  - "{name} treks" and "Related treks."
  - "Plan this one", "Interested in {name}?", a lede, and the button "Start an enquiry"
- **Meta:** name, tagline, image.

### Treks index `/treks` and the 6 detail pages
- **Index:**
  - hero **[img]**, alt, eyebrow, title, accent
  - the lede, whose second sentence reads as a notice (D11)
  - filters: destination, difficulty, duration
  - the filter options "Details to be published" and "Duration to be published" **[remove]**
  - a filter is hidden when no published trek has a value for it, so filters never lead to empty results
  - cards: image, name, location, summary; the "Details coming soon", "Altitude — coming soon" and "Season — TBC" pills **[remove: hide when empty]**
- **Each trek:**
  - name, location, summary, overview, **[img]** cover
  - 4 hero fact tiles (all "Coming soon" now, so hidden)
  - the "Operational details coming soon" box **[remove]**
  - optional sections: route, itinerary, accommodation, meals, inclusions, exclusions, preparation, safety, FAQs (all empty now)
  - sidebar: "Plan this trek", "Walk {name} with us.", copy, buttons, pills **[hide when empty]**, and a placeholder note **[remove]**
- **Meta:** "{name} Trek", summary, image.

### Guides `/guides`
- **Hero:** **[img]**, alt, eyebrow, title, accent, lede.
- **Team section:**
  - "Meet the team" and "Guide profiles."
  - a lede that talks about placeholder cards **[remove]**
  - 3 placeholder cards, each with **[img]**, role, specialisations, and the texts "to be published" / "To be verified" **[remove]**
  - guide #2's image is broken
- **Working with us band:** eyebrow, heading, paragraph, and the button "Get in touch" → /contact.
- Under the spec, all 3 guides are seeded as **drafts** because they have no names, so the whole grid and its heading are hidden until a guide is published.

### Journal `/journal` and the 4 posts
- **Index:** hero **[img]**, alt, eyebrow, title, accent, lede. The list **[auto]** shows image, category, date, title and excerpt.
- **Each post:**
  - title, category, date, **[img]** cover (no alt text today)
  - the excerpt, shown as a pull quote
  - body paragraphs
  - reading time (D6)
  - share row: "Share this story" with X, Facebook and Email
  - "Related reading" / "You might also like.", which shows posts in the same category
- **Meta:** title, excerpt, image.
- **Categories:** 7 fixed today (Trekking Guides, Himalayan Destinations, Travel Stories, Local Culture, Wildlife and Birdwatching, Responsible Tourism, Trail Discoveries).

### Contact `/contact`
- **Hero:** **[img]**, alt, eyebrow, title, accent, lede.
- **Reach us:** eyebrow, title, lede.
- **Email row:** the placeholder address plus a notice **[remove]**.
- **WhatsApp row:** only a notice **[remove; show it when a number is set]**.
- **"Based in":** the city plus the notice "Street address and office hours to be added." **[remove]**.
- **Social:** 3 icons that link to `#` **[remove; each shows when its link is set]**.
- **Button:** "Start an enquiry".
- **Map embed placeholder box:** **[remove; shows a real embed when a URL is set; otherwise that column shows the hero photo]**.

### Booking `/booking`
- **Hero:** **[img]**, alt, eyebrow, title, accent, lede.
- **How it works:** eyebrow, title, lede, and 3 steps (title plus line).
- **Backend note:** "Backend email/CRM integration is not yet configured…" **[remove in Phase 5]**.
- **Form:** labels, hints, options, the consent line, and success/error text. These stay in code, because they're form UI rather than page copy. The destination and trek dropdowns come from the database.

### Privacy `/privacy`
- **Hero:** text only (no image): eyebrow "Legal", title "Privacy", accent "Policy.", and "Last updated: 2026-11-25".
- **"On this page" contents:** built from 11 section headings, then the 11 sections (heading plus paragraphs).
- **Legal note:** "Draft text… must be reviewed by legal counsel" **[remove from the public page; becomes help text in the admin form]**.

### Image count
- 16 distinct photos (15 Unsplash plus the template hero). 3 of them return 404 (D5).
- There's no logo file and no OG image yet.
- Everything is re-hosted in Blob by the seed, except the 3 broken ones.

---

## 4. Stack, with the deviations called out

| Piece | Choice | Notes |
|---|---|---|
| Database | Neon (Vercel Marketplace), Drizzle ORM 0.45, drizzle-kit 0.31 | Driver: `@neondatabase/serverless` 1.2 through `drizzle-orm/neon-http` (see the Phase 1 changes at the top). `getDb()` creates the client lazily, with no Proxy. |
| Auth | Better Auth 1.7 (Drizzle adapter, same database) | Google OAuth plus the magic-link plugin. Email/password is disabled. Rate limiting is stored in the database. |
| Images | Vercel Blob, public store | Uploaded from the browser to Blob, with a token from `/api/admin/upload`. |
| Rich text | Tiptap 3 (`@tiptap/react` and `starter-kit`) in the admin | Stored as JSON and validated against an **allowlist** of node and mark types (`lib/rich-text/schema.ts`). On the server, `lib/rich-text/render.tsx` maps those nodes to React elements (it replaced `@tiptap/static-renderer` in Phase 2). That gives the same guarantee as sanitised HTML with no `dangerouslySetInnerHTML`. |
| Email | Resend 6 | Sends magic links and enquiry notifications. |
| Admin UI | shadcn/ui (Tailwind v4), sonner toasts, dnd-kit for reordering, react-hook-form with Zod | Lives under its own root layout and stylesheet (D7). |

**Builds need the database.**
- Cache Components requires `generateStaticParams` to return at least one slug, and public pages prerender from the database. So `next build` needs `DATABASE_URL`. Vercel builds have it, and locally you'd run `vercel env pull`.
- `getDb()` keeps imports, lint and type-check from crashing when the variable is missing. A build without it fails with one clear message instead of a stack trace.
- If a content type has nothing published, `generateStaticParams` returns a sentinel slug that resolves to a 404, so the build never fails on empty content.

---

## 5. Database schema (Drizzle, Postgres)

Shared conventions:
- `id uuid pk default gen_random_uuid()`
- `created_at` and `updated_at`
- `deleted_at` for the Trash. Lists ignore deleted rows, and anything older than 30 days is purged.
- `status`: `draft` or `published`, plus `scheduled` for journal posts.
- `sort_order int` for owner-controlled order.
- SEO fields on every page and item: `seo_title`, `seo_description`, `og_image_id → media`.

### Auth (generated by the Better Auth CLI)
- `user`, `session`, `account`, `verification`, `rate_limit`.

### Media
- `media`:
  - `id`, `url`, `pathname` (unique), `content_type`, `size`, `width`, `height`
  - `alt` (required before the image can be used)
  - `source_url` (unique; lets the seed skip images it has already imported)
  - `created_at`, `deleted_at`
- **Where images are referenced:** foreign-key columns (`*_image_id`) and the ids stored in page JSON. `findMediaUsage(id)` checks both before a delete.

### Singletons
- `site_settings`:
  - a single row: `id = 1`
  - `data jsonb`, validated by a Zod schema: business name, tagline, logo, email, phone, WhatsApp, address, office hours, map embed URL, social links, footer text and CTA band, nav labels and CTA label, 404 copy, default SEO and OG image
- `pages`:
  - `key` is the primary key: home, about, guides, contact, booking, privacy, destinations, treks, journal
  - `data jsonb`, with one Zod schema per key so each page has a fixed form
  - the SEO columns
  - every optional section has a `visible: boolean` inside `data`
  - the index pages also hold the text repeated on their detail pages ("A first word about {name}." and so on)

### Destinations
- `destinations`: `slug` (unique), `name`, `region`, `tagline`, `intro`, `landscape`, `trekking`, `culture`, `wildlife`, `hero_image_id`, `sort_order`, `status`, SEO, timestamps.
- `destination_images`: `destination_id`, `media_id`, `alt_override`, `sort_order` (the gallery).

### Treks
- `treks`:
  - `slug` (unique), `title`
  - `destination_id` (the primary destination)
  - `location_label`, `summary`, `description jsonb` (Tiptap)
  - `difficulty` enum (easy, moderate, challenging, strenuous) or null
  - `duration_days`, `max_altitude_m`, `best_months smallint[]`, `price_from_inr`, `group_size`
  - `route`, `accommodation`, `meals`, `preparation`, `safety`
  - `inclusions text[]`, `exclusions text[]`
  - `cover_image_id`, `sort_order`, `status`, SEO, timestamps
- `trek_destinations`: `trek_id`, `destination_id` ("also show on"; seeded from `relatedTrekSlugs`).
- `trek_itinerary_days`: `trek_id`, `day_number`, `title`, `description`, `distance_km numeric`, `altitude_m`, `sort_order`.
- `trek_faqs`: `trek_id`, `question`, `answer`, `sort_order`.
- `trek_images`: the gallery, the same shape as `destination_images`.
- **Featured treks:** `pages.home.data.featuredTrekIds` is an ordered list and the single source of truth. The trek form's "Featured on home page" switch adds the trek to that list or removes it.

### Guides and journal
- `guides`:
  - `name`, `role`, `photo_id`, `bio`
  - `specialisations text[]`, `experience_years`, `languages text[]`, `certifications text[]`
  - `sort_order`, `status`, timestamps
- `journal_categories`: `name` (unique), `slug` (unique), `sort_order`.
- `journal_posts`:
  - `slug` (unique), `title`, `category_id`, `excerpt`, `cover_image_id`
  - `body jsonb`, `word_count`
  - `author_name`, `published_at`, `status`, SEO, timestamps
  - Public queries show `published`, plus `scheduled` posts whose `published_at` has passed.

### Enquiries
- `enquiries`:
  - the current columns
  - `status` enum (new, contacted, closed), defaulting to `new`
  - `notes`, `updated_at`, `deleted_at`

---

## 6. Folder structure

```
proxy.ts                         cookie-only gate for /admin/:path* (no database)
drizzle.config.ts
db/
  index.ts                       getDb(): lazy Neon HTTP client and Drizzle instance
  schema/{auth,media,content,journal,enquiries}.ts
  migrations/                    drizzle-kit output (committed)
app/
  (site)/layout.tsx              public root layout: fonts, globals.css, journeys.css, nav, footer
  (site)/page.tsx, about/, destinations/, treks/, guides/, journal/, contact/, booking/, privacy/
  global-not-found.tsx           shared 404 (needed with two root layouts)
  admin/layout.tsx               admin root layout: admin.css (shadcn tokens), noindex metadata
  admin/login/page.tsx           Google button plus magic-link form
  admin/(protected)/layout.tsx   getSession() and allowlist check inside <Suspense>, sidebar shell
  admin/(protected)/page.tsx     dashboard and quick links
  admin/(protected)/{settings,pages/[key],treks,destinations,guides,journal,categories,media,enquiries,trash}/…
  api/auth/[...all]/route.ts     Better Auth
  api/admin/upload/route.ts      Blob client-upload token (requireOwner)
  api/admin/draft/route.ts       turns draft mode on or off and redirects (requireOwner)
  api/enquiry/route.ts           public form → database and Resend
  robots.ts, sitemap.ts
lib/
  auth/{auth.ts, auth-client.ts, allowlist.ts, require-owner.ts}
  content/{queries.ts, tags.ts, schemas/*.ts}      public reads ('use cache' + cacheTag) and Zod schemas
  admin/actions/*.ts             server actions, one file per content type
  rich-text/{extensions.ts, schema.ts, render.tsx} shared allowlist, Zod validation, server renderer
  media/{verify.ts, usage.ts}    file-signature check, where-used lookup
  email/{resend.ts, templates.tsx}
components/
  journeys/, sections/, ui/      public site, now fed through props from the database
  admin/                         admin shell, form fields, ImageField, SortableList, RichTextEditor
  admin/ui/                      shadcn components (components.json points here)
scripts/
  seed.ts                        idempotent import, run with `npx tsx scripts/seed.ts`
  seed-data/*.ts                 one-time snapshot of today's content (data/ is deleted after migration)
```

Public routes move into the `(site)` route group, so their URLs don't change.

---

## 7. Access control design

1. **`proxy.ts`**
   - matches `/admin/:path*`
   - skips `/admin/login`
   - if `getSessionCookie()` from `better-auth/cookies` finds no cookie, it redirects to `/admin/login`
   - it never touches the database
2. **`app/admin/(protected)/layout.tsx`**
   - calls `auth.api.getSession({ headers })`, then `isAllowedEmail()`
   - redirects to `/admin/login` if either check fails
   - this runs inside `<Suspense>`, as Cache Components requires
3. **`requireOwner()`**
   - is the first line of every admin server action and admin route handler (upload, draft)
   - when it fails, it calls `unauthorized()` (401), in both actions and route handlers
   - a test in Phase 1 calls each one without a session
4. **Allowlist enforcement in Better Auth**
   - `databaseHooks.user.create.before` returns `false` for any email not in `ADMIN_EMAILS`, so no user row is ever created for a stranger
   - `session.create.before` checks the list again, so taking an email off the list locks that person out
   - `magicLink.sendMagicLink` only sends to allowlisted emails
   - the login page always says "If this address is allowed, a link is on its way", so it doesn't reveal who's allowed
5. **Other settings**
   - `emailAndPassword: { enabled: false }`, and there's no sign-up page
   - `rateLimit: { enabled: true, storage: "database" }`, with tighter rules for `/sign-in/*`
   - `useSecureCookies`; cookies are httpOnly and SameSite=Lax
   - sessions last 7 days and refresh daily
   - sign-out button in the admin header
6. **Validation:** Zod on the server for every action. Tiptap JSON is checked against the allowlist schema before it's saved.
7. **Uploads**
   - the token route allows only jpeg, png, webp and avif, up to 10 MB
   - the browser sends a name of the form `media/{yyyy}/{uuid}.{ext}`, and the server rejects anything else
   - after the upload, `registerMedia()` (owner only) reads the file's first bytes and checks they match an allowed type; if not, the blob is deleted
   - SVG is never accepted
8. **Search engines**
   - `X-Robots-Tag: noindex, nofollow` on `/admin/:path*` and `/api/admin/:path*` (through `next.config.ts` `headers()`)
   - `Disallow: /admin` in robots.txt
   - /admin is kept out of the sitemap

---

## 8. Caching, revalidation and previews

- **Public reads:** every function in `lib/content/queries.ts` uses `'use cache'` + `cacheLife('max')` + `cacheTag(...)`.
  - Tags: `settings`, `page:<key>`, `destinations`, `treks`, `guides`, `journal`, `media`.
  - Journal lists use `cacheLife('hours')`, so scheduled posts go live within the hour.
- **Saves:** admin actions call `updateTag(...)`, which Next.js recommends for read-your-own-writes, so the owner sees the change on the next load. Route handlers use `revalidateTag(tag, 'max')`.
- **Previews:**
  - "Preview" in the admin calls `/api/admin/draft?path=…` (owner only), which turns on `draftMode()` and redirects.
  - Inside `'use cache'`, the queries read `draftMode().isEnabled`, which the docs allow, and include drafts when it's on.
  - A small banner on the preview has an "Exit preview" button.
- **Metadata:** `generateMetadata` on every page uses the item's SEO fields first, then the page's, then the site defaults.
- **Sitemap:** `sitemap.ts` is built from published rows.

---

## 9. Seed and migration

- **What it imports:** `scripts/seed.ts` reads `scripts/seed-data/` (today's content, copied out of `data/*.ts` and the page files word for word).
- **Re-running is safe:** (run it with `npm run db:seed`)
  - rows are matched by slug or key and only inserted when missing, so your edits survive
  - images are matched on `media.source_url`
  - pass `--force` to overwrite existing rows with the seed data
- **Images:** it downloads each working image once, uploads it to Blob and creates a media row with today's alt text. The 3 broken images are skipped (D5).
- **Text conversions:** trek overviews, privacy sections and journal bodies become Tiptap JSON. The word count is computed (D6).
- **Afterwards:**
  - delete `data/*.ts` and the dead components
  - remove the Unsplash, kedhar and Cloudinary `remotePatterns`
  - add `*.public.blob.vercel-storage.com`

---

## 10. Phases and test stops

1. **Database, auth and protection.** Provision Neon and Blob, then:
   - Drizzle setup and the auth tables
   - Better Auth with Google and magic link, the allowlist hooks and rate limiting
   - `proxy.ts`, the protected layout and `requireOwner()`
   - login page, empty dashboard and sign-out
   - noindex headers and robots

   **Stop: you test sign-in, rejection and redirects.**
2. **Schema, seed and public pages from the database.**
   - full content schema, migrations and the seed
   - route-group move and global-not-found
   - every public page reads from the database
   - placeholder text removed, empty fields hidden
   - dead code and `data/` deleted

   **Stop: you compare the site with production.**
3. **Admin forms:** settings, the 9 page forms, and full create/edit/delete for treks, destinations, guides and categories. Includes reordering, Trash, unsaved-changes warnings, toasts and "View on site".
4. **Media, rich text and journal:** media library, image field with drag-and-drop, the Tiptap editor with inline images, journal create/edit/delete and scheduling, and previews.
5. **Enquiries:** the form saves to Neon and emails the owner through Resend, plus the admin inbox. Then remove the backend notice and retire Supabase (with your OK).
6. **Polish:** SEO, revalidation coverage, sitemap, the owner README, the env var list and setup steps, and the final checks (logged-out redirect, a stranger rejected with no user row, 401s, a trek edit going live in seconds, and build, lint and type-check all passing).

## 11. Manual steps (only you can do these)

1. **Neon and Blob:** accept terms in the browser if the Vercel CLI asks. I run the installs.
2. **Google OAuth:**
   - In Google Cloud Console, create an OAuth client of type "Web application".
   - Add these redirect URIs:
     - `https://mountainhigh-delta.vercel.app/api/auth/callback/google`
     - `http://localhost:3000/api/auth/callback/google`
   - Paste the client ID and secret into the Vercel env vars yourself. I'll give the exact `vercel env add` commands, and I never handle the secret.
3. **Resend:** accept terms if asked. Later, add the DNS records to verify a sending domain.
