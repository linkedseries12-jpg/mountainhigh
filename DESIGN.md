---
name: Mountain High Trekking
description: A bright, airy travel system built on the Himal Journeys template — white paper, ink type, tight Inter Tight headlines that end in a Playfair italic phrase, soft pills, 26–30px rounded tiles, glass over photography, and one blue accent.
colors:
  forest: "#0e1422"
  forest-dark: "#0a0f1a"
  navy: "#1b2236"
  charcoal: "#0f141c"
  bone: "#ffffff"
  stone: "#e9ebef"
  soft: "#f2f3f5"
  card: "#f3f4f6"
  line: "#e7e8eb"
  sage: "#6b717c"
  ember: "#2f6bff"
  ember-dark: "#1f54e0"
  accent-on-dark: "#b9c8ff"
  danger: "#d92d20"
  danger-dark: "#b42318"
typography:
  display:
    fontFamily: "Inter Tight, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(38px, 4.75vw, 70px)"
    fontWeight: 500
    lineHeight: 1.07
    letterSpacing: "-0.045em"
  page-title:
    fontFamily: "Inter Tight, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(40px, 5.6vw, 84px)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Inter Tight, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(36px, 4.8vw, 68px)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.045em"
  title:
    fontFamily: "Inter Tight, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  accent:
    fontFamily: "Playfair Display, Georgia, serif"
    fontStyle: "italic"
    fontWeight: 600
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter Tight, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Inter Tight, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.625rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.08em"
rounded:
  field: "16px"
  card: "26px"
  tile: "30px"
  full: "9999px"
spacing:
  xs: "0.5rem"
  sm: "1rem"
  md: "1.5rem"
  lg: "2.5rem"
  xl: "5rem"
  2xl: "7rem"
components:
  button-primary:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.bone}"
    rounded: "{rounded.full}"
    height: "48px"
    padding: "0 1.5rem"
  button-primary-hover:
    backgroundColor: "{colors.ember-dark}"
  button-secondary:
    backgroundColor: "{colors.charcoal}"
    textColor: "{colors.bone}"
    rounded: "{rounded.full}"
    height: "48px"
    padding: "0 1.5rem"
  button-secondary-hover:
    backgroundColor: "{colors.ember}"
  button-ghost:
    textColor: "{colors.charcoal}"
    border: "inset 0 0 0 1.6px {colors.charcoal}"
    rounded: "{rounded.full}"
  button-ghost-hover:
    backgroundColor: "{colors.charcoal}"
    textColor: "{colors.bone}"
  button-light:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.full}"
  section-pill:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.charcoal}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: "36px–50px"
    padding: "0 1.5rem–2.75rem"
  chip:
    backgroundColor: "{colors.stone}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.full}"
    padding: "0.375rem 0.875rem"
  card:
    backgroundColor: "{colors.bone}"
    rounded: "{rounded.card}"
  tile:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.tile}"
    padding: "26px"
  panel-dark:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.bone}"
    rounded: "{rounded.tile}"
  input:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.field}"
    padding: "0.75rem 1rem"
  input-error:
    borderColor: "{colors.danger}"
    helperTextColor: "{colors.danger}"
  alert-error:
    backgroundColor: "{colors.danger} at 6%"
    borderColor: "{colors.danger} at 30%"
    textColor: "{colors.danger-dark}"
    rounded: "{rounded.card}"
---

# Design System: Mountain High Trekking

## Overview

**Creative North Star: "Above the Clouds"**

The site is built on the **Himal Journeys** template by Kedhareswer Naidu (MIT; notice in `components/journeys/TEMPLATE-LICENSE.md`). The template supplies the layout, styling and motion; every word, number and trek is Mountain High's own. The system is bright and airy rather than editorial: white paper, near-black ink, one blue accent, and photography that does the emotional work.

Type is a single family, **Inter Tight**, set tight and medium-weight at display sizes. Almost every headline ends in a phrase set in **Playfair Display italic**. That accent is the system's voice ("Walk these *ridges*", "Where *we go.*", "The trails *we walk.*"). Everything that is a label is a soft rounded pill. Everything that holds content is a rounded tile (26–30px). Anything sitting on a photograph is frosted glass.

