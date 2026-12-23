import Link from "next/link";
import { connection } from "next/server";
import { CircleAlert, SearchX } from "lucide-react";
import { getFeaturedServices } from "@/lib/api";
import ServiceCard, { ServiceCardSkeleton } from "@/components/services/ServiceCard";
import EmptyState from "@/components/dashboard/EmptyState";

/**
 * The 6 newest approved + available services, fetched on the server.
 * Rendered inside <Suspense> by the home page so the skeleton shows
 * while this fetch is running. Handles its own error/empty states so
 * a backend problem never breaks the rest of the page.
 */
export default async function FeaturedServices() {
  // Wait for a real request (outside try/catch on purpose): this stops
  // prerendering here so the build never calls the API, and the page's
  // <Suspense> skeleton shows until the fetch finishes at request time.
  await connection();

  let services;
  try {
    services = await getFeaturedServices();
  } catch (error) {
    console.error("Failed to load featured services:", error);
    return (
      <div
        role="alert"
        className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center"
      >
        <CircleAlert className="size-10 text-red-500" aria-hidden="true" />
        <h3 className="mt-3 font-semibold text-red-700">
          Could not load services
        </h3>
        <p className="mt-1 text-sm text-red-600">
          Please check your connection and try again in a moment.
        </p>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="No services available yet"
        message="Approved repair services will appear here soon. Please check back later."
        action={
          <Link
            href="/services"
            className="inline-flex h-10 items-center rounded-full border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
          >
            Browse Services
          </Link>
        }
      />
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/services"
          className="inline-flex h-11 items-center rounded-full border border-slate-300 bg-white px-6 text-sm font-medium text-slate-700 transition-colors hover:border-[#4F46E5] hover:text-[#4F46E5] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
        >
          View All Services
        </Link>
      </div>
    </>
  );
}

/** Skeleton grid shown by Suspense while featured services load. */
export function FeaturedServicesSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <ServiceCardSkeleton key={index} />
      ))}
    </div>
  );
}
