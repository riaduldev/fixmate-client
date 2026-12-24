"use client";

import { useState } from "react";
import { CalendarCheck } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { formatCurrency, formatDate } from "@/lib/format";
import { bookingStatusLabel } from "@/lib/booking-status";
import type { Booking, BookingStatus } from "@/types/booking";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/ui/status-badge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import TableSkeleton from "@/components/skeletons/TableSkeleton";

const STATUS_FILTERS: { value: "all" | BookingStatus; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

/**
 * Read-only overview of every booking on the platform.
 * Status changes belong to the customer/technician flows, not to admins.
 */
export default function AdminBookingsPage() {
  const { data, error, loading, refetch } = useApi<Booking[]>("/api/admin/bookings");
  const [filter, setFilter] = useState<"all" | BookingStatus>("all");

  const bookings = (data ?? []).filter(
    (booking) => filter === "all" || booking.status === filter
  );

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="All Bookings"
        description="Every repair request across customers and technicians."
      />

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="admin-booking-filter" className="text-sm text-muted-foreground">
          Filter
        </label>
        <select
          id="admin-booking-filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value as "all" | BookingStatus)}
          className="h-10 rounded-lg border border-input bg-transparent px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {STATUS_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings found"
          message={
            filter === "all"
              ? "Customer booking requests will appear here."
              : `There are no ${bookingStatusLabel(filter).toLowerCase()} bookings right now.`
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <p className="px-4 py-2 text-xs text-muted-foreground sm:hidden">
            Scroll horizontally to view all columns.
          </p>
          <div
            role="region"
            aria-label="All bookings table"
            tabIndex={0}
            className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50"
          >
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-muted text-xs tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Service</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Customer</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Technician</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Preferred date</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Payment</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Base price</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Final amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="transition-colors hover:bg-muted/70">
                    <td className="max-w-48 px-5 py-3.5">
                      <p className="truncate font-medium text-foreground">{booking.serviceTitle}</p>
                      <p className="text-xs text-muted-foreground">{booking.serviceCategory}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-muted-foreground">{booking.customerName}</p>
                      <p className="text-xs text-muted-foreground">{booking.customerEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {booking.technicianName ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {formatDate(booking.preferredDate)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={booking.paymentStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-right text-muted-foreground">
                      {formatCurrency(booking.startingPrice, "—")}
                    </td>
                    <td className="px-5 py-3.5 text-right text-muted-foreground">
                      {formatCurrency(booking.finalAmount ?? null, "—")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
