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
  createdAt?: string;
}

/** One payment record (payments collection). */
export interface Payment {
  id: string;
  bookingId?: string;
  customerId?: string;
  customerName?: string;
  technicianId?: string;
  technicianName?: string;
  serviceTitle?: string;
  amount?: number;
  currency?: string;
  status?: string;
  transactionId?: string;
  createdAt?: string;
}
