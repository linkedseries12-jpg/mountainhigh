# Critique ignore list

Entries here are dropped silently from `/impeccable critique` and `/impeccable detect` findings. Add a line only when the underlying choice is deliberate and documented in DESIGN.md or PRODUCT.md. Reason is required so future readers (and future design-system drift) can audit.

Format:

- `<rule-id>: <value or path>` — Reason

## Deliberate per DESIGN.md's Label role and chips (Himal Journeys system, 2026-11-27)

The frontmatter ramp lists one label step (10px); the small sizes around it are documented in the Typography prose (`### Hierarchy`, Label and Body) and in Components (Section Pill, Chips, Inputs / Fields, Page Hero).

- `design-system-font-size: 10px` — Documented label size (section pills, glass hero labels, fact-tile headings, stat-card heading).
- `design-system-font-size: 11.5px` — Documented chip size (`Pill`, coverflow chips, destination region chip).
- `design-system-font-size: 12px` — Documented form-field label and meta-line size (booking form labels, journal meta, nav CTA, bars).
- `design-system-font-size: 13px` — Documented breadcrumb and small-meta size (page-hero breadcrumbs, stat labels, bento switch copy).

The old entries (11–13px tracked labels, the 2.6rem Display floor) were removed with the forest/ember system they documented.
