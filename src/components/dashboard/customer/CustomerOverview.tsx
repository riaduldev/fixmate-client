"use client";

import Link from "next/link";
import { CalendarCheck, CheckCircle2, Clock, Wallet } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { ACTIVE_BOOKING_STATUSES } from "@/lib/booking-status";
import { formatCurrency, formatDate } from "@/lib/format";
import { isPaidPayment } from "@/lib/payment-status";
import type { Booking } from "@/types/booking";
import type { Payment } from "@/types/admin";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import LoadingRows from "@/components/dashboard/LoadingRows";

/**
 * Statistics + recent bookings for the customer dashboard.
 * Counts are computed from the real API data (no invented numbers).
 */
export default function CustomerOverview() {
  const bookings = useApi<Booking[]>("/api/bookings/mine");
  const payments = useApi<Payment[]>("/api/payments/mine");

  if (bookings.loading || payments.loading) {
    return <LoadingRows rows={2} className="h-28" />;
  }

  const error = bookings.error ?? payments.error;
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          bookings.refetch();
          payments.refetch();
        }}
      />
    );
  }

  const bookingList = bookings.data ?? [];
  const active = bookingList.filter((booking) =>
    ACTIVE_BOOKING_STATUSES.includes(booking.status)
  ).length;
  const completed = bookingList.filter(
    (booking) => booking.status === "completed"
  ).length;
  const paid = (payments.data ?? [])
    .filter(isPaidPayment)
    .reduce((sum, payment) => sum + (payment.amount ?? 0), 0);

  const recent = bookingList.slice(0, 3);

  return (
    <div className="space-y-8">
      <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total bookings" value={String(bookingList.length)} icon={CalendarCheck} />
        <StatCard label="Active" value={String(active)} hint="Requested, accepted or in progress" icon={Clock} />
        <StatCard label="Completed repairs" value={String(completed)} icon={CheckCircle2} />
        <StatCard label="Total paid" value={formatCurrency(paid, "$0")} icon={Wallet} />
      </section>

      <section aria-labelledby="recent-bookings-heading">
        <div className="flex items-center justify-between">
          <h2 id="recent-bookings-heading" className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
            Recent bookings
          </h2>
          {bookingList.length > 0 && (
            <Link
              href="/dashboard/customer/bookings"
              className="text-sm font-medium text-[#4F46E5] hover:underline"
            >
              View all
            </Link>
          )}
        </div>
        <div className="mt-3">
          {recent.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No bookings yet"
              description="Your repair requests will appear here once you book a service."
              action={
                <Link
                  href="/services"
                  className="inline-flex h-10 items-center rounded-full bg-[#4F46E5] px-5 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
                >
                  Find a Service
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {recent.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-800">
                      {booking.serviceTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {booking.technicianName ?? "Verified Technician"} ·{" "}
                      {formatDate(booking.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
