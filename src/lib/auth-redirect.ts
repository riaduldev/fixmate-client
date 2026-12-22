import { ROLE_DASHBOARD, type UserRole } from "./roles";

/** Dummy origin used only to parse-check redirect targets below. */
const DUMMY_ORIGIN = "http://fixmate.local";

/**
 * Decide where to send the user after a successful sign-in.
 *
 * 1. If they originally wanted a specific page (the ?callbackUrl= the
 *    route guard added, e.g. "/dashboard/profile"), send them there —
 *    but ONLY when it is a safe, site-relative path.
 * 2. Otherwise send them to their role's dashboard.
 *
 * Absolute/external URLs ("https://evil.example"), protocol-relative
 * tricks ("//evil.example", "/\\evil.example") and anything malformed
 * all fall back to the role dashboard, so the sign-in page can never be
 * abused as an open redirect.
 */
export function getSafeRedirectTarget(
  callbackUrl: string | null | undefined,
  role: UserRole
): string {
  const fallback = ROLE_DASHBOARD[role];

  const target = callbackUrl?.trim();
  if (!target) return fallback;

  // Must be a single-slash relative path (rejects "//host" and "/\host").
  if (
    !target.startsWith("/") ||
    target.startsWith("//") ||
    target.startsWith("/\\")
  ) {
    return fallback;
  }

  try {
    const url = new URL(target, DUMMY_ORIGIN);
    if (url.origin !== DUMMY_ORIGIN) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
