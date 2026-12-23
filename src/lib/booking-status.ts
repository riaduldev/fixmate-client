import type { BookingStatus } from "@/types/booking";

/**
 * Display labels for booking statuses. Keep this the single place that
 * maps the API values ("in-progress") to readable text ("In Progress").
 */
export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  requested: "Requested",
  accepted: "Accepted",
  "in-progress": "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export function bookingStatusLabel(status: string): string {
  return BOOKING_STATUS_LABELS[status as BookingStatus] ?? status;
}

/** Statuses that still count as an active request (mirrors the backend). */
export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = [
  "requested",
  "accepted",
  "in-progress",
];
