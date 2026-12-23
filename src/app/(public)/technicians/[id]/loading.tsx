/**
 * Skeleton shown while the technician profile streams in.
 * Same blocks as the real page: header, services grid, reviews and info.
 */
export default function TechnicianProfileLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8" aria-hidden="true">
      <div className="h-4 w-28 animate-pulse rounded bg-muted" />

      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="h-20 animate-pulse bg-muted sm:h-24" />
        <div className="px-5 pb-8 sm:px-8">
          <div className="-mt-10 size-24 animate-pulse rounded-2xl border-4 border-card bg-muted sm:size-28" />
          <div className="mt-4 h-7 w-56 max-w-full animate-pulse rounded bg-muted" />
          <div className="mt-2 h-4 w-40 animate-pulse rounded bg-muted" />
          <div className="mt-5 flex flex-wrap gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-4 w-28 animate-pulse rounded bg-muted" />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <div className="h-6 w-48 animate-pulse rounded bg-muted" />
          <div className="grid gap-6 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl border border-border bg-muted/40"
              />
            ))}
          </div>
          <div className="h-6 w-40 animate-pulse rounded bg-muted" />
          <div className="h-40 animate-pulse rounded-2xl border border-border bg-muted/40" />
        </div>
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-muted/40" />
      </div>
    </main>
  );
}
