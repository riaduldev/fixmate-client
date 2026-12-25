"use client";

import Link from "next/link";
import {
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Inbox,
  Wallet,
} from "lucide-react";

import { useApi } from "@/hooks/use-api";
import type {
  BookingActivitySummary,
  MonthlyPoint,
  TechnicianAnalyticsData,
} from "@/types/analytics";
import { formatCurrency, formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/ui/status-badge";
import StatsCard from "@/components/ui/stats-card";
import BarChartCard from "@/components/dashboard/charts/BarChartCard";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import StatsSkeleton from "@/components/skeletons/StatsSkeleton";

function monthlyPointToDatum(point: MonthlyPoint) {
  return { name: point.month, value: point.value };
}

function RecentBookingRow({ booking }: { booking: BookingActivitySummary }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">
          {booking.serviceTitle}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
          {formatDateTime(booking.createdAt)}
        </p>
      </div>
      <StatusBadge status={booking.status} />
    </li>
  );
}

export default function TechnicianAnalytics() {
  const { data, error, loading, refetch } = useApi<TechnicianAnalyticsData>(
    "/api/analytics/technician"
  );

  if (loading) {
    return (
      <div role="status">
        <span className="sr-only">Loading technician analytics...</span>
        <StatsSkeleton cards={5} className="xl:grid-cols-5" />
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) {
    return (
      <ErrorState
        message="Analytics data is unavailable. Please try again."
        onRetry={refetch}
      />
    );
  }

  const statCards = [
    { label: "Total bookings", value: String(data.totalBookings), icon: CalendarCheck },
    {
      label: "Pending requests",
      value: String(data.pendingBookings),
      hint: "Waiting for your response",
      icon: Inbox,
    },
    {
      label: "In progress",
      value: String(data.inProgressBookings),
      hint: "Jobs currently underway",
      icon: Clock,
    },
    {
      label: "Completed jobs",
      value: String(data.completedJobs),
      icon: CheckCircle2,
    },
    {
      label: "Total earnings",
      value: formatCurrency(data.totalEarnings, "$0"),
      icon: Wallet,
    },
  ];

  const monthlyData = (data.monthlyCompleted ?? []).map(monthlyPointToDatum);
  const recentBookings = data.recentBookings ?? [];

  return (
    <section className="space-y-8">
      <section
        aria-label="Overview statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        {statCards.map((card) => (
          <StatsCard
            key={card.label}
            label={card.label}
            value={card.value}
            hint={card.hint}
            icon={card.icon}
          />
        ))}
      </section>

      <BarChartCard
        title="Completed jobs by month"
        description="Track how many jobs you have completed over time."
        data={monthlyData}
        emptyMessage="Completed jobs will appear here once you finish your first booking."
      />

      <section aria-labelledby="recent-bookings-heading">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="recent-bookings-heading"
            className="font-heading text-lg font-semibold text-foreground"
          >
            Recent bookings
          </h2>
          {recentBookings.length > 0 && (
            <Link
              href="/dashboard/technician/requests"
              className="shrink-0 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              View all
            </Link>
          )}
        </div>

        <div className="mt-3">
          {recentBookings.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No booking activity yet"
              message="Customer requests and their latest updates will appear here."
              action={
                <Link
                  href="/dashboard/technician/add-service"
                  className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  Add a service
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              {recentBookings.map((booking) => (
                <RecentBookingRow key={booking.id} booking={booking} />
              ))}
            </ul>
          )}
        </div>
      </section>
    </section>
  );
}
