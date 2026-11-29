# Mountain High Trekking

Production website for Mountain High Trekking — a small Himalayan trekking
company based in Siliguri, West Bengal. Built with Next.js 16 (App Router),
TypeScript and Tailwind CSS v4.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional; see below
npm run dev                  # http://localhost:3000
```

### Scripts

| Command         | What it does                       |
| --------------- | ---------------------------------- |
| `npm run dev`   | Start the dev server (Turbopack).  |
| `npm run build` | Production build.                  |
| `npm run start` | Serve the production build.        |
| `npm run lint`  | Run ESLint.                        |

## Architecture

```
app/                       Next.js App Router
  layout.tsx               Root layout (fonts, metadata, header/footer)
  page.tsx                 Homepage (10 sections)
  about/
  destinations/
    page.tsx
    [slug]/page.tsx        Dynamic destination detail
  treks/
    page.tsx               Searchable catalog
    [slug]/page.tsx        Dynamic trek detail
  guides/
  journal/
    page.tsx
    [slug]/page.tsx
  booking/                 Enquiry form
  contact/
  privacy/
  api/enquiry/route.ts     POST handler (Zod-validated)
  sitemap.ts
  robots.ts
  not-found.tsx

components/
  layout/                  SiteHeader, SiteFooter
  sections/                Page sections (hero, grids, forms, etc.)
  ui/                      Primitives (Container, Section, Button, …)

data/
  destinations.ts          7 destinations
  treks.ts                 6 treks (operational details intentionally null
                           until verified)
  guides.ts                Placeholder profiles
  journal.ts               4 sample posts

lib/
  validation.ts            Shared Zod schema for the enquiry form
```

### Design system

Brand tokens live in `app/globals.css` under Tailwind v4's `@theme` block —
use utilities like `bg-forest`, `text-ember`, `border-stone`. Typography is
loaded via `next/font` (Inter for body, Fraunces for display).

### Data-driven content

All destinations, treks, guides and posts are plain TypeScript in `data/`.
Add a new destination? Add an object to `destinations` and the destinations
index, detail page, nav/footer links, sitemap and related-treks all update
automatically.

## Environment variables

See `.env.example`. The site runs without any of them, but the enquiry form
needs one of the following to actually deliver an enquiry:

- **Supabase** (connected): `SUPABASE_URL` + `SUPABASE_SECRET_KEY`, provisioned
  through the Vercel Marketplace. Every enquiry is saved to `public.enquiries`
  (see `supabase/migrations`); read them in the Supabase dashboard, opened from
  the Vercel project's Storage tab. Run `npx vercel env pull .env.local` to get
  the variables locally.
- `ENQUIRY_WEBHOOK_URL` — any HTTPS endpoint accepting a JSON POST.
- `ENQUIRY_EMAIL_API_KEY` — reserved for a future transactional-email
  provider. **Note:** the provider call still needs to be wired into
  `app/api/enquiry/route.ts`.

Without any of them, `/api/enquiry` returns `503 { pendingIntegration: true }`
and the UI tells the user that delivery is being set up — no fake confirmations.

Photos: `next.config.ts` allows images from Cloudinary (`res.cloudinary.com/trqe8zmb`).
Upload real trip photos there and paste their delivery URLs into `/data`.

## Deployment

The Vercel project is `mountainhigh/mountainhigh` (team `mountainhigh`). With the
GitHub repo connected, every push to `main` deploys to production and every
other branch gets a preview. From the CLI:

```bash
npx vercel          # preview
npx vercel --prod   # production
```

## Remaining integrations

1. **Enquiry notifications** — enquiries are saved in Supabase, but nobody is
   notified yet. Add an email (Resend / Postmark) or `ENQUIRY_WEBHOOK_URL` so
   new enquiries reach someone's inbox.
2. **Contact details** — email, WhatsApp number, business address and social
   links are placeholders. Replace in `components/layout/site-footer.tsx` and
   `app/contact/page.tsx`.
3. **Guide profiles** — `data/guides.ts` entries are intentionally anonymous
   placeholders. Add real names, bios and consented photographs.
4. **Trek operational details** — difficulty, duration, altitude, itinerary,
   prices are `null`/empty by design. Populate them in `data/treks.ts` after
   verification; the UI will switch from "coming soon" to the live value
   automatically.
5. **Analytics & cookies** — add your tool of choice, then update
   `app/privacy/page.tsx` accordingly.
6. **Map embed** — swap the placeholder on `/contact` for a real Google Maps
   embed once the registered business address is confirmed.
7. **Legal review** — the privacy policy is a draft and must be reviewed by
   legal counsel before publication.
