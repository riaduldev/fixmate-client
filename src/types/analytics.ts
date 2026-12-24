/** Shared types used by the three role‑specific analytics pages. */

export interface BookingActivitySummary {
  id: string;
  serviceTitle: string;
  status: string;
  createdAt: string;
}

export interface StatusCount {
  status: string;
  count: number;
}

/** A point for a monthly chart (revenue or count). */
export interface MonthlyPoint {
  month: string;
  value: number;
}

/* ---------------------------------------------------------------------
   Admin analytics – the full platform‑wide shape returned by
   GET /api/analytics/admin.
   ------------------------------------------------------------------- */
export interface AdminAnalyticsData {
  users: number;
  customers: number;
  technicians: number;
  services: number;
  bookings: {
    total: number;
    completed: number;
    pending: number;
  };
  revenue: number;
  recentBookings: BookingActivitySummary[];
  monthlyRevenue: MonthlyPoint[];
  bookingStatusDistribution: StatusCount[];
}

/* ---------------------------------------------------------------------
   Technician analytics – data that belongs to the logged‑in technician.
   ------------------------------------------------------------------- */
export interface TechnicianAnalyticsData {
  totalBookings: number;
  pendingBookings: number;
  inProgressBookings: number;
  completedJobs: number;
  totalEarnings: number;
  monthlyCompleted: MonthlyPoint[];
  recentBookings: BookingActivitySummary[];
}

/* ---------------------------------------------------------------------
   Customer analytics – data that belongs to the logged‑in customer.
   ------------------------------------------------------------------- */
export interface CustomerAnalyticsData {
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalAmountPaid: number;
  recentBookings: BookingActivitySummary[];
  bookingStatusDistribution: StatusCount[];
}
