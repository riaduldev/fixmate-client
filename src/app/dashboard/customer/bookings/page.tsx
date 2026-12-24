"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CalendarCheck,
  CreditCard,
  Loader2,
  MapPin,
  MessageCircle,
  Star,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { ApiError, authFetch } from "@/lib/auth-fetch";
import { formatCurrency, formatDate } from "@/lib/format";
import { useApi } from "@/hooks/use-api";
import type { Booking } from "@/types/booking";
import PageHeader from "@/components/dashboard/PageHeader";
import BookingTimeline from "@/components/bookings/BookingTimeline";
import ReviewForm from "@/components/bookings/ReviewForm";
import StatusBadge from "@/components/ui/status-badge";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import { Button } from "@/components/ui/button";
import { DownloadInvoiceButton } from "@/components/payments/DownloadInvoiceButton";

export default function CustomerBookingsPage() {
  const { data, error, loading, refetch } = useApi<Booking[]>("/api/bookings/mine");

  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);
  /** Id of the booking whose review form is open. */
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  async function confirmCancel() {
    if (!bookingToCancel) return;

    setCancelling(true);
    try {
      await authFetch(`/api/bookings/${bookingToCancel.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled" }),
      });
      toast.success("Booking cancelled.");
      setBookingToCancel(null);
      refetch();
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not cancel the booking. Please try again."
      );
    } finally {
      setCancelling(false);
    }
  }

  async function payNow(booking: Booking) {
    setPayingId(booking.id);
    try {
      // The backend creates the Stripe Checkout session; we only follow
      // the URL it returns. Payment status is updated by its webhook.
      const { url } = await authFetch<{ url: string }>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({ bookingId: booking.id }),
        }
      );
      window.location.assign(url);
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not start the payment. Please try again."
      );
      setPayingId(null);
    }
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="My Bookings"
        description="Every repair request you have sent, in one place."
      />

      {loading ? (
        <TableSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings yet"
          message="Book a repair and your requests and their status will be listed here."
          action={
            <Link
              href="/services"
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Browse Services
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {data.map((booking) => {
            const canCancel = booking.status === "requested";
            const canPay =
              booking.status === "completed" && booking.paymentStatus === "unpaid";
            const canReview =
              booking.status === "completed" && booking.paymentStatus === "paid";
            const paying = payingId === booking.id;

            return (
              <li
                key={booking.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    {booking.serviceImage ? (
                      <Image
                        src={booking.serviceImage}
                        alt={booking.serviceTitle}
                        width={48}
                        height={48}
                        className="size-12 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                        <Wrench className="size-5" aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-foreground">
                        {booking.serviceTitle}
                      </h2>
                      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Wrench className="size-4" aria-hidden="true" />
                          {booking.technicianId ? (
                            <Link
                              href={`/technicians/${booking.technicianId}`}
                              className="transition-colors hover:text-primary hover:underline"
                            >
                              {booking.technicianName ?? "Verified Technician"}
                            </Link>
                          ) : (
                            booking.technicianName ?? "Verified Technician"
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarCheck className="size-4" aria-hidden="true" />
                          Preferred: {formatDate(booking.preferredDate)}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={booking.status} />
                    <StatusBadge status={booking.paymentStatus} />
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                  <p className="flex items-start gap-1.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
                    {booking.address}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-muted-foreground">
                    {booking.issueDescription}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    Base price:{" "}
                    <span className="font-semibold text-foreground">
                      {formatCurrency(booking.startingPrice)}
                    </span>
                    {typeof booking.finalAmount === "number" && (
                      <>
                        <span className="mx-2 text-muted-foreground/50">·</span>
                        Final amount:{" "}
                        <span className="font-semibold text-foreground">
                          {formatCurrency(booking.finalAmount)}
                        </span>
                      </>
                    )}
                    <span className="mx-2 text-muted-foreground/50">·</span>
                    Requested {formatDate(booking.createdAt)}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      className="h-9 rounded-full"
                      render={
                        <Link
                          href={`/dashboard/customer/bookings/${booking.id}/messages`}
                        />
                      }
                      nativeButton={false}
                    >
                      <MessageCircle className="size-4" aria-hidden="true" />
                      Messages
                    </Button>
                    {booking.paymentStatus === "paid" && (
                      <DownloadInvoiceButton bookingId={booking.id} />
                    )}
                    {canCancel && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setBookingToCancel(booking)}
                        className="h-9 rounded-full text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300"
                      >
                        Cancel Booking
                      </Button>
                    )}
                    {canPay && (
                      <Button
                        type="button"
                        onClick={() => void payNow(booking)}
                        disabled={paying}
                        className="h-9 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        {paying ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <CreditCard className="size-4" aria-hidden="true" />
                        )}
                        Pay Now
                      </Button>
                    )}
                    {canReview && reviewingId !== booking.id && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setReviewingId(booking.id)}
                        className="h-9 rounded-full"
                      >
                        <Star className="size-4" aria-hidden="true" />
                        Write a review
                      </Button>
                    )}
                  </div>
                </div>

                <BookingTimeline
                  status={booking.status}
                  statusHistory={booking.statusHistory}
                  paid={booking.paymentStatus === "paid"}
                />

                {reviewingId === booking.id && (
                  <ReviewForm
                    bookingId={booking.id}
                    serviceTitle={booking.serviceTitle}
                    onDone={() => {
                      setReviewingId(null);
                      refetch();
                    }}
                    onCancel={() => setReviewingId(null)}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}

      {bookingToCancel && (
        <ConfirmModal
          title="Cancel this booking?"
          message={`The request for "${bookingToCancel.serviceTitle}" will be cancelled. The technician will no longer see it.`}
          confirmLabel="Cancel Booking"
          cancelLabel="Keep Booking"
          loading={cancelling}
          destructive
          onConfirm={() => void confirmCancel()}
          onCancel={() => setBookingToCancel(null)}
        />
      )}
    </div>
  );
}
