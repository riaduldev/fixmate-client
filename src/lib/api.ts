import type { ApiResponse, Service } from "@/types/service";


const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/$/, "");

interface GetServicesParams {
  category?: string;
  search?: string;
  mode?: string;
  area?: string;
  sort?: string;
  limit?: number;
}

/**
 * Fetch approved, available services from GET /api/services.
 * Search, filters and sorting are all handled by the backend.
 * Throws an Error when the API is unreachable or returns an error,
 * so callers can show their own error state.
 */
export async function getServices({
  category,
  search,
  mode,
  area,
  sort,
  limit,
}: GetServicesParams = {}): Promise<Service[]> {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (search) params.set("search", search);
  if (mode) params.set("mode", mode);
  if (area) params.set("area", area);
  if (sort) params.set("sort", sort);
  if (limit) params.set("limit", String(limit));

  const query = params.toString();
  const url = `${API_BASE_URL}/api/services${query ? `?${query}` : ""}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch services (${response.status})`);
  }

  const body = (await response.json()) as ApiResponse<Service[]>;
  return body.data ?? [];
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
export function getFeaturedServices(): Promise<Service[]> {
  return getServices({ limit: 6 });
}
