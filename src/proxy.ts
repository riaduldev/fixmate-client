import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Route guard for the dashboard pages (Next.js 16 "Proxy", formerly
 * Middleware). Runs before /dashboard/* is rendered.
 *
 * This is an OPTIMISTIC check only: it just looks for the presence of the
 * Better Auth session cookie. It does not verify the session or the user's
 * role (that needs a database read, which belongs in pages/layouts).
 *
 * Logged-out visitors are sent to /sign-in with a ?callbackUrl= pointing
 * back to the page they wanted, so the sign-in form can return them there.
 */
export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    const { pathname, search } = request.nextUrl;
    const callbackUrl = encodeURIComponent(`${pathname}${search}`);
    return NextResponse.redirect(
      new URL(`/sign-in?callbackUrl=${callbackUrl}`, request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  // Only guard the dashboard area; auth and public pages stay open.
  matcher: ["/dashboard/:path*"],
};
