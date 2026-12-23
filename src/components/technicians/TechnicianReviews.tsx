import Image from "next/image";
import { MessageSquareText } from "lucide-react";

import { formatDate } from "@/lib/format";
import type { TechnicianReviews as TechnicianReviewsData } from "@/types/technician";
import StarRating from "@/components/ui/star-rating";
import EmptyState from "@/components/dashboard/EmptyState";

/** Star buckets shown top to bottom (5 stars first). */
const STAR_BUCKETS = [5, 4, 3, 2, 1];

/** Initials fallback when a customer has no profile photo. */
function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "C"
  );
}

/**
 * Reviews section of the technician profile: average + distribution on top,
 * then every review (customer photo/name, stars, comment, date).
 * Only reviews of completed + paid bookings are sent by the API.
 */
export default function TechnicianReviews({
  reviews,
}: {
  reviews: TechnicianReviewsData;
}) {
  if (reviews.reviewCount === 0) {
    return (
      <section id="technician-reviews" aria-labelledby="technician-reviews-heading">
        <h2
          id="technician-reviews-heading"
          className="font-heading text-xl font-bold text-foreground"
        >
          Customer Reviews
        </h2>
        <div className="mt-4">
          <EmptyState
            icon={MessageSquareText}
            title="No reviews yet"
            message="Reviews appear here after customers pay for a completed repair."
          />
        </div>
      </section>
    );
  }

  return (
    <section id="technician-reviews" aria-labelledby="technician-reviews-heading">
      <h2
        id="technician-reviews-heading"
        className="font-heading text-xl font-bold text-foreground"
      >
        Customer Reviews
      </h2>

      {/* Summary: average on the left, 5->1 distribution on the right */}
      <div className="mt-4 grid gap-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:grid-cols-[auto_1fr] sm:p-6">
        <div className="flex flex-col items-center justify-center gap-1 sm:pr-6 sm:border-r sm:border-border">
          <p className="font-heading text-4xl font-bold text-foreground">
            {(reviews.averageRating ?? 0).toFixed(1)}
          </p>
          <StarRating rating={reviews.averageRating ?? 0} />
          <p className="text-xs text-muted-foreground">
            {reviews.reviewCount}{" "}
            {reviews.reviewCount === 1 ? "review" : "reviews"}
          </p>
        </div>

        <ul className="space-y-1.5">
          {STAR_BUCKETS.map((star) => {
            const count = reviews.distribution[String(star)] ?? 0;
            const percent =
              reviews.reviewCount > 0 ? (count / reviews.reviewCount) * 100 : 0;
            return (
              <li key={star} className="flex items-center gap-2 text-xs">
                <span className="w-10 shrink-0 text-muted-foreground">
                  {star} star
                </span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-amber-400"
                    style={{ width: `${percent}%` }}
                  />
                </span>
                <span className="w-6 shrink-0 text-right font-medium text-foreground">
                  {count}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Every review */}
      <ul className="mt-4 space-y-3">
        {reviews.items.map((review) => (
          <li
            key={review.id}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                {review.customerImage ? (
                  <Image
                    src={review.customerImage}
                    alt={review.customerName}
                    width={40}
                    height={40}
                    className="size-10 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex size-10 items-center justify-center rounded-full bg-accent text-xs font-semibold text-primary">
                    {initials(review.customerName)}
                  </span>
                )}
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {review.customerName}
                  </p>
                  <StarRating rating={review.rating} className="mt-0.5" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {formatDate(review.createdAt)}
              </p>
            </div>

            {review.serviceTitle && (
              <p className="mt-3 text-xs font-medium text-primary">
                {review.serviceTitle}
              </p>
            )}
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {review.review}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
