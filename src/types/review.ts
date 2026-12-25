/**
 * One real customer review as returned by GET /api/reviews/latest
 * (reviews of completed + paid bookings, newest first).
 * Public fields only: never an email, phone or auth data.
 */
export interface LatestReview {
  id: string;
  /** Integer star rating, 1-5. */
  rating: number;
  review: string;
  serviceTitle: string;
  customerName: string;
  customerImage?: string | null;
  createdAt?: string | null;
}
