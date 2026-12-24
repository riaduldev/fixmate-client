import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Read-only 1-5 star display (reviews, profile summaries).
 * The numeric value stays accessible through aria-label.
 *
 * @example <StarRating rating={4} />
 */
export default function StarRating({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) {
  const rounded = Math.round(rating);

  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`${rating} out of 5 stars`}
      role="img"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={cn(
            "size-3.5 shrink-0",
            star <= rounded ? "fill-amber-400 text-amber-400" : "text-muted-foreground/50"
          )}
        />
      ))}
    </span>
  );
}
