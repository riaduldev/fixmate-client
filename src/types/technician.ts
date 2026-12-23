/**
 * Public technician profile as returned by GET /api/technicians/:id.
 * Keep in sync with fix-mate-server technician.controller.js.
 * Only public fields: never an email, phone or auth data.
 */
export interface TechnicianProfile {
  id: string;
  name: string;
  image?: string | null;
  area?: string;
  bio?: string;
  specialty?: string;
  skills?: string[];
  /** Years of experience. */
  experience?: number;
  serviceAreas?: string[];
  isVerified?: boolean;
  /** ISO date of the Better Auth user document creation. */
  memberSince?: string | null;
  /** Counted from completed bookings. */
  totalCompletedJobs?: number;
  /** Only reviews of completed + paid bookings are counted. */
  averageRating?: number | null;
  reviewCount?: number;
  /** True when the technician has at least one approved, available service. */
  isAvailable?: boolean;
}

/** One customer review shown on the technician profile. */
export interface TechnicianReview {
  id: string;
  bookingId: string;
  serviceTitle?: string;
  rating: number;
  review: string;
  createdAt?: string;
  customerName: string;
  customerImage?: string | null;
}

/** GET /api/technicians/:id/reviews payload. */
export interface TechnicianReviews {
  items: TechnicianReview[];
  averageRating: number | null;
  reviewCount: number;
  /** Star bucket -> count, e.g. { "5": 3, "4": 1, ... } */
  distribution: Record<string, number>;
}
