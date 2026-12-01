import { Container, LinkButton } from "@/components/ui/primitives";

// The public 404, used by app/(site)/not-found.tsx (notFound() inside a page)
// and app/global-not-found.tsx (a URL that matches no route at all).
export function NotFoundContent() {
  return (
    <section className="min-h-[70vh] flex items-center bg-forest text-bone pt-32 pb-24">
      <Container>
        <p className="text-[11px] uppercase tracking-[0.08em] text-ember">
          Off the trail
        </p>
        <h1 className="mt-6 font-display text-5xl md:text-7xl max-w-3xl leading-[1.05]">
          We can&rsquo;t find that page.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-bone/80 leading-relaxed">
          The page you were looking for may have moved, or never existed. The
          way home is below.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <LinkButton href="/" variant="primary">
            Back to home
          </LinkButton>
          <LinkButton href="/destinations" variant="light">
            Browse destinations
          </LinkButton>
        </div>
      </Container>
    </section>
  );
}
