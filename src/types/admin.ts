/** Shapes returned by the admin-only API (/api/admin/*). */

export interface AdminStats {
  users: number;
  technicians: number;
  services: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  bookings: {
    total: number;
    requested: number;
    accepted: number;
    inProgress: number;
    completed: number;
    rejected: number;
    cancelled: number;
  };
  revenue: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
  phone?: string;
  area?: string;
  /** Only technicians can be verified (shows the public badge). */
  isVerified?: boolean;
  createdAt?: string;
}

/** One payment record (payments collection). */
export interface Payment {
  id: string;
  bookingId?: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  technicianId?: string;
  technicianName?: string;
  technicianEmail?: string;
  serviceTitle?: string;
  amount?: number;
  currency?: string;
  /** Current field written by the payment flow. */
  paymentStatus?: string;
  /** Legacy field kept for older records. */
  status?: string;
  transactionId?: string;
  stripeSessionId?: string;
  paidAt?: string;
  createdAt?: string;
}
