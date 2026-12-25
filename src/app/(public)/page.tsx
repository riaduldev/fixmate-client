import { Suspense } from "react";
import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import FeaturedServices, {
  FeaturedServicesSkeleton,
} from "@/components/home/FeaturedServices";
import HowItWorks from "@/components/home/HowItWorks";
import Categories from "@/components/home/Categories";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import Testimonials, {
  TestimonialsSkeleton,
} from "@/components/home/Testimonials";
import SectionHeading from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "FixMate | Smart Device & Home Appliance Repair",
  description:
    "Find verified repair technicians for smartphones, laptops, ACs, refrigerators, TVs and more. Pay only after the service is completed.",
};

/**
 * Home page (/): hero, dynamic featured services (latest 6 approved +
 * available, streamed in behind Suspense), how-it-works, categories,
 * trust points and the latest real customer reviews (also streamed in
 * behind Suspense; hidden until the first review exists).
 */
export default function HomePage() {
  return (
    <main>
      <Hero />

      {/* Featured services fetch real data; Suspense shows skeletons meanwhile */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="Featured Repair Services"
            subtitle="Explore our latest approved repair services from trusted technicians."
          />
          <div className="mt-12">
            <Suspense fallback={<FeaturedServicesSkeleton />}>
              <FeaturedServices />
            </Suspense>
          </div>
        </div>
      </section>

      <HowItWorks />
      <Categories />
      <WhyChooseUs />

      {/* Latest real reviews fetch on the server; skeleton while loading,
          and the section hides itself when there are no reviews yet. */}
      <Suspense fallback={<TestimonialsSkeleton />}>
        <Testimonials />
      </Suspense>
    </main>
  );
}
