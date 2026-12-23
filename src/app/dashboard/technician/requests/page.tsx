"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Inbox,
  Loader2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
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

export default function TechnicianRequestsPage() {
  const { data, error, loading, refetch } = useApi<Booking[]>(
    "/api/bookings/technician",
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateStatus(id: string, status: "accepted" | "completed") {
    setBusyId(id);
    try {
      await authFetch(`/api/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(
        status === "accepted"
          ? "Request accepted."
          : "Job marked as completed.",
      );
      refetch();
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not update the request. Please try again.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="Booking Requests"
        description="Customer requests waiting for your response."
      />

      {loading ? (
        <LoadingRows rows={3} className="h-32" />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No requests yet"
          description="When a customer books one of your services, the request will appear here."
          action={
            <Link
              href="/dashboard/technician/my-services"
              className="inline-flex h-10 items-center rounded-full border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
            >
              View My Services
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {data.map((booking) => {
            const busy = busyId === booking.id;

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
                    <p className="mt-1 text-sm text-slate-500">
                      Requested by {booking.customerName} on{" "}
                      {formatDate(booking.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="mt-3 grid gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:grid-cols-2">
                  <p className="flex items-center gap-1.5">
                    <Phone
                      className="size-4 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    {booking.phone}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail
                      className="size-4 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span className="truncate">{booking.customerEmail}</span>
                  </p>
                  <p className="flex items-start gap-1.5 sm:col-span-2">
                    <MapPin
                      className="mt-0.5 size-4 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    {booking.address}
                  </p>
                  <p className="flex items-center gap-1.5 sm:col-span-2">
                    <CalendarCheck
                      className="size-4 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    Preferred date: {formatDate(booking.preferredDate)}
                  </p>
                </div>

                <p className="mt-3 text-sm text-slate-600">
                  {booking.issueDescription}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-500">
                    Starting price:{" "}
                    <span className="font-semibold text-slate-800">
                      {formatCurrency(booking.startingPrice)}
                    </span>
                  </p>
                  <div className="flex gap-2">
                    {booking.status === "pending" && (
                      <Button
                        type="button"
                        onClick={() =>
                          void updateStatus(booking.id, "accepted")
                        }
                        disabled={busy}
                        className="h-9 rounded-full bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                      >
                        {busy && (
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                        )}
                        Accept Request
                      </Button>
                    )}
                    {booking.status === "accepted" && (
                      <Button
                        type="button"
                        onClick={() =>
                          void updateStatus(booking.id, "completed")
                        }
                        disabled={busy}
                        className="h-9 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        {busy && (
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                        )}
                        Mark Completed
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
