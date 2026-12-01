import "server-only";
import { headers } from "next/headers";
import { getSessionCookie } from "better-auth/cookies";
import { redirect, unauthorized } from "next/navigation";
import { getAuth } from "./auth";
import { isAllowedEmail } from "./allowlist";

export type Owner = { id: string; email: string; name: string };

/** The signed-in owner, or null when there is no valid session for an allowed address. */
export async function getOwner(): Promise<Owner | null> {
  const requestHeaders = await headers();
  // No session cookie at all: answer straight away, without a database call.
  if (!getSessionCookie(requestHeaders)) return null;
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session || !isAllowedEmail(session.user.email)) return null;
  return { id: session.user.id, email: session.user.email, name: session.user.name };
}

/**
 * Call this first in EVERY admin server action, admin route handler and admin
 * page that reads data. It answers 401 when there is no owner session.
 * proxy.ts only checks that a cookie exists, so it is never enough on its own.
 */
export async function requireOwner(): Promise<Owner> {
  const owner = await getOwner();
  if (!owner) unauthorized();
  return owner;
}

/**
 * For admin pages and layouts: the owner, or a trip to the login page.
 * Pages render in parallel with their layout, so each admin page that reads
 * data calls this itself rather than trusting the layout's check.
 */
export async function ownerOrLogin(): Promise<Owner> {
  const owner = await getOwner();
  if (!owner) redirect("/admin/login");
  return owner;
}
