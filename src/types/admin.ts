/** Shapes returned by the admin-only API (/api/admin/*). */

export interface AdminStats {
  users: number;
  services: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  bookings: {
    total: number;
    pending: number;
    accepted: number;
    completed: number;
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
  amount?: number;
  currency?: string;
  status?: string;
  provider?: string;
  createdAt?: string;
}
