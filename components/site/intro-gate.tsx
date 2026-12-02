// The home page's intro screen (components/site/home-intro.tsx). This file is
// server-safe so the layout can render the script below; the client component
// imports only the keys.

/** sessionStorage key set once the visitor has held "Trek" to enter the site. */
export const INTRO_SEEN_KEY = "mh-intro-seen";

/**
 * Key in history.state marking which screen a history entry shows: "intro"
 * or "site". Holding "Trek" pushes a "site" entry on top of the "intro" one,
 * so the browser's Back button returns to the intro. Next.js keeps custom
 * history state across back/forward and reloads.
 */
export const INTRO_VIEW_KEY = "mhView";

/** The gate's hiding style; removed by the client when Back reopens the intro. */
export const INTRO_GATE_STYLE_ID = "mh-intro-gate";

// Runs before the page paints. When the intro will not show (a repeat visit
// in the same session, or a "site" history entry) it adds a style that hides
// it, so the server-rendered screen never flashes up before React removes it.
// It adds a <style> to <head> instead of touching any element React renders,
// which keeps hydration clean. Mirrors isIntroOpen() in home-intro.tsx.
const GATE = `try{var v=history.state&&history.state[${JSON.stringify(INTRO_VIEW_KEY)}];if(v==="site"||(v!=="intro"&&sessionStorage.getItem(${JSON.stringify(INTRO_SEEN_KEY)})==="1")){var s=document.createElement("style");s.id=${JSON.stringify(INTRO_GATE_STYLE_ID)};s.textContent="#mh-intro{display:none}";document.head.appendChild(s)}}catch(e){}`;

/** Rendered once in the site's root shell, ahead of the page content. */
export function IntroGateScript() {
  return <script dangerouslySetInnerHTML={{ __html: GATE }} />;
}
