import { Quote, Star } from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";

/**
 * Illustrative sample stories only. There is no real review data in the
 * system yet, so these are clearly labelled as samples (see caption below)
 * and must be replaced with real reviews when that feature exists.
 */
const SAMPLE_TESTIMONIALS = [
  {
    quote:
      "Booked a phone screen repair in the morning and it was fixed the same day. The price was clear from the start.",
    name: "Sample Customer",
    detail: "Smartphone repair",
  },
  {
    quote:
      "The technician explained the washing machine fault properly and only charged after the repair was tested and working.",
    name: "Sample Customer",
    detail: "Washing machine repair",
  },
  {
    quote:
      "Booking took two minutes and I could track everything until the AC cooling was back to normal.",
    name: "Sample Customer",
    detail: "Air conditioner service",
  },
];

export default function Testimonials() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="What Customers Say"
          subtitle="Sample stories shown for illustration."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <figure
              key={item.quote}
              className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <Quote className="size-7 text-primary/25" aria-hidden="true" />
              <div
                className="mt-3 flex gap-0.5 text-amber-400"
                aria-label="Illustrative five-star rating"
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    className="size-4 fill-current"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-5 border-t border-border pt-4">
                <span className="block text-sm font-semibold text-foreground">
                  {item.name}
                </span>
                <span className="block text-xs text-muted-foreground">{item.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
