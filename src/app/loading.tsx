import CardSkeleton from "@/components/skeletons/CardSkeleton";

/**
 * Route-level skeleton for public pages while their content loads.
 * Composed from the reusable skeleton components.
 */
export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="space-y-3" aria-hidden="true">
        <div className="h-9 w-64 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-slate-100" />
      </div>

      <CardSkeleton
        count={8}
        className="mt-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      />
    </main>
  );
}
