"use client";

import { useMemo, useState } from "react";
import { JournalCard, type JournalCardData } from "@/components/sections/journal-strip";
import { Search } from "lucide-react";
import { clsx } from "clsx";

const ALL = "all";

export function JournalList({
  posts,
  categories,
}: {
  posts: JournalCardData[];
  categories: { id: string; name: string }[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const tabs = [{ id: ALL, name: "All" }, ...categories];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== ALL && p.categoryId !== category) return false;
      if (q && !`${p.title} ${p.excerpt}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [posts, query, category]);

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <label className="flex-1 max-w-sm relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/50"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search field notes…"
            aria-label="Search the journal"
            className="w-full rounded-2xl border border-charcoal/20 bg-bone pl-9 pr-3 py-2.5 text-base text-charcoal placeholder:text-charcoal/40 focus:border-forest focus:outline-none"
          />
        </label>
        <p className="text-sm text-charcoal/60">
          {filtered.length} of {posts.length} entries
        </p>
      </div>

      {categories.length > 0 && (
        <div role="tablist" aria-label="Filter by category" className="mt-6 flex flex-wrap gap-2">
          {tabs.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={category === c.id}
              onClick={() => setCategory(c.id)}
              className={clsx(
                "rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.08em] transition-colors",
                category === c.id
                  ? "bg-forest text-bone border-forest"
                  : "border-charcoal/20 text-charcoal/70 hover:border-forest hover:text-ember"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="mt-10 text-charcoal/60">No entries match that search yet.</p>
      ) : (
        <div className="mt-12 grid gap-10 md:gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <JournalCard key={p.slug} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}
