import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Post } from "@/data/journal";
import {
  Container,
  LinkButton,
  Section,
  SectionTitle,
} from "@/components/ui/primitives";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function JournalCard({ post }: { post: Post }) {
  return (
    <article className="group flex flex-col">
      <Link
        href={`/journal/${post.slug}`}
        aria-label={post.title}
        className="relative aspect-[4/3] overflow-hidden rounded-[26px]"
      >
        <Image
          src={post.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
        />
      </Link>
      <div className="mt-6">
        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.08em] text-forest">
          <span>{post.category}</span>
          <span aria-hidden className="text-charcoal/40">·</span>
          <time dateTime={post.dateISO} className="text-charcoal/60">
            {formatDate(post.dateISO)}
          </time>
        </div>
        <h3 className="mt-3 font-display text-2xl leading-snug">
          <Link
            href={`/journal/${post.slug}`}
            className="hover:text-ember transition-colors"
          >
            {post.title}
          </Link>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/75">
          {post.excerpt}
        </p>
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

export function JournalStrip({ posts }: { posts: Post[] }) {
  return (
    <Section tone="bone" aria-labelledby="journal-heading">
      <Container>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <SectionTitle
            eyebrow="The journal"
            title="Field notes from the trail."
            id="journal-heading"
          />
          <div className="reveal">
            <LinkButton href="/journal" variant="ghost" withArrow>
              Read the journal
            </LinkButton>
          </div>
        </div>
        <div
          className="mt-14 grid gap-10 md:gap-8 sm:grid-cols-2 lg:grid-cols-3"
          data-stagger="90"
          data-stagger-delay="100"
        >
          {posts.map((p) => (
            <JournalCard key={p.slug} post={p} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
