// The home page's intro screen (components/site/home-intro.tsx) shows once per
// browser session. This file is server-safe so the layout can render the
// script below; the client component imports only the key.

/** sessionStorage key set once the visitor has held the button to enter. */
export const INTRO_SEEN_KEY = "mh-intro-seen";

// Runs before the page paints. A repeat visitor in the same session gets a
// style that hides the intro, so the server-rendered screen never flashes up
// before React removes it. It adds a <style> to <head> instead of touching
// any element React renders, which keeps hydration clean.
const GATE = `try{if(sessionStorage.getItem(${JSON.stringify(INTRO_SEEN_KEY)})==="1"){var s=document.createElement("style");s.textContent="#mh-intro{display:none}";document.head.appendChild(s)}}catch(e){}`;

/** Rendered once in the site's root shell, ahead of the page content. */
export function IntroGateScript() {
  return <script dangerouslySetInnerHTML={{ __html: GATE }} />;
}
