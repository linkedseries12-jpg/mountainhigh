import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { clsx } from "clsx";

// Shared building blocks for the inner pages, restyled in the Himal Journeys
// template's language (see components/journeys/TEMPLATE-LICENSE.md): soft pill
// labels, tight sans headings with a Playfair italic accent, pill buttons, and
// coloured sections drawn as inset rounded panels like the template's tiles.

export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("mx-auto max-w-7xl px-5 md:px-10", className)}>
      {children}
    </div>
  );
}

export function Section({
  children,
  className,
  tone = "bone",
  as: Tag = "section",
  id,
  "aria-labelledby": labelledBy,
}: {
  children: ReactNode;
  className?: string;
  tone?: "bone" | "forest" | "charcoal" | "stone";
  as?: "section" | "div" | "article";
  id?: string;
  "aria-labelledby"?: string;
}) {
  // White sections run full width; tinted ones sit inset with rounded corners.
  const panel = "mx-3 my-4 md:mx-5 md:my-6 rounded-[30px]";
  const toneClass = {
    bone: "bg-bone text-charcoal",
    forest: clsx("bg-forest text-bone", panel),
    charcoal: clsx("bg-charcoal text-bone", panel),
    stone: clsx("bg-stone/60 text-charcoal", panel),
  }[tone];
  return (
    <Tag
      id={id}
      aria-labelledby={labelledBy}
      className={clsx("py-20 md:py-28", toneClass, className)}
    >
      {children}
    </Tag>
  );
}

/** The template's soft pill label. Tints itself from the surrounding text colour, so it works on light and dark. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center h-9 px-6 rounded-full bg-current/[0.07] text-[10px] font-semibold uppercase tracking-[0.08em]">
      {children}
    </span>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  accent,
  lede,
  align = "left",
  tone = "dark",
  id,
}: {
  eyebrow?: string;
  title: string;
  /** Words set after the title in the Playfair italic accent. */
  accent?: string;
  lede?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  id?: string;
}) {
  return (
    <div
      className={clsx(
        "max-w-3xl reveal",
        align === "center" && "mx-auto text-center"
      )}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2
        id={id}
        className={clsx(
          "mt-5 font-display text-[clamp(36px,4.8vw,68px)] leading-[1.06] tracking-[-0.045em]",
          tone === "light" ? "text-bone" : "text-charcoal"
        )}
      >
        {title}
        {accent && (
          <>
            {" "}
            <em className={tone === "light" ? "not-italic text-[#b9c8ff]" : "not-italic text-navy"}>
              {accent}
            </em>
          </>
        )}
      </h2>
      {lede && (
        <p
          className={clsx(
            "mt-6 text-[17px] leading-relaxed max-w-2xl",
            align === "center" && "mx-auto",
            tone === "light" ? "text-bone/75" : "text-sage"
          )}
        >
          {lede}
        </p>
      )}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "light";
type ButtonBase = {
  variant?: ButtonVariant;
  size?: "md" | "lg";
  children: ReactNode;
  className?: string;
};

function buttonClasses(
  variant: ButtonVariant = "primary",
  size: "md" | "lg" = "md"
) {
  const base =
    "group/btn inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-[transform,background-color,color,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60";
  const sizes = {
    md: "h-12 px-6 text-[15px]",
    lg: "h-14 px-8 text-base",
  }[size];
  const variants = {
    // Blue reads on white and on the navy panels alike.
    primary:
      "bg-ember text-bone hover:bg-ember-dark shadow-[0_18px_40px_-22px_rgba(47,107,255,0.7)]",
    secondary:
      "bg-charcoal text-bone hover:bg-ember shadow-[0_18px_40px_-22px_rgba(15,20,40,0.6)]",
    ghost:
      "ring-[1.6px] ring-inset ring-charcoal text-charcoal hover:bg-charcoal hover:text-bone",
    light:
      "bg-bone text-charcoal shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] hover:shadow-[0_26px_50px_-20px_rgba(0,0,0,0.7)]",
  }[variant];
  return clsx(base, sizes, variants);
}

function ButtonArrow() {
  return (
    <ArrowRight
      className="h-4 w-4 transition-transform duration-500 group-hover/btn:translate-x-0.5"
      aria-hidden
    />
  );
}

export function LinkButton({
  href,
  variant,
  size,
  children,
  className,
  withArrow,
}: ButtonBase & {
  href: string;
  withArrow?: boolean;
}) {
  return (
    <Link href={href} className={clsx(buttonClasses(variant, size), className)}>
      {children}
      {withArrow && <ButtonArrow />}
    </Link>
  );
}

type NativeButtonProps = ComponentPropsWithoutRef<"button">;

export function Button({
  variant,
  size,
  children,
  className,
  ...rest
}: ButtonBase & NativeButtonProps) {
  return (
    <button
      {...rest}
      className={clsx(buttonClasses(variant, size), className)}
    >
      {children}
    </button>
  );
}

/** The template's chip. */
export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "sage" | "ember" | "dark";
}) {
  const t = {
    neutral: "bg-stone/70 text-charcoal",
    sage: "bg-charcoal/[0.06] text-charcoal",
    ember: "bg-ember/10 text-ember-dark",
    dark: "bg-charcoal text-bone",
  }[tone];
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-3.5 py-1.5 text-[11.5px] font-medium",
        t
      )}
    >
      {children}
    </span>
  );
}

export function Divider({ className }: { className?: string }) {
  return (
    <div
      className={clsx("h-px w-full bg-charcoal/10", className)}
      aria-hidden
    />
  );
}

export function PlaceholderNote({ children }: { children: ReactNode }) {
  return <p className="text-xs text-sage">{children}</p>;
}
