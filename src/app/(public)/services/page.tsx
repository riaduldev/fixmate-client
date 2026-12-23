import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { CircleAlert, SearchX } from "lucide-react";
import { getServices } from "@/lib/api";
import ServiceCard, {
  ServiceCardSkeleton,
} from "@/components/ui/service-card";
import ServicesFilters from "@/components/services/ServicesFilters";
import EmptyState from "@/components/dashboard/EmptyState";

interface ServicesSearchParams {
  category?: string;
  search?: string;
  mode?: string;
  area?: string;
  sort?: string;
}

/**
 * /services — lists approved, available services. The URL query string is
 * the single source of truth: every filter is forwarded to the backend API,
 * which searches, filters and sorts with MongoDB (see fix-mate-server).
 */
export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<ServicesSearchParams>;
}) {
  const { category, search, mode, area, sort } = await searchParams;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Services
      </h1>
      <p className="mt-3 max-w-2xl text-slate-500">
        Browse approved repair services from verified technicians. Search,
        filter and sort to find the right repair.
      </p>

      <ServicesFilters current={{ search, category, mode, area, sort }} />

      <div className="mt-10">
        <Suspense fallback={<ServicesGridSkeleton />}>
          <ServicesResults
            category={category}
            search={search}
            mode={mode}
            area={area}
            sort={sort}
          />
        </Suspense>
      </div>
    </main>
  );
}

/** Fetches the filtered services from the backend API. */
async function ServicesResults({
  category,
  search,
  mode,
  area,
  sort,
}: ServicesSearchParams) {
  // Wait for a real request (outside try/catch on purpose) so prerendering
  // stops here and the Suspense skeleton shows until the fetch resolves.
  await connection();

  let services;
  try {
    services = await getServices({ category, search, mode, area, sort, limit: 20 });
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
    const filtering = Boolean(search || category || mode || area);
    return (
      <EmptyState
        icon={SearchX}
        title={filtering ? "No matching services" : "No repair services found"}
        message={
          filtering
            ? "Try adjusting your search or filters."
            : "Approved repair services will appear here soon. Please check back later."
        }
        action={
          filtering ? (
            <Link
              href="/services"
              className="inline-flex h-10 items-center rounded-full border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Clear Filters
            </Link>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {services.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </div>
  );
}

/** Skeleton grid shown while the services are loading. */
function ServicesGridSkeleton() {
  return (
    <div
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <ServiceCardSkeleton key={index} />
      ))}
    </div>
  );
}
