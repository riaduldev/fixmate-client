"use client"; // Error boundaries must be Client Components (Next.js requirement)

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

/**
 * Shown when a dashboard page (or a role layout below /dashboard) throws.
 * Living inside the dashboard segment keeps the sidebar/top-bar shell
 * alive and offers an in-place retry, instead of replacing the whole app
 * with the root error page. Errors thrown by /dashboard/layout itself are
 * still caught by the root error boundary above it.
 */
export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  // Log the error (including its digest) so it can be matched in server logs.
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300">
        <AlertTriangle className="size-7" />
      </span>
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        This part of your dashboard hit an unexpected error. Please try
        again — if the problem keeps happening, go back to the home page.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          Go to Home
        </Link>
      </div>
    </main>
  );
}
