"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { HoldActionButton } from "@/components/ui/hold-action-button";
import { EASE_OUT } from "@/components/ui/hold-action-button-utils/ease";
import { INTRO_SEEN_KEY } from "@/components/site/intro-gate";

// The intro screen in front of the home page: the hero photograph, the brand
// and its tagline, and two press-and-hold buttons floating at the bottom.
// "Trek" lifts the screen onto the Mountain High site; "Yoga" goes to /yoga.
// Entering the trekking site is remembered for the browser session. The
// server always renders the screen; the gate script in the site shell hides it
// before paint for a repeat visitor, and this component then drops it on
// hydration.

export type IntroImage = { url: string; alt: string };

type Props = {
  brand: string;
  tagline: string;
  image: IntroImage | null;
};

function readSeen() {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    // Storage blocked: show the intro, and let entering hide it for this page.
    return false;
  }
}

// Nothing outside this component writes the key, so there is nothing to
// subscribe to: the snapshot is read again on every render.
const subscribe = () => () => {};

/** How long "Welcome" stays on the filled button before the screen lifts. */
const WELCOME_MS = 450;

/** Frosted glass over the photograph; the two buttons share the row. */
const HOLD_BUTTON =
  "h-16 min-w-0 flex-1 max-w-60 border border-bone/25 bg-bone/12 text-bone shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)] backdrop-blur-md focus-visible:ring-bone focus-visible:ring-offset-forest";

export function HomeIntro({ brand, tagline, image }: Props) {
  const seen = useSyncExternalStore(subscribe, readSeen, () => false);
  const [entered, setEntered] = useState(false);
  const reduce = useReducedMotion();
  const dialog = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const open = !seen && !entered;

  const enter = () => {
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // Storage blocked: the intro returns on the next visit, nothing worse.
    }
    setEntered(true);
  };

  const onTrekComplete = () => {
    window.setTimeout(enter, reduce ? 0 : WELCOME_MS);
  };

  // Yoga does not mark the intro as seen, so coming back to / offers the
  // choice again. /yoga has its own root layout, so this is a full page load.
  const onYogaComplete = () => {
    window.setTimeout(() => router.push("/yoga"), reduce ? 0 : WELCOME_MS);
  };

  // The page behind does not scroll while the intro is up, and focus starts
  // inside it so the keyboard reaches the button first.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    dialog.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Tab and Shift+Tab cycle between the two buttons and never leave the intro.
    if (event.key !== "Tab") return;
    const buttons = Array.from(dialog.current?.querySelectorAll("button") ?? []);
    if (!buttons.length) return;
    event.preventDefault();
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const step = event.shiftKey ? -1 : 1;
    const next = at === -1 ? (event.shiftKey ? buttons.length - 1 : 0) : (at + step + buttons.length) % buttons.length;
    buttons[next].focus();
  };

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="intro"
          id="mh-intro"
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-labelledby={brand ? "mh-intro-title" : undefined}
          aria-label={brand ? undefined : "Welcome"}
          tabIndex={-1}
          onKeyDown={onKeyDown}
          exit={reduce ? { opacity: 0, transition: { duration: 0.2 } } : { opacity: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
          className="[--ease:cubic-bezier(0.2,0.8,0.2,1)] fixed inset-0 z-[100] overflow-hidden bg-forest text-bone outline-none"
        >
          {image && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-0"
              exit={reduce ? undefined : { scale: 1.06 }}
              transition={{ duration: 0.9, ease: EASE_OUT }}
            >
              <Image
                src={image.url}
                alt=""
                fill
                priority
                sizes="100vw"
                className="object-cover object-[50%_70%] [animation:hj-zoom_2.4s_var(--ease)_both]"
              />
            </motion.div>
          )}

          {/* Darkens the top and bottom so the type and the button read on any photo. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,20,34,0.55)_0%,rgba(14,20,34,0.15)_38%,rgba(14,20,34,0.2)_60%,rgba(14,20,34,0.75)_100%)]"
          />

          <motion.div
            className="relative flex h-full flex-col items-center px-6 pt-[18vh] text-center"
            exit={reduce ? undefined : { y: -24 }}
            transition={{ duration: 0.8, ease: EASE_OUT }}
          >
            {brand && (
              <h1
                id="mh-intro-title"
                className="font-display text-[clamp(3rem,11vw,8.5rem)] leading-[0.92] [animation:hj-rise_1.1s_var(--ease)_200ms_both]"
              >
                {brand}
              </h1>
            )}
            {tagline && (
              <p className="mt-5 max-w-md text-base text-bone/85 md:text-lg [animation:hj-rise_1.1s_var(--ease)_420ms_both]">
                {tagline}
              </p>
            )}
          </motion.div>

          {/* The hold buttons float at the bottom, clear of the iOS home bar. */}
          <div className="absolute inset-x-0 bottom-[max(2.5rem,env(safe-area-inset-bottom))] flex justify-center gap-3 px-6 [animation:hj-rise_1.1s_var(--ease)_650ms_both]">
            <HoldActionButton
              holdingLabel="Keep holding"
              completeLabel="Welcome"
              onHoldComplete={onYogaComplete}
              className={HOLD_BUTTON}
              fillClassName="bg-ember text-ember"
            >
              Yoga
            </HoldActionButton>
            <HoldActionButton
              holdingLabel="Keep holding"
              completeLabel="Welcome"
              onHoldComplete={onTrekComplete}
              className={HOLD_BUTTON}
              fillClassName="bg-ember text-ember"
            >
              Trek
            </HoldActionButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
