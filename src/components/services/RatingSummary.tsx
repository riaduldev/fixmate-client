import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Average rating + review count for a service, as computed by the server.
 * Shows "No reviews yet" when the service has none, so every card and the
 * details page look the same.
 *
 * @example <RatingSummary averageRating={service.averageRating} reviewCount={service.reviewCount} />
 */
export default function RatingSummary({
  averageRating,
  reviewCount,
  className,
}: {
  averageRating?: number | null;
  reviewCount?: number;
  className?: string;
}) {
  const count = reviewCount ?? 0;

  if (count === 0) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        No reviews yet
      </p>
    );
  }

  return (
    <p className={cn("flex items-center gap-1.5 text-sm text-muted-foreground", className)}>
      <Star className="size-4 shrink-0 fill-amber-400 text-amber-400" aria-hidden="true" />
      <span className="font-semibold text-foreground">
        {(averageRating ?? 0).toFixed(1)}
      </span>
      <span>
        ({count} {count === 1 ? "review" : "reviews"})
      </span>
    </p>
  );
}
