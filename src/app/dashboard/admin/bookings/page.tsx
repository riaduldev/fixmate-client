"use client";

import { useState } from "react";
import { CalendarCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useApi } from "@/hooks/use-api";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Booking } from "@/types/booking";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import LoadingRows from "@/components/dashboard/LoadingRows";
import { Button } from "@/components/ui/button";

const STATUS_FILTERS = ["all", "pending", "accepted", "completed", "cancelled"] as const;

export default function AdminBookingsPage() {
  const { data, error, loading, refetch } = useApi<Booking[]>("/api/admin/bookings");
  const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const bookings = (data ?? []).filter(
    (booking) => filter === "all" || booking.status === filter
  );

  async function cancelBooking(id: string) {
    setBusyId(id);
    try {
      await authFetch(`/api/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled" }),
      });
      toast.success("Booking cancelled.");
      refetch();
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not cancel the booking. Please try again."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="Manage Bookings"
        description="All repair requests across customers and technicians."
      />

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="admin-booking-filter" className="text-sm text-slate-500">
          Filter
        </label>
        <select
          id="admin-booking-filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value as (typeof STATUS_FILTERS)[number])}
          className="h-10 rounded-lg border border-input bg-transparent px-3 text-sm text-slate-800 outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {STATUS_FILTERS.map((status) => (
            <option key={status} value={status}>
              {status === "all" ? "All statuses" : status[0].toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingRows rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings found"
          description={
            filter === "all"
              ? "Customer booking requests will appear here."
              : `There are no ${filter} bookings right now.`
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Service</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Customer</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Technician</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Date</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Price</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((booking) => {
                  const canCancel =
                    booking.status === "pending" || booking.status === "accepted";
                  return (
                    <tr key={booking.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="max-w-48 px-5 py-3.5">
                        <p className="truncate font-medium text-slate-800">{booking.serviceTitle}</p>
                        <p className="text-xs text-slate-500">{booking.serviceCategory}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-slate-700">{booking.customerName}</p>
                        <p className="text-xs text-slate-500">{booking.customerEmail}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {booking.technicianName ?? "—"}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {formatDate(booking.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-700">
                        {formatCurrency(booking.startingPrice, "—")}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {canCancel ? (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => void cancelBooking(booking.id)}
                            disabled={busyId === booking.id}
                            className="h-8 rounded-full px-3 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            {busyId === booking.id && (
                              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                            )}
                            Cancel
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
