/** Small formatting helpers shared by the dashboard pages. */

/** "$4,500" for a number, or a fallback label when there is no price. */
export function formatCurrency(
  amount: number | null | undefined,
  fallback = "On request"
): string {
  return typeof amount === "number"
    ? `$${amount.toLocaleString()}`
    : fallback;
}

/** "Jan 5, 2026" for an ISO date string, or "—" when missing/invalid. */
export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** "Jan 5, 2026, 3:42 PM" for an ISO date string, or "—" when missing/invalid. */
export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
