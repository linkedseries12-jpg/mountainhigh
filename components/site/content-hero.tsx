import type { ComponentProps } from "react";
import { PageHero } from "@/components/ui/page-hero";
import { getMediaItems } from "@/lib/content/queries";

// An inner page's opening band, filled from the page's "hero" fields. The photo
// comes from the media library; an empty field is left out, and with no photo
// the band is plain navy.

type HeroFields = { imageId: string | null; eyebrow: string; title: string; accent: string; lede: string };

export async function ContentHero({
  hero,
  ...rest
}: { hero: HeroFields } & Pick<ComponentProps<typeof PageHero>, "crumbs" | "current" | "titleSize" | "children">) {
  const media = await getMediaItems([hero.imageId]);
  const image = hero.imageId ? media[hero.imageId] : undefined;
  return (
    <PageHero
      image={image?.url}
      alt={image?.alt}
      eyebrow={hero.eyebrow || undefined}
      title={hero.title}
      accent={hero.accent || undefined}
      lede={hero.lede || undefined}
      {...rest}
    />
  );
}
