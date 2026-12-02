import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import { Camera, Mail, MapPin, MessageCircle, Phone, Play, Share2 } from "lucide-react";
import { ContentHero } from "@/components/site/content-hero";
import { Container, LinkButton, Section, SectionTitle } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/content/metadata";
import { getMediaItems, getPage, getSiteSettings } from "@/lib/content/queries";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("contact", "/contact");
}

/** wa.me wants the number as digits only, with the country code. */
const whatsappHref = (n: string) => `https://wa.me/${n.replace(/\D/g, "")}`;

function ContactItem({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="mt-1 text-forest">{icon}</span>
      <div>
        <p className="font-display text-lg">{label}</p>
        {children}
      </div>
    </li>
  );
}

const linkClass = "text-charcoal/80 hover:text-ember transition-colors";
const socialClass = "text-charcoal/70 hover:text-ember transition-colors";

export default async function ContactPage() {
  const [{ data }, { contact, social }] = await Promise.all([getPage("contact"), getSiteSettings()]);
  const { hero, reach } = data;
  const media = await getMediaItems([hero.imageId]);
  const photo = hero.imageId ? media[hero.imageId] : undefined;

  const socials = [
    { href: social.instagram, label: "Instagram", icon: <Camera className="h-5 w-5" aria-hidden /> },
    { href: social.facebook, label: "Facebook", icon: <Share2 className="h-5 w-5" aria-hidden /> },
    { href: social.youtube, label: "YouTube", icon: <Play className="h-5 w-5" aria-hidden /> },
  ].filter((s) => s.href);
  const hasDetails = contact.email || contact.phone || contact.whatsapp || contact.address || contact.officeHours;

  return (
    <>
      <ContentHero hero={hero} />

      <Section tone="bone">
        <Container>
          <div className="grid gap-16 lg:gap-24 lg:grid-cols-12">
            <div className="lg:col-span-5 reveal">
              {reach.title && (
                <SectionTitle eyebrow={reach.eyebrow || undefined} title={reach.title} lede={reach.lede || undefined} />
              )}

              {hasDetails && (
                <ul className="mt-10 space-y-6 text-sm">
                  {contact.email && (
                    <ContactItem icon={<Mail className="h-5 w-5" aria-hidden />} label="Email">
                      <a href={`mailto:${contact.email}`} className={linkClass}>
                        {contact.email}
                      </a>
                    </ContactItem>
                  )}
                  {contact.phone && (
                    <ContactItem icon={<Phone className="h-5 w-5" aria-hidden />} label="Phone">
                      <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
                        {contact.phone}
                      </a>
                    </ContactItem>
                  )}
                  {contact.whatsapp && (
                    <ContactItem icon={<MessageCircle className="h-5 w-5" aria-hidden />} label="WhatsApp">
                      <a href={whatsappHref(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className={linkClass}>
                        {contact.whatsapp}
                      </a>
                    </ContactItem>
                  )}
                  {(contact.address || contact.officeHours) && (
                    <ContactItem icon={<MapPin className="h-5 w-5" aria-hidden />} label="Based in">
                      {contact.address && <p className="text-charcoal/80 whitespace-pre-line">{contact.address}</p>}
                      {contact.officeHours && <p className="mt-1 text-charcoal/70">{contact.officeHours}</p>}
                    </ContactItem>
                  )}
                </ul>
              )}

              {socials.length > 0 && (
                <div className="mt-10">
                  <p className="text-[11px] uppercase tracking-[0.08em] text-charcoal/60">Social</p>
                  <div className="mt-4 flex items-center gap-5">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        className={socialClass}
                      >
                        {s.icon}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {reach.button && (
                <div className="mt-10">
                  <LinkButton href="/booking" variant="secondary" withArrow>
                    {reach.button}
                  </LinkButton>
                </div>
              )}
            </div>

            {/* The map when the owner has set one, otherwise the page's photo. */}
            {(contact.mapEmbedUrl || photo) && (
              <div className="lg:col-span-7 reveal">
                <div className="relative aspect-[4/5] md:aspect-[5/4] overflow-hidden rounded-[26px] border border-charcoal/10">
                  {contact.mapEmbedUrl ? (
                    <iframe
                      src={contact.mapEmbedUrl}
                      title="Map"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  ) : (
                    photo && (
                      <Image
                        src={photo.url}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 1024px) 58vw, 100vw"
                        className="object-cover"
                      />
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </Container>
      </Section>
    </>
  );
}
