"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Inbox,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { toast } from "sonner";

import { useApi } from "@/hooks/use-api";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import { formatCurrency, formatDate } from "@/lib/format";
import { bookingStatusLabel } from "@/lib/booking-status";
import type { Booking, BookingStatus } from "@/types/booking";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/ui/status-badge";
import FinalAmountModal from "@/components/dashboard/FinalAmountModal";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Statuses shown in the toolbar. Rejected/cancelled stay under "All". */
const FILTERS: { value: "all" | BookingStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

const SUCCESS_MESSAGES: Record<string, string> = {
  accepted: "Request accepted.",
  rejected: "Request rejected.",
  "in-progress": "Work started.",
  completed: "Job marked as completed.",
};

export default function TechnicianRequestsPage() {
  const { data, error, loading, refetch } = useApi<Booking[]>(
    "/api/bookings/technician"
  );

  const [filter, setFilter] = useState<"all" | BookingStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [completing, setCompleting] = useState<Booking | null>(null);
  const [rejecting, setRejecting] = useState<Booking | null>(null);

  async function updateStatus(
    id: string,
    status: BookingStatus,
    finalAmount?: number
  ) {
    setBusyId(id);
    try {
      await authFetch(`/api/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify(
          finalAmount !== undefined ? { status, finalAmount } : { status }
        ),
      });
      toast.success(SUCCESS_MESSAGES[status] ?? "Booking updated.");
      setCompleting(null);
      setRejecting(null);
      refetch();
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not update the request. Please try again."
      );
    } finally {
      setBusyId(null);
    }
  }

  const visible =
    data?.filter((booking) => filter === "all" || booking.status === filter) ?? [];

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Manage Requests"
        description="Accept, reject and track the repair requests sent to you."
      />

      {/* Status filter */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter requests by status">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            aria-pressed={filter === option.value}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              filter === option.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/20 hover:text-primary"
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No requests yet"
          message="When a customer books one of your services, the request will appear here."
          action={
            <Link
              href="/dashboard/technician/my-services"
              className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              View My Services
            </Link>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={`No ${bookingStatusLabel(filter).toLowerCase()} requests`}
          message="Try another filter - every request is visible under All."
        />
      ) : (
        <ul className="space-y-3">
          {visible.map((booking) => {
            const busy = busyId === booking.id;

            return (
              <li
                key={booking.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-foreground">
                      {booking.serviceTitle}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Requested by {booking.customerName} on{" "}
                      {formatDate(booking.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={booking.status} />
                    <StatusBadge status={booking.paymentStatus} />
                  </div>
                </div>

                <div className="mt-3 grid gap-2 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground sm:grid-cols-2">
                  <p className="flex items-center gap-1.5">
                    <Phone className="size-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
                    {booking.phone}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail className="size-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
                    <span className="truncate">{booking.customerEmail}</span>
                  </p>
                  <p className="flex items-start gap-1.5 sm:col-span-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
                    {booking.address}
                  </p>
                  <p className="flex items-center gap-1.5 sm:col-span-2">
                    <CalendarCheck className="size-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
                    Preferred date: {formatDate(booking.preferredDate)}
                  </p>
                </div>

                <p className="mt-3 text-sm text-muted-foreground">{booking.issueDescription}</p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    Base price:{" "}
                    <span className="font-semibold text-foreground">
                      {formatCurrency(booking.startingPrice)}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      className="h-9 rounded-full"
                      render={
                        <Link
                          href={`/dashboard/technician/bookings/${booking.id}/messages`}
                        />
                      }
                      nativeButton={false}
                    >
                      <MessageCircle className="size-4" aria-hidden="true" />
                      Messages
                    </Button>
                    {booking.status === "requested" && (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setRejecting(booking)}
                          disabled={busy}
                          className="h-9 rounded-full text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300"
                        >
                          Reject
                        </Button>
                        <Button
                          type="button"
                          onClick={() => void updateStatus(booking.id, "accepted")}
                          disabled={busy}
                          className="h-9 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                          Accept Request
                        </Button>
                      </>
                    )}

                    {booking.status === "accepted" && (
                      <Button
                        type="button"
                        onClick={() => void updateStatus(booking.id, "in-progress")}
                        disabled={busy}
                        className="h-9 rounded-full bg-sky-600 text-white hover:bg-sky-700"
                      >
                        {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                        Start Work
                      </Button>
                    )}

                    {booking.status === "in-progress" && (
                      <Button
                        type="button"
                        onClick={() => setCompleting(booking)}
                        disabled={busy}
                        className="h-9 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        Mark Completed
                      </Button>
                    )}

                    {booking.status === "completed" && (
                      <span
                        className={
                          booking.paymentStatus === "paid"
                            ? "inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200 dark:ring-emerald-800"
                            : "inline-flex items-center rounded-full bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 ring-1 ring-amber-200 dark:ring-amber-800"
                        }
                      >
                        {booking.paymentStatus === "paid"
                          ? "Payment received"
                          : "Awaiting customer payment"}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {completing && (
        <FinalAmountModal
          serviceTitle={completing.serviceTitle}
          initialAmount={completing.startingPrice}
          loading={busyId === completing.id}
          onCancel={() => setCompleting(null)}
          onConfirm={(amount) =>
            void updateStatus(completing.id, "completed", amount)
          }
        />
      )}

      {rejecting && (
        <ConfirmModal
          title="Reject this request?"
          message={`The request for "${rejecting.serviceTitle}" from ${rejecting.customerName} will be rejected. This cannot be undone.`}
          confirmLabel="Reject Request"
          cancelLabel="Keep Request"
          loading={busyId === rejecting.id}
          destructive
          onConfirm={() => void updateStatus(rejecting.id, "rejected")}
          onCancel={() => setRejecting(null)}
        />
      )}
    </div>
  );
}
