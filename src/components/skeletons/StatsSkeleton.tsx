import { cn } from "@/lib/utils";

interface StatsSkeletonProps {
  /** How many stat card placeholders to render. */
  cards?: number;
  className?: string;
}

/**
 * Pulsing placeholders for the stat-card rows on overview pages.
 * Purely visual - hidden from screen readers.
 */
export default function StatsSkeleton({
  cards = 4,
  className,
}: StatsSkeletonProps) {
  return (
    <div
      className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}
      aria-hidden="true"
    >
      {Array.from({ length: cards }).map((_, index) => (
        <div
          key={index}
          className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
        />
      ))}
    </div>
  );
}