Motion is a large part of the template. Text rises in out of a blur, the hero photo settles from a slow zoom and parallaxes, the nav morphs from a bar into a floating pill, and interactive pieces (coverflow, nav ink pill, switch knob) move on damped springs. All of it collapses to an instant under `prefers-reduced-motion`, except the hero's morphing phrase, which keeps changing but only fades in.

**Key Characteristics:**
- White paper, ink type, one blue accent (`#2f6bff`); deep navy (`#0e1422`) for dark tiles and the footer.
- Inter Tight everywhere, with a Playfair Display italic accent closing most headlines.
- Soft pill labels open every section; pill buttons; 26px cards, 30px tiles and panels, 16px fields.
- Glass (translucent white with an inset hairline and backdrop blur) on photographs.
- Blur-in entrances, spring-driven interaction, reduced-motion respected throughout.
- Honest absence: unverified trek details read "Coming soon", never an invented number.

## Colors

The template's palette, mapped onto the site's existing token names so the markup's utilities (`bg-forest`, `text-ember`, `text-charcoal`…) carry it. The names are historical; the values are what matter.

### Primary
- **Ink** (`charcoal`, `#0f141c`): All body and heading type on white, the secondary button, the ghost button ring, the compact nav's ink pill.
- **Paper** (`bone`, `#ffffff`): Page background, type on dark surfaces, cards, form fields.

### Accent
- **Blue** (`ember`, `#2f6bff`): The only chromatic accent. Primary buttons, the hover fill of ink buttons, the bento switch when on, the dot bars, the focus ring, text selection.
- **Blue Deep** (`ember-dark`, `#1f54e0`): Hover state of the blue primary button; text on low-opacity blue chips.

### Dark
- **Navy Night** (`forest`, `#0e1422`): Dark tiles and inset panels, the footer, the plain (photo-less) page hero.
- **Navy Night Deep** (`forest-dark`, `#0a0f1a`): Reserved for depth inside dark panels.
- **Navy Accent** (`navy`, `#1b2236`): Colour of the Playfair accent phrase inside headings on white.
- **Periwinkle** (`#b9c8ff`): The accent phrase on dark (footer headline, light-tone section titles).

### Neutral
- **Soft** (`#f2f3f5`): Section pills, inset grey panels (`stone/60`), the sheet's fact tiles.
- **Card** (`#f3f4f6`): Bento stat tile, philosophy cards.
- **Stone** (`#e9ebef`): Chips (`stone/70`), muted container fills (`stone/40`).
- **Line** (`#e7e8eb`): Hairlines inside the trek sheet.
- **Mute** (`sage`, `#6b717c`): Secondary text, ledes, stat labels. The template's `#8b919b`, darkened to pass 4.5:1 on white.
- **Prose** (`#3b414c`): Long-form paragraph colour (`.prose-editorial`).

### Error
- **Danger** (`danger`, `#d92d20`, 4.8:1 on white): The error state only: a field's border and the message under it, and the consent error on the booking form.
- **Danger Deep** (`danger-dark`, `#b42318`, 6.6:1 on white): Text and icon in the failed-submit alert, which sits on Danger at 6% with a Danger-at-30% hairline.

### Named Rules

**The One Blue Rule.** Blue is the only chromatic accent in the interface. It marks action and interactive state: a primary button, a hover, a switch that is on, a focus ring, a required-field asterisk. It never colours body copy, headings, borders-as-decoration or large background areas. Photography supplies every other colour. Danger red is not an accent: it appears only when something has gone wrong.

**The Ink-Not-Black Rule.** Type and dark fills are ink (`#0f141c`) or navy night (`#0e1422`), never pure black.

## Typography

**Sans:** Inter Tight (variable, `--font-hj-sans` via `next/font`), used for display, body and labels alike.
**Accent:** Playfair Display, italic 600 only (`--font-hj-serif`). Never upright, never for running text.

**Character:** Tight, confident, contemporary. Large sizes run at weight 500 with heavy negative tracking (−0.045 to −0.05em); the Playfair italic arrives at the end of the line, where the voice softens.

