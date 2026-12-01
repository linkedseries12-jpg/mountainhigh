import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// First of three locks on /admin: send visitors without a session cookie to
// the login page. This only checks that the cookie exists (no database call),
// so it is a convenience, not the protection. The admin layout validates the
// session and allowlist, and requireOwner() guards every action and route.

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // The login page and its sign-in-link confirm page are for signed-out visitors.
  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) return NextResponse.next();

  if (!getSessionCookie(request)) {
    const login = new URL("/admin/login", request.url);
    if (pathname !== "/admin") login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
