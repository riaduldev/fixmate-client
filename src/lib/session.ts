// Server-only session helpers used by layouts and Server Components.
// Never import this file from a Client Component (it reads request headers
// and imports the Better Auth server instance).
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { normalizeRole, ROLE_DASHBOARD, type UserRole } from "@/lib/roles";

/**
 * The signed-in user for the current request, or null.
 * Uses the existing Better Auth instance from src/lib/auth.ts.
 *
 * Wrapped in React's cache(): the dashboard layout, the role layout and
 * the page can all call it, but the session is only looked up once per
 * request.
 */
export const getSessionUser = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session?.user ?? null;
});

/** Like getSessionUser(), but sends logged-out visitors to /sign-in. */
export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/sign-in");
  }
  return user;
}

/**
 * Guards a dashboard section: the user must be signed in AND have `role`.
 * Users with a different role are sent to their own dashboard (never
 * shown another role's pages). /dashboard/profile is outside these
 * role folders, so every signed-in role can still open it.
 */
export async function requireRole(role: UserRole) {
  const user = await requireUser();
  const actualRole = normalizeRole(user);
  if (actualRole !== role) {
    redirect(ROLE_DASHBOARD[actualRole]);
  }
  return user;
}
