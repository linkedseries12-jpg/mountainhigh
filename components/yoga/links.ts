import type { PageData } from "@/lib/content/schemas/pages";

// Link helpers shared by the yoga layout (server) and the yoga page (client).

/** "+91 93822 84713" → "https://wa.me/919382284713"; empty when there is no number. */
export function whatsappLink(number: string) {
  const digits = number.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "";
}

/** The page's in-page links, skipping hidden sections and empty labels. */
export function yogaSectionLinks({ nav, philosophy, story, programs, pricing }: PageData<"yoga">) {
  return [
    { href: "#philosophy", label: philosophy.visible ? nav.philosophy : "" },
    { href: "#story", label: story.visible ? nav.story : "" },
    { href: "#programs", label: programs.visible && programs.items.length ? nav.programs : "" },
    { href: "#pricing", label: pricing.visible && pricing.plans.length ? nav.pricing : "" },
    { href: "#contact", label: nav.contact },
  ].filter((l) => l.label);
}
