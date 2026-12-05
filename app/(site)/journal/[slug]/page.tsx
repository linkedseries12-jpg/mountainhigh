import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Clock, Share2 } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { Container, Section, SectionTitle } from "@/components/ui/primitives";
import { JournalCard, toJournalCard } from "@/components/sections/journal-strip";
import { formatDate, isoDay } from "@/lib/content/format";
import { SITE_URL, itemMetadata } from "@/lib/content/metadata";
import { getMediaItems, getPage, getPost, getSiteSettings, listPosts, listRelatedPosts } from "@/lib/content/queries";
import { editorialClasses, RichTextView } from "@/lib/rich-text/render";
import { readingMinutes, richTextImageIds } from "@/lib/rich-text/text";

// A build needs at least one path; with no posts published the placeholder
// slug simply renders the 404 page.
const NO_POSTS = "__none";

export async function generateStaticParams() {
  const list = await listPosts();
  return list.length ? list.map((p) => ({ slug: p.slug })) : [{ slug: NO_POSTS }];
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return itemMetadata({
    path: `/journal/${post.slug}`,
    title: post.title,
    description: post.excerpt,
    seoTitle: post.seoTitle,
    seoDescription: post.seoDescription,
    image: post.cover,
    ogImage: post.ogImage,
    article: { publishedTime: post.publishedAt },
  });
}

const shareLink = "text-sm text-charcoal/80 hover:text-ember transition-colors";

// `params` is read inside <Suspense> so the shared App Shell stays
// URL-independent and navigation stays instant; see app/treks/[slug]/page.tsx.
export default function JournalPost({ params }: PageProps<"/journal/[slug]">) {
  return (
    <Suspense fallback={<div className="hj hj-phero" aria-hidden />}>
      <JournalPostContent params={params} />
    </Suspense>
  );
}

async function JournalPostContent({ params }: Pick<PageProps<"/journal/[slug]">, "params">) {
  const { slug } = await params;
  const [post, { data: page }, { nav }] = await Promise.all([getPost(slug), getPage("journal"), getSiteSettings()]);
  if (!post) notFound();

  const [relatedPosts, photos] = await Promise.all([
    post.category ? listRelatedPosts(post.category.id, post.slug) : [],
    getMediaItems(richTextImageIds(post.body)),
  ]);
  const related = relatedPosts.map(toJournalCard);
  const d = page.detail;
  const shareUrl = `${SITE_URL}/journal/${post.slug}`;
  const category = post.category?.name;

  return (
    <>
      <PageHero
        image={post.cover?.url}
        crumbs={[{ href: "/journal", label: nav.journal || "Journal" }]}
        current={category ?? post.title}
        eyebrow={category}
        title={post.title}
        titleSize="md"
      >
        <div className="hj-phero-meta">
          <time dateTime={isoDay(post.publishedAt)}>{formatDate(post.publishedAt, "long")}</time>
          {post.wordCount > 0 && (
            <span>
              <Clock aria-hidden />
              {readingMinutes(post.wordCount)} min read
            </span>
          )}
        </div>
      </PageHero>

      <Section tone="bone">
        <Container>
          <article className="mx-auto max-w-3xl">
            {post.excerpt && (
              <p className="font-accent italic font-semibold text-xl md:text-2xl text-navy leading-relaxed tracking-[-0.02em]">
                {post.excerpt}
              </p>
            )}
            <div className="mt-10 prose-editorial">
              <RichTextView doc={post.body} classes={editorialClasses} media={photos} />
            </div>

            {d.shareLabel && (
              <div className="mt-14 flex items-center justify-between border-t border-charcoal/15 pt-6">
                <p className="text-xs uppercase tracking-[0.08em] text-charcoal/60">{d.shareLabel}</p>
                <div className="flex items-center gap-4">
                  <a
                    className={`inline-flex items-center gap-1.5 ${shareLink}`}
                    href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <Share2 className="h-4 w-4" aria-hidden />X
                  </a>
                  <a
                    className={shareLink}
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Facebook
                  </a>
                  <a
                    className={shareLink}
                    href={`mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(shareUrl)}`}
                  >
                    Email
                  </a>
                </div>
              </div>
            )}
          </article>
        </Container>
      </Section>

      {related.length > 0 && (
        <Section tone="stone">
          <Container>
            {d.relatedHeading && (
              <SectionTitle eyebrow={d.relatedEyebrow || undefined} title={d.relatedHeading} />
            )}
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
