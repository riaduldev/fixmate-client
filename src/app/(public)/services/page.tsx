import { Suspense } from "react";
import { connection } from "next/server";
import { CircleAlert, SearchX } from "lucide-react";
import { getServices } from "@/lib/api";
import { filterServices } from "@/lib/filter-services";
import ServiceCard, {
  ServiceCardSkeleton,
} from "@/components/services/ServiceCard";
import ServicesFilters from "@/components/services/ServicesFilters";

interface ServicesSearchParams {
  category?: string;
  q?: string;
  mode?: string;
  area?: string;
  sort?: string;
}

/**
 * /services — lists approved, available services. The URL query string is
 * the single source of truth for every filter:
 *   q / category  -> sent to the backend API
 *   mode / area / sort -> applied to the fetched list (not supported by
 *                         the backend yet, see lib/filter-services.ts)
 */
export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<ServicesSearchParams>;
}) {
  const { category, q, mode, area, sort } = await searchParams;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Services
      </h1>
      <p className="mt-3 max-w-2xl text-slate-500">
        Browse approved repair services from verified technicians. Search,
        filter and sort to find the right repair.
      </p>

      <ServicesFilters current={{ q, category, mode, area, sort }} />

      <div className="mt-10">
        <Suspense fallback={<ServicesGridSkeleton />}>
          <ServicesResults
            category={category}
            q={q}
            mode={mode}
            area={area}
            sort={sort}
          />
        </Suspense>
      </div>
    </main>
  );
}

/** Fetches the services, then applies the client-side filters/sorting. */
async function ServicesResults({
  category,
  q,
  mode,
  area,
  sort,
}: ServicesSearchParams) {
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

  const filtered = filterServices(services, { mode, area, sort });

  if (filtered.length === 0) {
    const filtering = Boolean(q || category || mode || area);
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
        <SearchX className="size-10 text-slate-400" aria-hidden="true" />
        <h2 className="mt-3 font-semibold text-slate-800">No services found</h2>
        <p className="mt-1 text-sm text-slate-500">
          {filtering
            ? "Nothing matches these filters. Try a different search, category or area."
            : "Approved repair services will appear here soon. Please check back later."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {filtered.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </div>
  );
}

/** Skeleton grid shown while the services are loading. */
function ServicesGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <ServiceCardSkeleton key={index} />
      ))}
    </div>
  );
}
