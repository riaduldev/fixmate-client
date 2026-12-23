import { cn } from "@/lib/utils";

interface CardSkeletonProps {
  /** How many card placeholders to render. */
  count?: number;
  className?: string;
}

/**
 * Pulsing card placeholders shown while card grids (services, lists) load.
 * Purely visual - hidden from screen readers.
 */
export default function CardSkeleton({
  count = 4,
  className,
}: CardSkeletonProps) {
  return (
    <div
      className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white"
        />
      ))}
    </div>
  );
}
