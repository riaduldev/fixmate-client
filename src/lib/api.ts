import type { LatestReview } from "@/types/review";
import type { ApiResponse, Service, ServicesPage } from "@/types/service";
import type {
  TechnicianProfile,
  TechnicianReviews,
} from "@/types/technician";


const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/$/, "");

interface GetServicesParams {
  category?: string;
  search?: string;
  mode?: string;
  area?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

/**
 * Fetch one page of approved, available services from GET /api/services.
 * Search, filters, sorting and pagination are all handled by the backend
 * (MongoDB), so the client never filters or sorts.
 * Throws an Error when the API is unreachable or returns an error,
 * so callers can show their own error state.
 */
export async function getServices({
  category,
  search,
  mode,
  area,
  sort,
  page,
  limit,
}: GetServicesParams = {}): Promise<ServicesPage> {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (search) params.set("search", search);
  if (mode) params.set("mode", mode);
  if (area) params.set("area", area);
  if (sort) params.set("sort", sort);
  if (page) params.set("page", String(page));
  if (limit) params.set("limit", String(limit));

  const query = params.toString();
  const url = `${API_BASE_URL}/api/services${query ? `?${query}` : ""}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch services (${response.status})`);
  }

  const body = (await response.json()) as ApiResponse<ServicesPage>;
  return body.data ?? { items: [], total: 0, totalPages: 0 };
}

/**
 * Fetch one approved, available service from GET /api/services/:id.
 * Returns null when the service does not exist (the page shows a 404
 * via notFound()). Throws on network/server errors.
 */
export async function getServiceById(id: string): Promise<Service | null> {
  const response = await fetch(
    `${API_BASE_URL}/api/services/${encodeURIComponent(id)}`
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch service (${response.status})`);
  }

  const body = (await response.json()) as ApiResponse<Service>;
  return body.data ?? null;
}

/** The 6 newest approved, available services for the home page. */
export async function getFeaturedServices(): Promise<Service[]> {
  const { items } = await getServices({ limit: 6 });
  return items;
}

/**
 * Fetch one public technician profile.
 * Returns null when the technician does not exist (the page shows a 404).
 */
export async function getTechnicianById(
  id: string
): Promise<TechnicianProfile | null> {
  const response = await fetch(
    `${API_BASE_URL}/api/technicians/${encodeURIComponent(id)}`
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch technician (${response.status})`);
  }

  const body = (await response.json()) as ApiResponse<TechnicianProfile>;
  return body.data ?? null;
}

/** The technician's approved, available services. */
export async function getTechnicianServices(id: string): Promise<Service[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/technicians/${encodeURIComponent(id)}/services`
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch technician services (${response.status})`);
  }

  const body = (await response.json()) as ApiResponse<Service[]>;
  return body.data ?? [];
}

/**
 * Newest real customer reviews (completed + paid bookings, newest first)
 * for the home page "What Customers Say" section. Throws on network/server
 * errors so callers can hide the section instead of breaking the page.
 */
export async function getLatestReviews(limit = 3): Promise<LatestReview[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/reviews/latest?limit=${limit}`
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch latest reviews (${response.status})`);
  }

  const body = (await response.json()) as ApiResponse<LatestReview[]>;
  return body.data ?? [];
}

/** Reviews of the technician's completed + paid bookings, with summary. */
export async function getTechnicianReviews(
  id: string
): Promise<TechnicianReviews> {
  const response = await fetch(
    `${API_BASE_URL}/api/technicians/${encodeURIComponent(id)}/reviews`
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch technician reviews (${response.status})`);
  }

  const body = (await response.json()) as ApiResponse<TechnicianReviews>;
  return body.data ?? { items: [], averageRating: null, reviewCount: 0, distribution: {} };
}
