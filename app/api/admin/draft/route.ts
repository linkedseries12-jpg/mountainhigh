import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getOwner } from "@/lib/auth/require-owner";

// Turns preview (draft mode) on for the signed-in owner and opens the page,
// or turns it off again with ?exit=1. While it's on, the treks, destinations,
// guides and journal posts that aren't published yet show on the public site
// for this browser only. Nobody else can turn it on: the draft-mode cookie is
// signed by Next.js and only this owner-checked route sets it.

// Only pages on this site that can show unpublished content.
const PreviewPath = z
  .string()
  .max(200)
  .regex(/^\/(?:(?:treks|destinations|journal)\/[a-z0-9]+(?:-[a-z0-9]+)*|guides)$/);

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const draft = await draftMode();

  if (params.has("exit")) {
    draft.disable();
    const back = PreviewPath.safeParse(params.get("path"));
    redirect(back.success ? back.data : "/");
  }

  if (!(await getOwner())) redirect("/admin/login");
  const path = PreviewPath.safeParse(params.get("path"));
  if (!path.success) return Response.json({ error: "That page can't be previewed." }, { status: 400 });
  draft.enable();
  redirect(path.data);
}
