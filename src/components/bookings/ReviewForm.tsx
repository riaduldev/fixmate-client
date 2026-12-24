"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";

import { ApiError, authFetch } from "@/lib/auth-fetch";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/** Same limit the server enforces. */
const MAX_REVIEW_LENGTH = 300;
const STARS = [1, 2, 3, 4, 5];

/**
 * Inline review form for one paid, completed booking.
 * The server re-checks everything (owner, paid, once, rating, length) -
 * this form only makes the request and shows the result.
 */
export default function ReviewForm({
  bookingId,
  serviceTitle,
  onDone,
  onCancel,
}: {
  bookingId: string;
  serviceTitle: string;
  /** Called after a successful submit (and when the booking was already reviewed). */
  onDone: () => void;
  onCancel: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (rating < 1) {
      toast.error("Please choose a rating from 1 to 5 stars.");
      return;
    }
    const text = review.trim();
    if (!text) {
      toast.error("Please write a short review.");
      return;
    }

    setSubmitting(true);
    try {
      await authFetch(`/api/bookings/${bookingId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ rating, review: text }),
      });
      toast.success("Review submitted. Thank you!");
      onDone();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Could not submit the review. Please try again."
      );
      // 409 = this booking already has a review: close the form.
      if (error instanceof ApiError && error.status === 409) onDone();
    } finally {
      setSubmitting(false);
    }
  }

  const shownRating = hovered || rating;

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 rounded-xl border border-border bg-muted/30 p-4"
    >
      <p className="text-sm font-medium text-foreground">
        Review &quot;{serviceTitle}&quot;
      </p>

      {/* 1-5 star picker (radio group for accessibility) */}
      <div className="mt-3 flex items-center gap-1" role="radiogroup" aria-label="Rating">
        {STARS.map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={rating === star}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            className="rounded p-0.5 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <Star
              aria-hidden="true"
              className={cn(
                "size-6 transition-colors",
                star <= shownRating
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground/50"
              )}
            />
          </button>
        ))}
      </div>

      <textarea
        value={review}
        onChange={(event) => setReview(event.target.value)}
        maxLength={MAX_REVIEW_LENGTH}
        rows={3}
        placeholder="How was the repair? What went well?"
        disabled={submitting}
        className="mt-3 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
      />
      <p className="mt-1 text-right text-xs text-muted-foreground">
        {review.length}/{MAX_REVIEW_LENGTH}
      </p>

      <div className="mt-2 flex gap-2">
        <Button type="submit" disabled={submitting} className="h-9 rounded-full">
          {submitting && (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          )}
          Submit review
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={submitting}
          className="h-9 rounded-full"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
