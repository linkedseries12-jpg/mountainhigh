# Launch Gates — Real Asset Requirements

PRODUCT.md records: operational trek details stay null until verified, and no invented testimonials, guide bios, press, awards, or photography. The site currently ships with Unsplash stock as the imagery of first impression — this gate lists what must be replaced with real Mountain High photography before launch.

**Hard rule.** Every entry below is `IMPECCABLE-ASSET-GATE` tagged inline in the source; a global search for that string returns the full launch checklist. Grep it, fix it, delete the marker.

## Gates

### 1. Hero background — `components/sections/hero.tsx` (line ~13)

- **Current**: `images.unsplash.com/photo-1464822759023-fed622ff2c3b` (generic Himalayan range).
- **Required**: A real photograph from a Mountain High trip. Ideally: a named trail, first or last light, people in frame small (a guide or trekker, not a model). The hero sells the Positioning claim ("walked with the people who live here") — a wide landscape with nobody in it says the opposite.
- **Minimum spec**: 2400px wide, horizontal, high-dynamic-range tone (hero uses a `charcoal/40→/80` gradient wash; grade photo for that).

### 2. Philosophy inline image — `components/sections/philosophy.tsx` (line ~54)

- **Current**: `images.unsplash.com/photo-1518709268805-4e9042af9f23` (generic forest path).
- **Required**: A photograph of a specific Eastern-Himalayan forest trail Mountain High actually walks. Neora Valley, Dooars edge, or Singalila. 5:4 vertical frame.
- **Why this one matters more than the others**: the Philosophy section is the one page beat that already reads as authored (four real principles, local staffing). The accompanying image is the only place the photograph has to pull its weight on its own — no gradient wash, no text overlay.

### 3. First destination (Darjeeling) hero card — `data/destinations.ts` (slug `darjeeling`, image field)

- **Current**: `images.unsplash.com/photo-1544464605-cb0c6ec0eecd` (generic tea garden).
- **Required**: A real photograph from a Mountain High Darjeeling trip. The Darjeeling card spans 2 columns × 2 rows in the Destinations grid (`destination-grid.tsx:40-54`), so it is the largest image on the homepage after the hero. It should be strong enough to stand alone.
- **Format**: tall or near-square aspect works; the grid frames it at `lg:min-h-[560px]`.

## Secondary (not blocking launch, but worth replacing in the first week)

- All other `data/destinations.ts` images (Kalimpong, Sikkim, Nepal, Bhutan, Neora Valley, Dooars).
- Trek cards (`data/treks.ts`) once operational details land per PRODUCT.md's unlock condition.
- Journal post headers (`data/journal.ts`).
- Final CTA background (`components/sections/final-cta.tsx`).

## Audit command

```
# Every remaining gate at a glance:
grep -r "IMPECCABLE-ASSET-GATE" components data app
```

Zero hits = ready to ship from the imagery side.
