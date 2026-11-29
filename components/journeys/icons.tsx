// SVG icons from the Himal Journeys Template by Kedhareswer Naidu (MIT), see
// ./TEMPLATE-LICENSE.md. No client code, so server components can use them too.

export function Arrow({ dir = 1 }: { dir?: 1 | -1 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={dir < 0 ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Peak() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M2 20 9.5 7l3.6 6.2L15.5 9 22 20H2Z" />
    </svg>
  );
}

export function CircleArrow() {
  return (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="14" cy="14" r="12.5" />
      <path d="M9 14h10M15 10l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Close() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function RouteMark() {
  return (
    <svg
      viewBox="0 0 30 30"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="6" cy="22" r="2.4" />
      <path d="M8.4 22H16a4 4 0 0 0 0-8h-3a4 4 0 0 1 0-8h9" strokeDasharray="2.6 2.6" />
      <path d="m20 3 4 3-4 3" />
    </svg>
  );
}
