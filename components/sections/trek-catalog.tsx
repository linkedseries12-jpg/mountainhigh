"use client";

import { useMemo, useState } from "react";
import { TrekCard, type TrekCardData } from "@/components/sections/trek-grid";
import { Search } from "lucide-react";
import { clsx } from "clsx";

const DIFFICULTIES: { value: string; label: string }[] = [
  { value: "all", label: "Any difficulty" },
  { value: "easy", label: "Easy" },
  { value: "moderate", label: "Moderate" },
  { value: "challenging", label: "Challenging" },
  { value: "strenuous", label: "Strenuous" },
];

const DURATIONS = [
  { value: "all", label: "Any duration" },
  { value: "short", label: "1–4 days" },
  { value: "medium", label: "5–8 days" },
  { value: "long", label: "9+ days" },
];

// The search box takes up whatever width the hidden filters leave.
const SEARCH_SPAN: Record<number, string> = {
  4: "md:col-span-4",
  6: "md:col-span-6",
  7: "md:col-span-7",
  9: "md:col-span-9",
};

export function TrekCatalog({
  treks,
  destinations,
}: {
  treks: TrekCardData[];
  destinations: { slug: string; name: string }[];
}) {
  const [query, setQuery] = useState("");
  const [destination, setDestination] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [duration, setDuration] = useState("all");

  // A filter only shows once at least one trek has that detail.
  const hasDifficulty = treks.some((t) => t.difficulty);
  const hasDuration = treks.some((t) => t.durationDays);
  const searchSpan = 4 + (hasDifficulty ? 0 : 3) + (hasDuration ? 0 : 2);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return treks.filter((t) => {
      if (q && !`${t.name} ${t.location} ${t.summary}`.toLowerCase().includes(q)) return false;
      if (destination !== "all" && t.destinationSlug !== destination) return false;
      if (difficulty !== "all" && t.difficulty !== difficulty) return false;
      if (duration !== "all") {
        const days = t.durationDays;
        if (!days) return false;
        if (duration === "short" && days > 4) return false;
        if (duration === "medium" && (days < 5 || days > 8)) return false;
        if (duration === "long" && days < 9) return false;
      }
      return true;
    });
  }, [treks, query, destination, difficulty, duration]);

  return (
    <div>
      <div className="rounded-[26px] border border-charcoal/15 bg-bone p-5 md:p-6">
        <div className="grid gap-4 md:grid-cols-12 items-end">
          <label
            className={clsx(
              "flex flex-col gap-2 text-xs uppercase tracking-[0.08em] text-charcoal/70",
              SEARCH_SPAN[searchSpan]
            )}
          >
            Search
            <span className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/50"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Trek name, location…"
                className="w-full rounded-2xl border border-charcoal/20 bg-bone pl-9 pr-3 py-2.5 text-base normal-case tracking-normal text-charcoal placeholder:text-charcoal/40 focus:border-forest focus:outline-none"
              />
            </span>
          </label>

          <Select
            label="Destination"
            value={destination}
            onChange={setDestination}
            className="md:col-span-3"
            options={[{ value: "all", label: "All destinations" }, ...destinations.map((d) => ({ value: d.slug, label: d.name }))]}
          />
          {hasDifficulty && (
            <Select
              label="Difficulty"
              value={difficulty}
              onChange={setDifficulty}
              className="md:col-span-3"
              options={DIFFICULTIES}
            />
          )}
          {hasDuration && (
            <Select label="Duration" value={duration} onChange={setDuration} className="md:col-span-2" options={DURATIONS} />
          )}
        </div>
      </div>

      <p className="mt-6 text-sm text-charcoal/60">
        Showing {filtered.length} of {treks.length} treks
      </p>

      {filtered.length === 0 ? (
        <p className="mt-10 text-charcoal/60">No treks match these filters yet. Try widening your search.</p>
      ) : (
        <div className="mt-6 grid gap-6 md:gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
            <TrekCard key={t.slug} trek={t} />
          ))}
        </div>
      )}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <label className={clsx("flex flex-col gap-2 text-xs uppercase tracking-[0.08em] text-charcoal/70", className)}>
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-2xl border border-charcoal/20 bg-bone px-3 py-2.5 text-base normal-case tracking-normal text-charcoal focus:border-forest focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
