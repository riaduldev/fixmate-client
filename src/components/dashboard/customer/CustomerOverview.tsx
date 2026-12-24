"use client";

import Link from "next/link";
import { CalendarCheck, CheckCircle2, Clock, Wallet } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { ACTIVE_BOOKING_STATUSES } from "@/lib/booking-status";
import { formatCurrency, formatDate } from "@/lib/format";
import { isPaidPayment } from "@/lib/payment-status";
import type { Booking } from "@/types/booking";
import type { Payment } from "@/types/admin";
import StatsCard from "@/components/ui/stats-card";
import StatusBadge from "@/components/ui/status-badge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import BarChartCard from "@/components/dashboard/charts/BarChartCard";
import StatsSkeleton from "@/components/skeletons/StatsSkeleton";

/**
 * Statistics + recent bookings for the customer dashboard.
 * Counts are computed from the real API data (no invented numbers).
 */
export default function CustomerOverview() {
  const bookings = useApi<Booking[]>("/api/bookings/mine");
  const payments = useApi<Payment[]>("/api/payments/mine");

  if (bookings.loading || payments.loading) {
    return <StatsSkeleton />;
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

  // Paid amount per service - real data from /api/payments/mine.
  const paymentsByService = Object.entries(
    (payments.data ?? []).filter(isPaidPayment).reduce<Record<string, number>>(
      (totals, payment) => {
        const title = payment.serviceTitle ?? "Other";
        totals[title] = (totals[title] ?? 0) + (payment.amount ?? 0);
        return totals;
      },
      {}
    )
  )
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const recent = bookingList.slice(0, 3);

  return (
    <div className="space-y-8">
      <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total bookings" value={String(bookingList.length)} icon={CalendarCheck} />
        <StatsCard label="Active" value={String(active)} hint="Requested, accepted or in progress" icon={Clock} />
        <StatsCard label="Completed repairs" value={String(completed)} icon={CheckCircle2} />
        <StatsCard label="Total paid" value={formatCurrency(paid, "$0")} icon={Wallet} />
      </section>

      <BarChartCard
        title="Payments by service"
        description="How much you have paid for each repair service."
        data={paymentsByService}
        valuePrefix="$"
        orientation="horizontal"
        height={Math.max(220, paymentsByService.length * 44)}
        emptyMessage="No payments yet - they appear here after you pay for a completed repair."
      />

      <section aria-labelledby="recent-bookings-heading">
        <div className="flex items-center justify-between">
          <h2 id="recent-bookings-heading" className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            Recent bookings
          </h2>
          {bookingList.length > 0 && (
            <Link
              href="/dashboard/customer/bookings"
              className="text-sm font-medium text-primary hover:underline"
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
              message="Your repair requests will appear here once you book a service."
              action={
                <Link
                  href="/services"
                  className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  Find a Service
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              {recent.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {booking.serviceTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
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
