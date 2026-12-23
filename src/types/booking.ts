/** A repair request sent by a customer (backend: bookings collection). */
export type BookingStatus = "pending" | "accepted" | "completed" | "cancelled";

export interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  serviceCategory: string;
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
  createdAt: string;
  updatedAt: string;
}
