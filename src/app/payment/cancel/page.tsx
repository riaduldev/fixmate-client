import Link from "next/link";
import type { Metadata } from "next";
import { RotateCcw, XCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Payment Cancelled | FixMate",
  description: "Your FixMate payment was cancelled.",
};

/**
 * /payment/cancel
 *
 * Informational page shown when the customer leaves the payment provider
 * without paying. Nothing is changed from the frontend: no booking or
 * payment status is modified here.
 */
export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-lg shadow-slate-900/5">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300">
          <XCircle className="size-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
          Payment cancelled
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          No payment was taken. You can return to your bookings and try again
          whenever you are ready.
        </p>

        <div className="mt-7 flex flex-col gap-2">
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try Again
          </Link>
          <Link
            href="/services"
            className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Browse Services
          </Link>
        </div>
      </div>
    </main>
  );
}