### Hierarchy
- **Display** (500, `clamp(38px, 4.75vw, 70px)`, lh 1.07, −0.045em): Home hero H1 only. Centred, two lines, with a morphing Playfair phrase ("Walk these *ridges / forest trails / tea-garden paths / high passes*").
- **Page title** (500, `clamp(40px, 5.6vw, 84px)`, lh 1.05, −0.045em; `md` size `clamp(34px, 4.4vw, 64px)` for long journal titles): Inner-page hero H1 in `PageHero`, centred, balanced wrap.
- **Headline** (500, `clamp(36px, 4.8vw, 68px)`, lh 1.06, −0.045em): Inner-page section H2 (`SectionTitle`). The home page runs larger and centred, at `clamp(40px, 6vw, 88px)`, −0.05em.
- **Title** (600, 22–28px, −0.03em): Card and tile H3s: trek cards, destination tiles, philosophy cards, journal posts.
- **Body** (400, 15–17px, lh 1.45–1.6): Ledes and card copy in Mute; `.prose-editorial` paragraphs at 17px / 1.7 in Prose.
- **Label** (600, 10px, uppercase, 0.08em): Section pills, hero glass labels, fact-tile headings, form-field labels (12px). Breadcrumbs and chips are sentence case at 11.5–13px.

### Named Rules

**The Accent Phrase Rule.** A headline is tight Inter Tight that closes on a Playfair Display italic phrase, coloured Navy Accent on white and Periwinkle on dark. One accent per heading, always the closing words, never a single letter or a word in the middle. In markup: `SectionTitle accent="…"`, `PageHero accent="…"`, or an `<em>` / `.italic` inside any heading (styled in `app/globals.css`).

**The One Family Rule.** Inter Tight does every job; Playfair appears only as the italic accent. No third face.

## Layout

**Home page** (`components/journeys/home.tsx`): Full-bleed sections with 20px side padding (14px below 860px), section heads centred (pill → headline → lede). Order: 100svh hero, featured-treks coverflow, "Who we are" ink-in paragraph (two-column: pill left, copy right), bento of three tiles, rolling stats, destinations bento (6-column grid read as 2 / 3 / 2 tiles), philosophy (4 cards, 2 below 1100px), journal (3 cards).

**Inner pages:** `Container` is `max-w-7xl` with `px-5 md:px-10`; `Section` is `py-20 md:py-28`. Every page opens with `PageHero` (photo or plain navy, centred). White sections run full width. Tinted sections (`tone="forest" | "charcoal" | "stone"`) are inset rounded panels: `mx-3 my-4 md:mx-5 md:my-6 rounded-[30px]`.

**Breakpoints:** 1100px (nav folds into the menu; philosophy and footer columns go to two), 860px (everything stacks; coverflow cards shrink and neighbours peek; stats become 2 × 2; sheet goes full-screen with the photo on top), 520px (footer columns go to one).

**Imagery:** Heroes are full-bleed `object-cover` with the template tint, a blue-to-night gradient (`.hj-hero-tint` on home, a darker `.hj-phero-tint` on inner pages because their photos vary). Content imagery sits in rounded tiles with a bottom gradient for text contrast.

## Elevation & Depth

Depth is soft, wide and low-contrast: long negative-spread shadows that read as lift rather than outline, plus glass over photography.

### Shadow Vocabulary
- **card** (`0 26px 50px -24px rgba(15,20,40,.55)`; centred card `0 44px 70px -26px rgba(15,20,40,.6)`): Coverflow trek cards.
- **cta** (`0 18px 40px -18px rgba(0,0,0,.6)`, hover `0 26px 50px -20px rgba(0,0,0,.7)`): White pill buttons on photographs or navy.
- **button-blue** (`0 18px 40px -22px rgba(47,107,255,.7)`): Blue primary button.
- **nav-pill** (`0 12px 40px -18px rgba(15,20,40,.35)` + `inset 0 0 0 1px rgba(15,20,40,.06)`): The compact floating nav.
- **overlay** (`0 30px 60px -28px rgba(15,20,40,.45)`): Mobile menu dropdown.
- **sheet** (`0 50px 100px -30px rgba(0,0,0,.6)`): The trek detail sheet over its blurred veil.

