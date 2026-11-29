import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/ui/page-hero";
import { notFound } from "next/navigation";
import {
  Container,
  Section,
  SectionTitle,
} from "@/components/ui/primitives";
import { JournalCard } from "@/components/sections/journal-strip";
import { posts, getPost, getRelatedPosts } from "@/data/journal";
import { Clock, Share2 } from "lucide-react";

export async function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.dateISO,
      images: [post.image],
    },
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// `params` is read inside <Suspense> so the shared App Shell stays
// URL-independent and navigation stays instant; see app/treks/[slug]/page.tsx.
export default function JournalPost({ params }: PageProps<"/journal/[slug]">) {
  return (
    <Suspense fallback={<div className="hj hj-phero" aria-hidden />}>
      <JournalPostContent params={params} />
    </Suspense>
  );
}

async function JournalPostContent({
  params,
}: Pick<PageProps<"/journal/[slug]">, "params">) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const related = getRelatedPosts(post.slug);
  const shareUrl = `https://mountainhigh.in/journal/${post.slug}`;

  return (
    <>
      <PageHero
        image={post.image}
        crumbs={[{ href: "/journal", label: "Journal" }]}
        current={post.category}
        eyebrow={post.category}
        title={post.title}
        titleSize="md"
      >
        <div className="hj-phero-meta">
          <time dateTime={post.dateISO}>{formatDate(post.dateISO)}</time>
          <span>
            <Clock aria-hidden />
            {post.readingMinutes} min read
          </span>
        </div>
      </PageHero>

      <Section tone="bone">
        <Container>
          <article className="mx-auto max-w-3xl">
            <p className="font-accent italic font-semibold text-xl md:text-2xl text-navy leading-relaxed tracking-[-0.02em]">
              {post.excerpt}
            </p>
            <div className="mt-10 prose-editorial">
              {post.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-14 flex items-center justify-between border-t border-charcoal/15 pt-6">
              <p className="text-xs uppercase tracking-[0.08em] text-charcoal/60">
                Share this story
              </p>
              <div className="flex items-center gap-4">
                <a
                  className="inline-flex items-center gap-1.5 text-sm text-charcoal/80 hover:text-ember transition-colors"
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                    shareUrl
                  )}&text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Share2 className="h-4 w-4" aria-hidden />
                  X
                </a>
                <a
                  className="text-sm text-charcoal/80 hover:text-ember transition-colors"
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                    shareUrl
                  )}`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Facebook
                </a>
                <a
                  className="text-sm text-charcoal/80 hover:text-ember transition-colors"
                  href={`mailto:?subject=${encodeURIComponent(
                    post.title
                  )}&body=${encodeURIComponent(shareUrl)}`}
                >
                  Email
                </a>
              </div>
            </div>
          </article>
        </Container>
      </Section>

      {related.length > 0 && (
        <Section tone="stone">
          <Container>
            <SectionTitle
              eyebrow="Related reading"
              title="You might also like."
            />
            <div className="mt-14 grid gap-10 md:gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <JournalCard key={p.slug} post={p} />
              ))}
            </div>
          </Container>
        </Section>
      )}
    </>
  );
}
