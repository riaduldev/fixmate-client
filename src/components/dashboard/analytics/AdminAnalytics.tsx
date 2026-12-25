"use client";

import { useApi } from "@/hooks/use-api";
import { StatusCount } from "@/types/analytics";
import { MonthlyPoint } from "@/types/analytics";
import { BookingActivitySummary } from "@/types/analytics";
import { getStatusStyle } from "@/lib/status-config";
import { formatCurrency, formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/ui/status-badge";
import StatsCard from "@/components/ui/stats-card";
import BarChartCard from "@/components/dashboard/charts/BarChartCard";
import ErrorState from "@/components/dashboard/ErrorState";
import StatsSkeleton from "@/components/skeletons/StatsSkeleton";
import { Users, UserRound, Wrench, Layers, CalendarCheck, Receipt } from "lucide-react";

function statusCountToDatum(sc: StatusCount) {
  const { status } = sc;
  const { color } = getStatusStyle(status);
  return { name: status, value: sc.count, color };
}

function monthlyPointToDatum(mp: MonthlyPoint) {
  return { name: mp.month, value: mp.value };
}

function RecentBookingRow({ booking }: { booking: BookingActivitySummary }) {
  const { serviceTitle, status, createdAt } = booking;
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{serviceTitle}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {formatDateTime(createdAt)}
        </p>
      </div>
      <StatusBadge status={status} />
    </li>
  );
}

export default function AdminAnalytics() {
  const { data, error, loading, refetch } = useApi<
    import("@/types/analytics").AdminAnalyticsData
  >("/api/analytics/admin");

  if (loading) return <StatsSkeleton cards={6} />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const a = data;
  if (!a) return <p className="text-red-500 dark:text-red-400">Failed to load analytics.</p>;

  const statCards = [
    { label: "Total users", value: String(a.users), icon: Users },
    { label: "Total customers", value: String(a.customers), icon: UserRound },
    { label: "Total technicians", value: String(a.technicians), icon: Wrench },
    { label: "Total services", value: String(a.services), icon: Layers },
    { label: "Total bookings", value: String(a.bookings?.total ?? 0), icon: CalendarCheck },
    { label: "Revenue", value: formatCurrency(a.revenue ?? 0, "$0"), icon: Receipt },
  ];

  const statusData = (a.bookingStatusDistribution ?? []).map(statusCountToDatum);
  const monthlyData = (a.monthlyRevenue ?? []).map(monthlyPointToDatum);
  const recentBookings = a.recentBookings ?? [];

  return (
    <section className="space-y-8">
      <section
        aria-label="Overview statistics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {statCards.map((c, i) => (
          <StatsCard
            key={i}
            label={c.label}
            value={c.value}
            icon={c.icon}
          />
        ))}
      </section>

      <section>
        <h2 className="font-heading text-lg font-semibold text-foreground mb-3">
          Monthly revenue
        </h2>
        <BarChartCard
          title=""
          data={monthlyData}
          valuePrefix="$"
          emptyMessage="No paid transactions yet."
        />
      </section>

      <section>
        <h2 className="font-heading text-lg font-semibold text-foreground mb-3">
          Booking status distribution
        </h2>
        <BarChartCard
          title=""
          data={statusData}
          emptyMessage="No bookings yet."
        />
      </section>

      <section aria-label="Recent bookings">
        <h2 className="font-heading text-lg font-semibold text-foreground mb-3">
          Recent bookings
        </h2>
        {recentBookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No bookings yet.</p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {recentBookings.map((b) => (
              <RecentBookingRow key={b.id} booking={b} />
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
