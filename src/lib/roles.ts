/**
 * The three application roles and everything derived from them.
 * Shared by the Navbar, the auth pages and the profile page so the
 * role names, labels and dashboard routes live in exactly one place.
 */
export type UserRole = "customer" | "technician" | "admin";

/** Human-readable label for role badges (e.g. in the Navbar dropdown). */
export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
};

/** Where each role lands after sign-in. */
export const ROLE_DASHBOARD: Record<UserRole, string> = {
  customer: "/dashboard/customer",
  technician: "/dashboard/technician",
  admin: "/dashboard/admin",
};

/**
 * Read the role from a session user, whatever shape it arrives in.
 * Only the exact known roles pass through (case-insensitive); anything
 * missing or unexpected — including older user documents created before
 * the role field existed — safely falls back to "customer".
 */
export function normalizeRole(user: unknown): UserRole {
  const role = (user as { role?: unknown } | null | undefined)?.role;
  const value = typeof role === "string" ? role.toLowerCase() : "";
  return value === "technician" || value === "admin" ? value : "customer";
}
