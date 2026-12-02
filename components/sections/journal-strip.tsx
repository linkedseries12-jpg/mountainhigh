import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatDate, isoDay } from "@/lib/content/format";
import type { PostSummary } from "@/lib/content/queries";

/** What a journal card needs. Plain data, so the client-side list can filter it. */
export type JournalCardData = {
  slug: string;
  title: string;
  excerpt: string;
  categoryId: string | null;
  category: string;
  image: string | null;
  dateISO: string;
  dateLabel: string;
};

/** Dates are formatted here, on the server, so the client never re-formats them. */
export function toJournalCard(p: PostSummary): JournalCardData {
  return {
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt ?? "",
    categoryId: p.category?.id ?? null,
    category: p.category?.name ?? "",
    image: p.cover?.url ?? null,
    dateISO: isoDay(p.publishedAt),
    dateLabel: formatDate(p.publishedAt),
  };
}

export function JournalCard({ post }: { post: JournalCardData }) {
  return (
    <article className="group flex flex-col">
      {post.image && (
        <Link
          href={`/journal/${post.slug}`}
          aria-label={post.title}
          className="relative aspect-[4/3] overflow-hidden rounded-[26px] mb-6"
        >
          <Image
            src={post.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
          />
        </Link>
      )}
      <div>
        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.08em] text-forest">
          {post.category && (
            <>
              <span>{post.category}</span>
              <span aria-hidden className="text-charcoal/40">
                ·
              </span>
            </>
          )}
          <time dateTime={post.dateISO} className="text-charcoal/60">
            {post.dateLabel}
          </time>
        </div>
        <h3 className="mt-3 font-display text-2xl leading-snug">
          <Link href={`/journal/${post.slug}`} className="hover:text-ember transition-colors">
            {post.title}
          </Link>
        </h3>
        {post.excerpt && <p className="mt-3 text-sm leading-relaxed text-charcoal/75">{post.excerpt}</p>}
        <Link
          href={`/journal/${post.slug}`}
          className="mt-4 inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.08em] text-ember hover:text-ember-dark transition-colors"
        >
          Read
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
