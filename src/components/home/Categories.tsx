import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/constants/categories";
import SectionHeading from "@/components/ui/section-heading";

/**
 * Popular categories. The whole card is a link to /services filtered by
 * that exact category value (?category=…), which the services page reads.
 */
export default function Categories() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Popular Repair Categories"
          subtitle="Find the right experts for all your device and home appliance repair needs."
        />

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {CATEGORIES.map((category) => (
            <Link
              key={category.label}
              href={`/services?category=${encodeURIComponent(category.label)}`}
              className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none sm:p-5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground sm:size-12">
                <category.icon className="size-6" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 truncate font-semibold text-foreground">
                {category.label}
              </span>
              <ArrowRight
                className="size-4 shrink-0 text-primary opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
