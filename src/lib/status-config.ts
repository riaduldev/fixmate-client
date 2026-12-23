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
    badge: "bg-sky-50 text-sky-700 ring-sky-200",
    color: "#0284c7",
  },
  accepted: {
    label: "Accepted",
    badge: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    color: "#4f46e5",
  },
  "in-progress": {
    label: "In Progress",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    color: "#d97706",
  },
  completed: {
    label: "Completed",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    color: "#059669",
  },
  rejected: {
    label: "Rejected",
    badge: "bg-red-50 text-red-700 ring-red-200",
    color: "#dc2626",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-slate-100 text-slate-600 ring-slate-200",
    color: "#64748b",
  },

  // Service approval statuses
  pending: {
    label: "Pending",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    color: "#d97706",
  },
  approved: {
    label: "Approved",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    color: "#059669",
  },

  // Payment statuses
  unpaid: {
    label: "Unpaid",
    badge: "bg-slate-100 text-slate-600 ring-slate-200",
    color: "#64748b",
  },
  paid: {
    label: "Paid",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    color: "#059669",
  },
};

/** Neutral style for any status that is not configured above. */
export const FALLBACK_STATUS: StatusStyle = {
  label: "Unknown",
  badge: "bg-slate-100 text-slate-600 ring-slate-200",
  color: "#64748b",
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
