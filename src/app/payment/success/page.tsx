import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Payment Successful | FixMate",
  description: "Your FixMate payment was completed successfully.",
};

/**
 * /payment/success
 *
 * Informational page shown after the payment provider redirects back.
 * It never changes any payment status itself — the backend verifies the
 * payment (e.g. via the provider's webhook) before anything is marked paid.
 */
export default function PaymentSuccessPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg shadow-slate-900/5">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
          Payment successful
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Thanks! Your payment was completed. The final status is confirmed by
          the payment provider, and your booking will be updated once the
          server verifies it.
        </p>

        <div className="mt-7 flex flex-col gap-2">
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#4F46E5] px-6 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
          >
            View My Bookings
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 px-6 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
