// Display formatting for content fields. Each returns null for an empty value
// so the caller can hide the element instead of printing a placeholder.

// Dates are shown in India time, where the business is.
const TIME_ZONE = "Asia/Kolkata";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDifficulty(value: string | null): string | null {
  return value ? value[0].toUpperCase() + value.slice(1) : null;
}

export function formatDuration(days: number | null): string | null {
  return days ? `${days} days` : null;
}

export function formatAltitude(metres: number | null): string | null {
  return metres ? `${metres.toLocaleString("en-GB")} m` : null;
}

/** Best months (1–12) as ranges, e.g. [3,4,5,10,11] → "Mar–May · Oct–Nov". */
export function formatMonths(months: number[]): string | null {
  const sorted = Array.from(new Set(months.filter((m) => m >= 1 && m <= 12))).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const ranges: [number, number][] = [];
  for (const m of sorted) {
    const last = ranges[ranges.length - 1];
    if (last && m === last[1] + 1) last[1] = m;
    else ranges.push([m, m]);
  }
  return ranges
    .map(([a, b]) => (a === b ? MONTHS[a - 1] : `${MONTHS[a - 1]}–${MONTHS[b - 1]}`))
    .join(" · ");
}

export function formatDate(iso: string, month: "short" | "long" = "short"): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: TIME_ZONE });
}

/** YYYY-MM-DD in India time, for <time dateTime>. */
export function isoDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}
