import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  /**
   * The number to show. Use "—" when the value cannot be known yet
   * (e.g. the backend endpoint does not exist): never invent numbers.
   */
  value: string;
  hint?: string;
  icon: LucideIcon;
}

/** One metric card in a dashboard overview grid. */
export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
