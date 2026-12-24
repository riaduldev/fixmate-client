import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { CircleAlert, SearchX } from "lucide-react";
import { getServices } from "@/lib/api";
import ServiceCard, {
  ServiceCardSkeleton,
} from "@/components/ui/service-card";
import ServicesFilters from "@/components/services/ServicesFilters";
import ServicesPagination from "@/components/services/ServicesPagination";
import EmptyState from "@/components/dashboard/EmptyState";

interface ServicesSearchParams {
  category?: string;
  search?: string;
  mode?: string;
  area?: string;
  sort?: string;
  /** 1-based page number; the server applies skip/limit. */
  page?: string;
}

/**
 * /services — lists approved, available services. The URL query string is
 * the single source of truth: every filter is forwarded to the backend API,
 * which searches, filters and sorts with MongoDB (see fix-mate-server).
 */
export default function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<ServicesSearchParams>;
}) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Services
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Browse approved repair services from verified technicians. Search,
        filter and sort to find the right repair.
      </p>

      <Suspense fallback={<ServicesContentSkeleton />}>
        <ServicesContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ServicesContent({
  searchParams,
}: {
  searchParams: Promise<ServicesSearchParams>;
}) {
  const { category, search, mode, area, sort, page } = await searchParams;

  return (
    <>
      <ServicesFilters current={{ search, category, mode, area, sort }} />

      <div className="mt-10">
        <Suspense fallback={<ServicesGridSkeleton />}>
          <ServicesResults
            category={category}
            search={search}
            mode={mode}
            area={area}
            sort={sort}
            page={page}
          />
        </Suspense>
      </div>
    </>
  );
}

/** Fetches the filtered services from the backend API. */
async function ServicesResults({
  category,
  search,
  mode,
  area,
  sort,
  page,
}: ServicesSearchParams) {
  // Wait for a real request (outside try/catch on purpose) so prerendering
  // stops here and the Suspense skeleton shows until the fetch resolves.
  await connection();

  const currentPage = Math.max(Number.parseInt(page ?? "1", 10) || 1, 1);

  let services;
  try {
    services = await getServices({
      category,
      search,
      mode,
      area,
      sort,
      page: currentPage,
    });
  } catch (error) {
    console.error("Failed to load services:", error);
    return (
      <div
        role="alert"
        className="flex flex-col items-center rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-6 py-10 text-center"
      >
        <CircleAlert className="size-10 text-red-500 dark:text-red-400" aria-hidden="true" />
        <h2 className="mt-3 font-semibold text-red-700 dark:text-red-300">Could not load services</h2>
        <p className="mt-1 text-sm text-red-600 dark:text-red-300">
          Please check your connection and try again in a moment.
        </p>
      </div>
    );
  }

  if (services.items.length === 0) {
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
              className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Clear Filters
            </Link>
          ) : undefined
        }
      />
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {services.items.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
      <ServicesPagination
        page={currentPage}
        totalPages={services.totalPages}
        current={{ search, category, mode, area, sort }}
      />
    </>
  );
}

/** Placeholder for the URL-dependent filters and results while they resolve. */
function ServicesContentSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mt-8 h-64 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="mt-10">
        <ServicesGridSkeleton />
      </div>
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
