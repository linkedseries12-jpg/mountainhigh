"use client";

/**
 * Word-by-word reveal. Each word fades from blurred to sharp with a small
 * upward rise, staggered 60–90ms apart — no hard reveal line, no scale pops.
 * Motion-design skill, style-rules.md, "Text".
 */

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";

type Props = {
  text: string;
  as?: keyof Pick<React.JSX.IntrinsicElements, "h1" | "h2" | "h3" | "p" | "span">;
  className?: string;
  // Delay before the stagger starts, so it reads as deliberate rather than instant.
  initialDelayMs?: number;
  // Per-word stagger. 60–90ms sweet spot from the skill.
  staggerMs?: number;
  // One-line word-group accepts JSX for italic/bold spans.
  // If omitted, we just split `text` on whitespace.
};

export function WordReveal({
  text,
  as: Tag = "h1",
  className,
  initialDelayMs = 150,
  staggerMs = 75,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            io.disconnect();
          }
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = text.split(/(\s+)/); // keep spaces as their own tokens

  return (
    <Tag
      ref={ref as React.RefObject<HTMLHeadingElement>}
      className={clsx("inline-block", className)}
    >
      {words.map((token, i) => {
        if (/^\s+$/.test(token)) return <span key={i}>{token}</span>;
        const index = Math.floor(i / 2); // one word per two tokens (word + space)
        return (
          <span
            key={i}
            className="inline-block will-change-[transform,filter,opacity]"
            style={{
              transitionProperty: "opacity, transform, filter",
              transitionDuration: "900ms",
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              transitionDelay: `${initialDelayMs + index * staggerMs}ms`,
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(14px)",
              filter: visible ? "blur(0px)" : "blur(10px)",
            }}
          >
            {token}
          </span>
        );
      })}
    </Tag>
  );
}
