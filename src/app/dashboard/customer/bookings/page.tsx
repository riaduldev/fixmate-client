"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarCheck, Loader2, MapPin, Wrench } from "lucide-react";
import { toast } from "sonner";

import { ApiError, authFetch } from "@/lib/auth-fetch";
import { formatCurrency, formatDate } from "@/lib/format";
import { useApi } from "@/hooks/use-api";
import type { Booking } from "@/types/booking";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import LoadingRows from "@/components/dashboard/LoadingRows";
import { Button } from "@/components/ui/button";

export default function CustomerBookingsPage() {
  const { data, error, loading, refetch } = useApi<Booking[]>("/api/bookings/mine");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  async function cancelBooking(id: string) {
    setCancellingId(id);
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
      setCancellingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="My Bookings"
        description="Every repair request you have sent, in one place."
      />

      {loading ? (
        <LoadingRows rows={3} className="h-28" />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings yet"
          description="Book a repair and your requests and their status will be listed here."
          action={
            <Link
              href="/services"
              className="inline-flex h-10 items-center rounded-full bg-[#4F46E5] px-5 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
            >
              Browse Services
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {data.map((booking) => {
            const canCancel =
              booking.status === "pending" || booking.status === "accepted";
            const busy = cancellingId === booking.id;

            return (
              <li
                key={booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-slate-900">
                      {booking.serviceTitle}
                    </h2>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Wrench className="size-4" aria-hidden="true" />
                        {booking.technicianName ?? "Verified Technician"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarCheck className="size-4" aria-hidden="true" />
                        Preferred: {formatDate(booking.preferredDate)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={booking.status} />
                    <StatusBadge status={booking.paymentStatus} />
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  <p className="flex items-start gap-1.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden="true" />
                    {booking.address}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-slate-500">
                    {booking.issueDescription}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-500">
                    Starting price:{" "}
                    <span className="font-semibold text-slate-800">
                      {formatCurrency(booking.startingPrice)}
                    </span>
                    <span className="mx-2 text-slate-300">·</span>
                    Requested {formatDate(booking.createdAt)}
                  </p>
                  {canCancel && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void cancelBooking(booking.id)}
                      disabled={busy}
                      className="h-9 rounded-full text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                      Cancel Booking
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
