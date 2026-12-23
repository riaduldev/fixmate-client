import { cn } from "@/lib/utils";

interface TableSkeletonProps {
  /** How many placeholder rows to render. */
  rows?: number;
  className?: string;
}

/**
 * Pulsing table placeholders shown while list/table pages load their data.
 * Purely visual - hidden from screen readers.
 */
export default function TableSkeleton({
  rows = 4,
  className,
}: TableSkeletonProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm",
        className
      )}
      aria-hidden="true"
    >
      <div className="h-10 animate-pulse border-b border-slate-100 bg-slate-50" />
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 px-5 py-4">
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" />
            <div className="h-4 w-1/5 animate-pulse rounded bg-slate-100" />
            <div className="h-4 flex-1 animate-pulse rounded bg-slate-100" />
            <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
