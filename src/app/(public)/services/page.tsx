import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { CircleAlert, SearchX, X } from "lucide-react";
import { getServices } from "@/lib/api";
import ServiceCard, {
  ServiceCardSkeleton,
} from "@/components/services/ServiceCard";

/**
 * /services — lists approved, available services, optionally filtered by
 * the ?category= or ?q= query params (used by the home page category
 * cards and hero search box).
 */
export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const hasFilter = Boolean(category || q);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Services
      </h1>
      <p className="mt-3 max-w-2xl text-slate-500">
        {category
          ? `Showing ${category} repair services from verified technicians.`
          : q
            ? `Search results for “${q}”.`
            : "Browse approved repair services from trusted technicians."}
      </p>

      {hasFilter && (
        <Link
          href="/services"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-[#4F46E5] ring-1 ring-indigo-100 transition-colors hover:bg-indigo-100"
        >
          <X className="size-4" aria-hidden="true" />
          Clear filter
        </Link>
      )}

      <div className="mt-10">
        <Suspense fallback={<ServicesGridSkeleton />}>
          <ServicesResults category={category} q={q} />
        </Suspense>
      </div>
    </main>
  );
}

/** Fetches and renders the filtered results (streamed behind Suspense). */
async function ServicesResults({
  category,
  q,
}: {
  category?: string;
  q?: string;
}) {
  // Wait for a real request (outside try/catch on purpose) so prerendering
  // stops here and the Suspense skeleton shows until the fetch resolves.
  await connection();

  let services;
  try {
    services = await getServices({ category, q, limit: 20 });
  } catch (error) {
    console.error("Failed to load services:", error);
    return (
      <div
        role="alert"
        className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center"
      >
        <CircleAlert className="size-10 text-red-500" aria-hidden="true" />
        <h2 className="mt-3 font-semibold text-red-700">Could not load services</h2>
        <p className="mt-1 text-sm text-red-600">
          Please check your connection and try again in a moment.
        </p>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
        <SearchX className="size-10 text-slate-400" aria-hidden="true" />
        <h2 className="mt-3 font-semibold text-slate-800">No services found</h2>
        <p className="mt-1 text-sm text-slate-500">
          {category || q
            ? "Nothing matches this filter yet. Try another category or search."
            : "Approved repair services will appear here soon. Please check back later."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </div>
  );
}

/** Skeleton grid shown while the filter results are loading. */
function ServicesGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <ServiceCardSkeleton key={index} />
      ))}
    </div>
  );
}
