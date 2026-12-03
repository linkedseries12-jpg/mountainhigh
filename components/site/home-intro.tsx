"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { HoldActionButton } from "@/components/ui/hold-action-button";
import { EASE_OUT } from "@/components/ui/hold-action-button-utils/ease";
import { INTRO_GATE_STYLE_ID, INTRO_SEEN_KEY, INTRO_VIEW_KEY } from "@/components/site/intro-gate";
import { IntroAlbum, introFontVars, type IntroAlbumContent } from "@/components/site/intro-album";

// The intro screen in front of the home page: a paper sheet of yoga and
// trekking photos that slides sideways as you scroll (./intro-album.tsx), with
// two press-and-hold buttons floating at the bottom. Its words and photos come
// from the CMS "intro" page. "Trek" lifts the screen onto the Mountain High
// site; "Yoga" goes to /yoga.
//
// Back always returns to the intro. Its history entry is tagged "intro", and
// "Trek" pushes a "site" entry on top, so Back from the site (or from /yoga,
// which leaves from the "intro" entry) lands on the intro again. Entering the
// site is also remembered for the browser session, so a fresh visit to / in
// the same session goes straight to the site. The server always renders the
// screen; the gate script in the site shell hides it before paint when it
// will not show, and this component then drops it on hydration.

export type IntroButtons = { yoga: string; trek: string; holding: string; done: string };

type Props = {
  content: IntroAlbumContent;
  buttons: IntroButtons;
};

const TITLE_ID = "mh-intro-title";

type View = "intro" | "site";

function currentView(): View | undefined {
  const view = (window.history.state as Record<string, unknown> | null)?.[INTRO_VIEW_KEY];
  return view === "intro" || view === "site" ? view : undefined;
}

/**
 * Tags the current history entry, or with `push` adds a new entry for the same
 * URL. The current state is spread in so Next.js keeps its own router state.
 */
function markView(view: View, push = false) {
  const state = { ...(window.history.state ?? {}), [INTRO_VIEW_KEY]: view };
  if (push) window.history.pushState(state, "");
  else window.history.replaceState(state, "");
}

function readSeen() {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    // Storage blocked: the history tag alone decides.
    return false;
  }
}

/** Whether the intro shows for the current history entry. Mirrors the gate script. */
function isIntroOpen() {
  const view = currentView();
  return view ? view === "intro" : !readSeen();
}

// Back/Forward (popstate) and a page restored from the back-forward cache
// (pageshow) can change which screen shows; entering calls notify() itself.
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  window.addEventListener("pageshow", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("pageshow", onChange);
  };
}

/** How long "Welcome" stays on the filled button before the screen lifts. */
const WELCOME_MS = 450;

/** Both buttons show a short "hold me" fill every 3 seconds; Trek follows Yoga by a beat. */
const HINT_EVERY_MS = 3000;
const HINT_RIPPLE_MS = 180;

/** A print-white pill on the paper, filling with the sheet's amber; the two share the row. */
const HOLD_BUTTON =
  "h-14 min-w-0 flex-1 max-w-56 [--hold-radius:999px] bg-[#fbfaf6] text-charcoal shadow-[0_0_0_1px_rgba(15,20,28,0.08),0_12px_30px_-12px_rgba(40,30,20,0.5)] focus-visible:ring-ember focus-visible:ring-offset-[#f6f1e8] md:h-16";
const HOLD_FILL = "bg-[#d9a441] text-[#d9a441]";
const HOLD_LABEL = "font-[family-name:var(--font-pa-serif)] text-lg tracking-[-0.01em]";

export function HomeIntro({ content, buttons }: Props) {
  const titled = !!(content.hero.lead || content.hero.rest);
  const open = useSyncExternalStore(subscribe, isIntroOpen, () => true);
  // Bumped when the page comes back from the back-forward cache, so the
  // buttons drop the filled "Welcome" state they were left in.
  const [resetKey, setResetKey] = useState(0);
  const reduce = useReducedMotion();
  const dialog = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const enter = () => {
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // Storage blocked: the "site" history tag still hides the intro.
    }
    markView("site", true);
    notify();
  };

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setResetKey((key) => key + 1);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const onTrekComplete = () => {
    window.setTimeout(enter, reduce ? 0 : WELCOME_MS);
  };

  // Yoga does not mark the intro as seen, so coming back to / offers the
  // choice again. /yoga has its own root layout, so this is a full page load.
  const onYogaComplete = () => {
    window.setTimeout(() => router.push("/yoga"), reduce ? 0 : WELCOME_MS);
  };

  // While the intro is up: its history entry is tagged so Back can return to
  // it, the gate's hiding style is gone (Back can reopen it on a page that
  // loaded with the site showing), the page behind does not scroll, and focus
  // starts inside it so the keyboard reaches the buttons first.
  useEffect(() => {
    // The hydrating render uses the server's value (open), and its effects run
    // before React re-renders with the real one, so check the live value too:
    // otherwise a reload on a "site" entry would re-tag it as "intro".
    if (!open || !isIntroOpen()) return;
    if (currentView() !== "intro") markView("intro");
    document.getElementById(INTRO_GATE_STYLE_ID)?.remove();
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
          aria-labelledby={titled ? TITLE_ID : undefined}
          aria-label={titled ? undefined : content.brand || "Welcome"}
          tabIndex={-1}
          onKeyDown={onKeyDown}
          // Fades in when Back reopens it; the first render skips this
          // (AnimatePresence initial={false}), so the server markup is visible.
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? { opacity: 0, transition: { duration: 0.2 } } : { opacity: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
          // The overlay is the scroller: scrolling down slides the sheet sideways.
          className={`${introFontVars} fixed inset-0 z-[100] overflow-x-hidden overflow-y-auto overscroll-contain bg-[#f6f1e8] text-charcoal outline-none`}
        >
          <IntroAlbum content={content} scroller={dialog} titleId={TITLE_ID} />

          {/* The hold buttons float at the bottom of the screen, clear of the iOS home bar. */}
          <div
            key={resetKey}
            className="fixed inset-x-0 bottom-[max(1.75rem,env(safe-area-inset-bottom))] z-10 flex justify-center gap-3 px-6 [animation:hj-rise_1.1s_cubic-bezier(0.2,0.8,0.2,1)_400ms_both]"
          >
            {buttons.yoga && (
              <HoldActionButton
                holdingLabel={buttons.holding || undefined}
                completeLabel={buttons.done || undefined}
                onHoldComplete={onYogaComplete}
                hintEvery={HINT_EVERY_MS}
                className={HOLD_BUTTON}
                fillClassName={HOLD_FILL}
                labelClassName={HOLD_LABEL}
              >
                {buttons.yoga}
              </HoldActionButton>
            )}
            <HoldActionButton
              holdingLabel={buttons.holding || undefined}
              completeLabel={buttons.done || undefined}
              onHoldComplete={onTrekComplete}
              hintEvery={HINT_EVERY_MS}
              hintDelay={buttons.yoga ? HINT_RIPPLE_MS : 0}
              className={HOLD_BUTTON}
              fillClassName={HOLD_FILL}
              labelClassName={HOLD_LABEL}
            >
              {buttons.trek || "Enter"}
            </HoldActionButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