### Named Rules

**The Glass-on-Photo Rule.** Anything laid over a photograph (hero labels, breadcrumbs' chips, fact tiles, the "Who walks with you" panel, the nav over a hero) is glass: `rgba(255,255,255,.12–.3)` fill, `inset 0 0 0 1px rgba(255,255,255,.22–.35)` hairline, `backdrop-filter: blur(8–16px)`. Never a solid fill on a photo.

## Shapes

Four radii, each with one job: **pill** (`9999px`) for labels, chips and buttons; **field** (16px) for inputs and buttons inside cards; **card** (26px) for cards, image frames and notice boxes; **tile** (30px) for bento tiles, destination tiles, philosophy cards and inset section panels. Borders are rare and hairline (`charcoal/10–20` on white, inset white hairlines on glass).

**The Inset-Panel Rule.** Colour never runs edge to edge except in heroes and the footer. A tinted section is a panel inset from the viewport edge with 30px corners, so it reads as one of the template's tiles.

## Components

### Navigation (`components/journeys/site-nav.tsx`)
- Fixed. Over each page's opening section it is a transparent full-width bar with white type; once that section scrolls past, it morphs (700ms) into a floating glass pill, max 1120px wide, 14px from the top.
- An ink pill rides behind the links on two springs (leading edge darts, trailing edge catches up) and clips an inverted copy of the labels, so text flips colour mid-letter. Over the hero it follows the pointer; as a pill it marks the current page.
- Right side: "Book Your Adventure" with a circle-arrow that rotates on hover. Below 1100px the links fold into a menu button whose lines cross, opening a glass dropdown.

### Hero CTA
White 66px pill with a rolling label (the second label rolls up on hover) and a dark arrow dot that scales in at the right.

### Buttons (`LinkButton` / `Button`)
- **Shape:** Pill, sentence case, Inter Tight 500, 48px (`md`, 15px text) or 56px (`lg`, 16px text). Lifts 2px on hover; the arrow nudges right.
- **Primary:** Blue fill, white text, hover Blue Deep. Reads on white and on navy panels.
- **Secondary:** Ink fill, white text, hover Blue. For light surfaces.
- **Ghost:** 1.6px inset ink ring, ink text; hover inverts to an ink fill.
- **Light:** White fill, ink text, deep shadow. For dark surfaces and photographs.

### Section Pill (`Eyebrow`)
`h-9 px-6 rounded-full`, 10px uppercase 600 at 0.08em. Its fill is 7% of the surrounding text colour, so it is soft grey on white and translucent white on navy without a variant. On photographs it becomes the glass `.hj-phero-eyebrow`.

### Chips (`Pill`)
Pill, 11.5px sentence case, `px-3.5 py-1.5`. Tones: `neutral` (stone/70), `sage` (ink at 6%), `ember` (blue at 10%, Blue Deep text), `dark` (ink, white text). On photographs, chips are glass (`.hj-chips`, `.hj-phero-meta`).

### Page Hero (`components/ui/page-hero.tsx`)
Photo (or plain navy with a blue glow), darker template tint, centred stack: optional breadcrumbs, glass label, page title with optional accent, lede, and an optional extra row (glass fact tiles on trek pages, meta chips on journal posts). Each line rises in out of a blur on a stagger.

### Trek Coverflow and Sheet (`components/journeys/coverflow.tsx`)
Six featured treks on a curved 3D coverflow driven by a damped spring: drag, flick, arrow keys or the round buttons; loops both ways; autoplays every 4.8s, pausing on hover, while dragging, off-screen or with a sheet open. Card: photo with a blurred lower half, name, destination badge, summary, location and duration chips, white "Explore" button. Explore grows the card from its exact rectangle into a two-pane sheet (photo left, details right; stacked under 860px) with four fact tiles and actions "Plan this trek" and "Trek details". Esc or the veil shrinks it back.

### Bento Tiles
- **Dark tile:** route icon, a guided-trek / backpacking switch whose knob stretches as it travels, copy that blurs between the two offers, and a full-width button whose label rolls with the switch.
- **Photo tile:** "Who walks with you" glass pill that morphs into a panel of four facts.
- **Stat tile:** rolling counter, label, lede and dot bars that pop in proportionally.

### Rolling Counters
Every digit is a column that spins past 0–9 once and lands (1.8s, staggered 110ms per digit). Screen readers get the plain value.

### Tiles and Cards
Destination tiles (photo, glass region chip, name, tagline, an arrow disc that scales in on hover), philosophy cards (card grey, navy icon, title pushed to the bottom), journal cards (26px image frame that scales 1.05 on hover, meta line, title, excerpt), and inner-page cards at 26px with hairline borders.

### Inputs / Fields
White fill, 16px radius, `charcoal/20` hairline; focus moves the border to navy night. Labels are 12px uppercase at 0.08em in `charcoal/70`; the required asterisk is the accent blue. In error, the border turns Danger and a 12px Danger message sits 6px below. A failed submission shows a 26px alert: Danger at 6%, Danger-at-30% hairline, Danger Deep text and icon, `role="alert"`.

### Footer (`components/journeys/site-foot.tsx`)
Navy night. A closing strip ("Your next story begins *in the mountains.*", white pill CTA, reply-time note), then brand and blurb, Navigate, Destinations and Reach-us columns, then the legal line.

## Motion

- **Easing:** `cubic-bezier(.2,.8,.2,1)` for the template's transitions; inner-page `.reveal` blocks use `cubic-bezier(.22,1,.36,1)` over 900ms, played with the Web Animations API by `components/ui/reveal-script.tsx` so server markup is never edited before hydration.
- **Entrances:** rise 34px out of a 6px blur (`[data-rv]`, 0.9–1.1s, staggered with `--rd`); headline words rise out of a 10px blur (`.hj-rise`, 1.1s); the hero photo settles from 1.14× (2.4s) and parallaxes on scroll.
- **Springs:** coverflow (k 120, c 21), nav ink pill (leading 420/34, trailing 150/17), switch knob stretch.
- **Loops:** the hero accent word cycles every 3.4s; the coverflow autoplays every 4.8s. Both stop off-screen and in hidden tabs.
- **Reduced motion:** every animation and transition collapses to 1ms, autoplay and phrase cycling stop, springs snap, reveals show at rest.

## Do's and Don'ts

### Do:
- **Do** close headlines with a Playfair italic phrase, one per heading. **The Accent Phrase Rule.**
- **Do** open sections with a soft pill label, then headline, then lede.
- **Do** keep blue for action and state only. **The One Blue Rule.**
- **Do** put glass, not solid fills, on photographs. **The Glass-on-Photo Rule.**
- **Do** draw tinted sections as inset 30px panels. **The Inset-Panel Rule.**
- **Do** use the four radii for their jobs: pill for labels and buttons, 16px for fields, 26px for cards, 30px for tiles and panels.
- **Do** give every animation a reduced-motion path, and run scroll-linked work off `requestAnimationFrame`.
- **Do** derive numbers from the data or the site's own copy (the home stats count treks, regions and countries).

### Don't:
- **Don't** use Playfair upright, for body text, or more than once in a heading.
- **Don't** add a second accent colour or colour type blue. Danger red is for error states only, never for emphasis or decoration, and errors never borrow the blue.
- **Don't** run colour bands edge to edge outside the heroes and the footer.
- **Don't** set long text in uppercase or use the old wide tracking (0.18–0.3em). Labels stop at 0.08em.
- **Don't** edit server-rendered markup before hydration (class toggles, inline styles). Animate with `element.animate()` or after the component's own effect.
- **Don't** fabricate numbers. Operational trek details (difficulty, altitude, duration, season, itinerary) stay "Coming soon" until the operator supplies real values. The coverflow, sheet and fact tiles are designed to show that honest absence.
- **Don't** treat the template's photos as real trip photography. The home hero is the template's AI-generated image and must be replaced before launch (`.impeccable/launch-gates.md`).
