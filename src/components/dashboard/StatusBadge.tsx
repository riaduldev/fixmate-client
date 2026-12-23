import { cn } from "@/lib/utils";

/** Colour + label styles for every status used across the app. */
const STATUS_STYLES: Record<string, string> = {
  // booking statuses
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  accepted: "bg-sky-50 text-sky-700 ring-sky-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
  // service approval statuses
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  // payment statuses
  unpaid: "bg-slate-100 text-slate-600 ring-slate-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

/** Tiny coloured pill for a status string (capitalised automatically). */
export default function StatusBadge({ status }: { status: string }) {
  const key = (status || "unknown").toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1",
        STATUS_STYLES[key] ?? STATUS_STYLES.cancelled
      )}
    >
      {key.replace(/_/g, " ")}
    </span>
  );
}
