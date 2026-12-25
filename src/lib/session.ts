// Server-only session helpers used by layouts and Server Components.
// Never import this file from a Client Component (it reads request headers
// and imports the Better Auth server instance).
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  auth,
  ensureMongoConnected,
  isMongoConnectionError,
} from "@/lib/auth";
import { normalizeRole, ROLE_DASHBOARD, type UserRole } from "@/lib/roles";

/**
 * The signed-in user for the current request, or null.
 * Uses the existing Better Auth instance from src/lib/auth.ts.
 *
 * Fetches the session on every call to ensure the latest user state is always
 * available. This avoids issues with React's cache() hook and session
 * expiration that could cause dashboard data to disappear after initial render.
 *
 * The Mongo connection is verified (and revived when its topology was closed
 * by a transient failure) before reading the session, and a topology-closed
 * failure is retried once after reconnecting. Without this, one failed
 * connect poisons the shared MongoClient for the rest of the serverless
 * instance's life: every dashboard/profile render then throws
 * MongoTopologyClosedError into the root error boundary ("Something went
 * wrong") until the instance is recycled.
 */
export const getSessionUser = async () => {
  const requestHeaders = await headers();

  // Revive a closed topology up front; if the reconnect itself fails, the
  // getSession attempt below surfaces the real error through the retry path.
  await ensureMongoConnected().catch(() => undefined);

  try {
    const session = await auth.api.getSession({ headers: requestHeaders });
    return session?.user ?? null;
  } catch (error) {
    if (!isMongoConnectionError(error)) throw error;
    await ensureMongoConnected();
    const session = await auth.api.getSession({ headers: requestHeaders });
    return session?.user ?? null;
  }
};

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
