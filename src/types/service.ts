/**
 * One repair service as returned by the backend API
 * (GET /api/services in fix-mate-server). Keep this in sync with the
 * service document shape documented in fix-mate-server/README.md.
 *
 * Optional fields may be missing from older service documents, so every
 * consumer must handle `undefined` gracefully.
 */
/** Public technician profile attached to a service by the details API. */
export interface TechnicianSummary {
  id: string;
  name: string;
  image?: string | null;
  area?: string;
  bio?: string;
}

export interface Service {
  id: string;
  title: string;
  category: string;
  image?: string;
  startingPrice?: number;
  /** "Home Visit" | "Shop Drop-off" */
  serviceMode?: string;
  technicianName?: string;
  /** Only returned by GET /api/services/:id. */
  technician?: TechnicianSummary | null;
  createdAt?: string;
  // Not returned by the API yet (kept optional so the UI works when they
  // are added on the server later).
  description?: string;
  estimatedDuration?: string;
  serviceArea?: string;
  // Management fields (technician/admin views).
  technicianId?: string;
  approvalStatus?: "pending" | "approved" | "rejected";
  isAvailable?: boolean;
  updatedAt?: string;
}

/** Standard API envelope used by the FixMate server. */
export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}
