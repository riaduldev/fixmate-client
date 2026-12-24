/**
 * ONE place for every status colour in FixMate.
 *
 * Add a status here once and every badge, dot and chart that reads this
 * config picks it up. Never hard-code status colours in a page again.
 *
 *   Requested   -> blue
 *   Accepted    -> indigo
 *   In Progress -> amber
 *   Completed   -> green
 *   Rejected    -> red
 *   Cancelled   -> gray
 */
export interface StatusStyle {
  /** Human readable label, e.g. "In Progress". */
  label: string;
  /** Tailwind classes for the pill/badge. */
  badge: string;
  /** Solid colour for dots and chart series. */
  color: string;
}

export const STATUS_CONFIG: Record<string, StatusStyle> = {
  // Booking statuses
  requested: {
    label: "Requested",
    badge:
      "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-800",
    color: "var(--status-requested)",
  },
  accepted: {
    label: "Accepted",
    badge:
      "bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:ring-indigo-800",
    color: "var(--status-accepted)",
  },
  "in-progress": {
    label: "In Progress",
    badge:
      "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800",
    color: "var(--status-in-progress)",
  },
  completed: {
    label: "Completed",
    badge:
      "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800",
    color: "var(--status-completed)",
  },
  rejected: {
    label: "Rejected",
    badge:
      "bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800",
    color: "var(--status-rejected)",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-muted text-muted-foreground ring-border",
    color: "var(--status-neutral)",
  },

  // Service approval statuses
  pending: {
    label: "Pending",
    badge:
      "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800",
    color: "var(--status-in-progress)",
  },
  approved: {
    label: "Approved",
    badge:
      "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800",
    color: "var(--status-completed)",
  },

  // Payment statuses
  unpaid: {
    label: "Unpaid",
    badge: "bg-muted text-muted-foreground ring-border",
    color: "var(--status-neutral)",
  },
  paid: {
    label: "Paid",
    badge:
      "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800",
    color: "var(--status-completed)",
  },
};

/** Neutral style for any status that is not configured above. */
export const FALLBACK_STATUS: StatusStyle = {
  label: "Unknown",
  badge: "bg-muted text-muted-foreground ring-border",
  color: "var(--status-neutral)",
};

/** Look up the style of a status (case-insensitive, never throws). */
export function getStatusStyle(status?: string | null): StatusStyle {
  const key = (status ?? "").trim().toLowerCase();
  if (!key) return FALLBACK_STATUS;

  return (
    STATUS_CONFIG[key] ?? {
      ...FALLBACK_STATUS,
      label: key.replace(/[_-]/g, " "),
    }
  );
}
