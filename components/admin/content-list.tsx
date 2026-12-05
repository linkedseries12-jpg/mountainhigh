import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { ListRow } from "@/lib/admin/data";
import { StatusBadge } from "./page-header";

/** A list of items in a fixed order (journal posts go by date). See SortableList for owner-ordered lists. */
export function ContentList({ rows, editBase }: { rows: ListRow[]; editBase: string }) {
  return (
    <ul className="divide-y rounded-xl border bg-card">
      {rows.map((row) => (
        <li key={row.id} className="relative flex items-center gap-2 py-2 pr-3 pl-4">
          <Link
            href={`${editBase}/${row.id}`}
            className="grid min-w-0 flex-1 gap-0.5 rounded-md px-1 py-1 outline-none after:absolute after:inset-0 after:content-[''] focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <span className="truncate font-medium">{row.title}</span>
            {row.subtitle && <span className="truncate text-sm text-muted-foreground">{row.subtitle}</span>}
          </Link>
          {row.status && <StatusBadge status={row.status} />}
          {row.publicPath && row.status === "published" && (
            <a
              href={row.publicPath}
              target="_blank"
              rel="noopener"
              className="relative z-10 grid size-9 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
              aria-label={`View ${row.title} on the site`}
            >
              <ExternalLink className="size-4" aria-hidden />
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
