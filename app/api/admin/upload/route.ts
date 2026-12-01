import { handleUpload } from "@vercel/blob/client";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/require-owner";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, isMediaPath } from "@/lib/media/rules";

// Hands the browser a short-lived token to upload one image straight to
// Vercel Blob (files never pass through this function, so the 4.5 MB body
// limit doesn't apply). Only the signed-in owner gets a token.
//
// There is deliberately no onUploadCompleted callback: Vercel's callback
// carries no session, so it could not pass requireOwner(). The uploader
// registers each finished file through an owner-only server action instead.

const TokenRequest = z.object({
  type: z.literal("blob.generate-client-token"),
  payload: z.object({
    pathname: z.string().max(120),
    multipart: z.boolean(),
    clientPayload: z.string().max(500).nullable(),
  }),
});

export async function POST(request: Request) {
  await requireOwner();

  const parsed = TokenRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "That upload request wasn't valid." }, { status: 400 });
  }
  if (!isMediaPath(parsed.data.payload.pathname)) {
    return Response.json({ error: "That file name isn't allowed." }, { status: 400 });
  }

  try {
    const result = await handleUpload({
      request,
      body: parsed.data,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: ALLOWED_IMAGE_TYPES,
        maximumSizeInBytes: MAX_IMAGE_BYTES,
        addRandomSuffix: false,
        allowOverwrite: false,
      }),
    });
    return Response.json(result);
  } catch (error) {
    unstable_rethrow(error);
    console.error("[upload] token generation failed", error);
    return Response.json({ error: "The upload couldn't start. Try again." }, { status: 500 });
  }
}
