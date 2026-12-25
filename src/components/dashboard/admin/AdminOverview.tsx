"use client";

import { Layers, Receipt, Users, Wrench } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/format";
import { isPaidPayment } from "@/lib/payment-status";
import { getStatusStyle } from "@/lib/status-config";
import type { AdminStats, Payment } from "@/types/admin";
import StatsCard from "@/components/ui/stats-card";
import ErrorState from "@/components/dashboard/ErrorState";
import BarChartCard from "@/components/dashboard/charts/BarChartCard";
import StatsSkeleton from "@/components/skeletons/StatsSkeleton";

/** Live platform counters + charts for the admin dashboard. */
export default function AdminOverview() {
  const { data, error, loading, refetch } = useApi<AdminStats>("/api/admin/stats");
  const transactions = useApi<Payment[]>("/api/admin/transactions");

  if (loading || transactions.loading) {
    return <StatsSkeleton />;
  }
  const firstError = error ?? transactions.error;
  if (firstError) {
    return (
      <ErrorState
        message={firstError}
        onRetry={() => {
          refetch();
          transactions.refetch();
        }}
      />
    );
  }

  const stats = data;

  // Chart data - built from the real API responses, never invented.
  const bookingStatusData = stats
    ? [
        { key: "requested", label: "Requested", value: stats.bookings.requested },
        { key: "accepted", label: "Accepted", value: stats.bookings.accepted },
        { key: "in-progress", label: "In Progress", value: stats.bookings.inProgress },
        { key: "completed", label: "Completed", value: stats.bookings.completed },
        { key: "rejected", label: "Rejected", value: stats.bookings.rejected },
        { key: "cancelled", label: "Cancelled", value: stats.bookings.cancelled },
      ].map((item) => ({
        name: item.label,
        value: item.value,
        color: getStatusStyle(item.key).color,
      }))
    : [];

  const revenueByService = Object.entries(
    (transactions.data ?? []).filter(isPaidPayment).reduce<Record<string, number>>(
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

  return (
    <div className="space-y-6">
      <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total users" value={String(stats?.users ?? 0)} icon={Users} />
        <StatsCard
          label="Total technicians"
          value={String(stats?.technicians ?? 0)}
          icon={Wrench}
        />
        <StatsCard
          label="Pending services"
          value={String(stats?.services?.pending ?? 0)}
          hint="Waiting for approval"
          icon={Layers}
        />
        <StatsCard
          label="Revenue"
          value={formatCurrency(stats?.revenue ?? 0, "$0")}
          hint="From paid transactions"
          icon={Receipt}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <BarChartCard
          title="Bookings by status"
          description="Every booking on the platform, grouped by its current status."
          data={bookingStatusData}
        />
        <BarChartCard
          title="Revenue by service"
          description="Paid transactions grouped by service."
          data={revenueByService}
          valuePrefix="$"
          emptyMessage="No paid transactions yet."
        />
      </div>

      {stats && (
        <section
          aria-label="Status breakdown"
          className="grid gap-4 rounded-2xl border border-border bg-card p-5 text-sm shadow-sm sm:grid-cols-2"
        >
          <div>
            <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Services
            </h2>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-muted-foreground">
              <div className="flex justify-between rounded-lg bg-muted px-3 py-1.5">
                <dt>Approved</dt>
                <dd className="font-semibold text-foreground">{stats.services.approved}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-muted px-3 py-1.5">
                <dt>Pending</dt>
                <dd className="font-semibold text-foreground">{stats.services.pending}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-muted px-3 py-1.5">
                <dt>Rejected</dt>
                <dd className="font-semibold text-foreground">{stats.services.rejected}</dd>
              </div>
            </dl>
          </div>
          <div>
            <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Bookings
            </h2>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-muted-foreground">
              <div className="flex justify-between rounded-lg bg-muted px-3 py-1.5">
                <dt>Requested</dt>
                <dd className="font-semibold text-foreground">{stats.bookings.requested}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-muted px-3 py-1.5">
                <dt>Accepted</dt>
                <dd className="font-semibold text-foreground">{stats.bookings.accepted}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-muted px-3 py-1.5">
                <dt>In progress</dt>
                <dd className="font-semibold text-foreground">{stats.bookings.inProgress}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-muted px-3 py-1.5">
                <dt>Completed</dt>
                <dd className="font-semibold text-foreground">{stats.bookings.completed}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-muted px-3 py-1.5">
                <dt>Rejected</dt>
                <dd className="font-semibold text-foreground">{stats.bookings.rejected}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-muted px-3 py-1.5">
                <dt>Cancelled</dt>
                <dd className="font-semibold text-foreground">{stats.bookings.cancelled}</dd>
              </div>
            </dl>
          </div>
        </section>
      )}
    </div>
  );
}
