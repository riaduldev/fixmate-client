import { connection } from "next/server";
import { Quote, Star } from "lucide-react";
import { getLatestReviews } from "@/lib/api";
import SectionHeading from "@/components/ui/section-heading";
import { cn } from "@/lib/utils";

/**
 * "What Customers Say": the newest REAL customer reviews (only completed +
 * paid bookings can be reviewed), fetched on the server from
 * GET /api/reviews/latest. Rendered inside <Suspense> by the home page so
 * the skeleton shows while the fetch runs.
 *
 * This is a decorative trust section, so it never breaks the page: on a
 * fetch failure — or when the platform has no reviews yet — it renders
 * nothing instead of falling back to fake/sample testimonials.
 */
export default async function Testimonials() {
  // Wait for a real request (outside try/catch on purpose): this stops
  // prerendering here so the build never calls the API, and the page's
  // <Suspense> skeleton shows until the fetch finishes at request time.
  await connection();

  let reviews;
  try {
    reviews = await getLatestReviews(3);
  } catch (error) {
    console.error("Failed to load latest reviews:", error);
    return null;
  }

  if (reviews.length === 0) {
    return null;
  }

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="What Customers Say"
          subtitle="Real reviews from completed and paid repairs."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {reviews.map((item) => (
            <figure
              key={item.id}
              className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <Quote className="size-7 text-primary/25" aria-hidden="true" />
              <div
                className="mt-3 flex gap-0.5"
                role="img"
                aria-label={`Rated ${item.rating} out of 5`}
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    aria-hidden="true"
                    className={cn(
                      "size-4",
                      index < item.rating
                        ? "fill-amber-400 text-amber-400"
                        : "fill-transparent text-muted-foreground/40"
                    )}
                  />
                ))}
              </div>
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                “{item.review}”
              </blockquote>
              <figcaption className="mt-5 border-t border-border pt-4">
                <span className="block text-sm font-semibold text-foreground">
                  {item.customerName}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {item.serviceTitle || "FixMate service"}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Card skeletons shown by Suspense while the reviews fetch runs. */
export function TestimonialsSkeleton() {
  return (
    <section className="py-16 sm:py-20" aria-hidden="true">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mx-auto mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="size-7 animate-pulse rounded bg-muted" />
              <div className="mt-3 flex gap-1">
                {Array.from({ length: 5 }).map((_, starIndex) => (
                  <div
                    key={starIndex}
                    className="size-4 animate-pulse rounded-full bg-muted"
                  />
                ))}
              </div>
              <div className="mt-4 space-y-2">
                <div className="h-3.5 animate-pulse rounded bg-muted" />
                <div className="h-3.5 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-3.5 w-1/2 animate-pulse rounded bg-muted" />
              </div>
              <div className="mt-5 space-y-2 border-t border-border pt-4">
                <div className="h-3.5 w-1/3 animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
