"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth/auth";
import { requireOwner } from "@/lib/auth/require-owner";

/** Ends every admin session, on every device, including this one. */
export async function signOutEverywhere(): Promise<void> {
  await requireOwner();
  const auth = getAuth();
  const requestHeaders = await headers();
  await auth.api.revokeOtherSessions({ headers: requestHeaders });
  // Deletes this session and clears its cookie (via the nextCookies plugin).
  await auth.api.signOut({ headers: requestHeaders });
  redirect("/admin/login");
}
