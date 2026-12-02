import { Container, LinkButton } from "@/components/ui/primitives";
import { getSiteSettings } from "@/lib/content/queries";

// The public 404, used by app/(site)/not-found.tsx (notFound() inside a page)
// and app/global-not-found.tsx (a URL that matches no route at all). Its copy
// lives in the site settings.
export async function NotFoundContent() {
  const { notFound: copy } = await getSiteSettings();
  return (
    <section className="min-h-[70vh] flex items-center bg-forest text-bone pt-32 pb-24">
      <Container>
        {copy.eyebrow && <p className="text-[11px] uppercase tracking-[0.08em] text-ember">{copy.eyebrow}</p>}
        {copy.heading && (
          <h1 className="mt-6 font-display text-5xl md:text-7xl max-w-3xl leading-[1.05]">{copy.heading}</h1>
        )}
        {copy.text && <p className="mt-6 max-w-xl text-lg text-bone/80 leading-relaxed">{copy.text}</p>}
        <div className="mt-10 flex flex-wrap gap-4">
          <LinkButton href="/" variant="primary">
            {copy.homeButton || "Home"}
          </LinkButton>
          {copy.destinationsButton && (
            <LinkButton href="/destinations" variant="light">
              {copy.destinationsButton}
            </LinkButton>
          )}
        </div>
      </Container>
    </section>
  );
}
