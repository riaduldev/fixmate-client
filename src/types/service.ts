/**
 * One repair service as returned by the backend API
 * (GET /api/services in fix-mate-server). Keep this in sync with the
 * service document shape documented in fix-mate-server/README.md.
 */
export interface Service {
  id: string;
  title: string;
  category: string;
  image?: string;
  startingPrice?: number;
  /** "Home Visit" | "Shop Drop-off" */
  serviceMode?: string;
  technicianName?: string;
  createdAt?: string;
}

/** Standard API envelope used by the FixMate server. */
export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}
