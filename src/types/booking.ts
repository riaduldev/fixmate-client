/** A repair request sent by a customer (backend: bookings collection). */
export type BookingStatus =
  | "requested"
  | "accepted"
  | "in-progress"
  | "completed"
  | "rejected"
  | "cancelled";

/** One chat message embedded in a booking document. */
export interface BookingMessage {
  senderId: string;
  senderRole: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  serviceCategory: string;
  serviceImage?: string | null;
  startingPrice: number | null;
  technicianId: string | null;
  technicianName: string | null;
  customerId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  preferredDate: string;
  issueDescription: string;
  status: BookingStatus;
  paymentStatus: "unpaid" | "paid";
  /** Set by the technician when the job is completed. */
  finalAmount?: number | null;
  /**
   * Timeline of lifecycle events, newest last. Optional: bookings created
   * before this feature have no history (the UI derives the steps then).
   */
  statusHistory?: Array<{ status: string; changedAt?: string }> | null;
  /** Customer <-> technician conversation (old bookings may not have it). */
  messages?: BookingMessage[] | null;
  createdAt: string;
  updatedAt: string;
}
