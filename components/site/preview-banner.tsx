import { draftMode } from "next/headers";

// Shown on the public site while the owner is previewing (draft mode), so a
// draft is never mistaken for the live page.

export async function PreviewBanner() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  return (
    <div
      role="status"
      // Bottom of the screen: the site's floating nav owns the top.
      className="fixed bottom-4 left-1/2 z-[100] flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-2xl bg-ember px-5 py-2.5 text-center text-sm text-bone shadow-lg"
    >
      <span>Preview: you&rsquo;re seeing unpublished changes. Visitors don&rsquo;t see this.</span>
      {/* A plain link: the route clears the preview cookie and comes back. */}
      <a href="/api/admin/draft?exit=1" className="font-medium underline underline-offset-4">
        Exit preview
      </a>
    </div>
  );
}
