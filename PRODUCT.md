# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary audience is undecided. The business runs as an enquiry-driven operator and accepts leads from anyone who reaches the site. Two candidate audiences are visible in the current implementation (meta description, pricing cues, language), neither confirmed as primary:

- Urban Indian solo travelers and small friend groups researching Himalayan treks (Goechala, Sandakphu, Singalila, Neora Valley), comparing operators, and enquiring about dates and guides.
- International trekkers researching the Eastern Himalayas as a lesser-known alternative to the Nepal / Bhutan circuit, with a longer research cycle.

Record as open. Future positioning work must either confirm one as primary or deliberately serve both; copy and pricing framing stay neutral until that decision is made.

## Product Purpose

Marketing and enquiry site for Mountain High Trekking, a Himalayan trekking operator working the Eastern Himalayas — Darjeeling, Sikkim, Nepal, Bhutan, Neora Valley, Kalimpong, Dooars. The site exists to introduce the destinations and trails the operator runs, present the people and philosophy behind the trips, and route interested visitors into a qualified enquiry. Success is a qualified enquiry the operator can follow up on — not an instant booking.

## Positioning

Local guides from the Eastern Himalayas. The guides are from the region (Darjeeling, Sikkim, Dooars), not freelancers flown in for the season. Any trail, village, family, or seasonal window shown on the site should trace back to that lived knowledge; a neighboring operator cannot truthfully copy that claim.

## Operating Context

The site is enquiry-driven, not a booking/checkout surface:

- `/booking` presents an enquiry form, not a cart.
- `/api/enquiry` captures the lead for the operator to follow up on manually.
- Trek detail pages describe the trail and link to the enquiry flow; they do not sell a dated departure with a price.

Preserve this model unless the business explicitly decides to move to paid, dated departures.

## Capabilities and Constraints

**Capabilities present in the codebase:**

- Home with destinations / featured treks / philosophy / experiences / journal / final CTA.
- Destination index + detail pages (`/destinations`, `/destinations/[slug]`).
- Trek index + detail pages (`/treks`, `/treks/[slug]`).
- Guides page (`/guides`), journal index + post pages (`/journal`, `/journal/[slug]`), about, contact, privacy.
- Booking (enquiry) form at `/booking` backed by `/api/enquiry`.
- `sitemap.ts`, `robots.ts`, `not-found.tsx`, skip-to-content link.

**Durable constraint — operational trek data stays null until verified.** `data/treks.ts` deliberately leaves `difficulty`, `durationDays`, `maxAltitudeM`, `route`, `itinerary`, `accommodation`, `meals`, `inclusions`, `exclusions`, `preparation`, `safety`, `faqs`, `bestSeasons` as `null` or empty arrays. The UI must show a "Details coming soon" treatment for these fields rather than invented data. Mountain High will verify and publish real numbers; until then, no fabrication.

**Open:** real guide names and bios, real past-trip testimonials, real press or awards, real contact details (phone, email, address), and real trip photography. Future work must not fabricate these.

## Brand Commitments

- Name: **Mountain High Trekking**.
- Domain: `mountainhigh.in`.
- No invented testimonials, guide names, guide photos, press mentions, awards, or certifications. Anything presented as social proof must be supplied by the business before it appears on the site.
- Any contact detail shown (phone, email, address) must come from the business, not a placeholder.

## Evidence on Hand

- `data/destinations.ts` — seven destination entries with region, tagline, intro, landscape, trekking, culture, wildlife notes.
- `data/treks.ts` — trek catalog with slug, name, destination, location, summary, overview; operational fields intentionally null (see constraint above).
- `data/guides.ts`, `data/journal.ts` — structure present; content maturity to be verified against what the business can actually supply.
- Stock photography from Unsplash is used as placeholder imagery in the data files. Real trip photography from Mountain High's archives is **not yet on hand** and must not be fabricated or AI-generated.
- No testimonials, no named guides with bios, no press, no awards, no verified contact details yet.

## Product Principles

1. **Honest numbers or no numbers.** Operational trek details appear only after the operator verifies them. "Details coming soon" is a better answer than an invented one.
2. **The region speaks first.** Destinations, trails, villages, and seasonal windows are framed from local knowledge, not from generic "Himalayan adventure" category language.
3. **Enquiry, not checkout.** The site's job is to earn a trusted conversation, not close a sale on the page. Flows, CTAs, and proof are tuned to that.
4. **No fabricated proof.** Testimonials, guide bios, press, awards, photography — nothing invented. A sparse but true page beats a dressed-up false one.
5. **Primary audience is open.** Until the business names one, copy and pricing framing stay legible to both an urban Indian traveler and an international trekker.
