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
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg shadow-slate-900/5">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <XCircle className="size-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
          Payment cancelled
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          No payment was taken. You can return to your bookings and try again
          whenever you are ready.
        </p>

        <div className="mt-7 flex flex-col gap-2">
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#4F46E5] px-6 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Return to My Bookings
          </Link>
          <Link
            href="/services"
            className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 px-6 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
          >
            Browse Services
          </Link>
        </div>
      </div>
    </main>
  );
}
