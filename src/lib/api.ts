import type { ApiResponse, Service } from "@/types/service";

/**
 * Helpers for talking to the FixMate backend API.
 *
 * These run only on the server (Server Components), so requests are
 * server-to-server and never need CORS. The base URL comes from
 * NEXT_PUBLIC_API_URL (see .env) and falls back to the local dev server.
 */
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/$/, "");

interface GetServicesParams {
  category?: string;
  q?: string;
  limit?: number;
}

/**
 * Fetch approved, available services from GET /api/services.
 * Throws an Error when the API is unreachable or returns an error,
 * so callers can show their own error state.
 */
export async function getServices({
  category,
  q,
  limit,
}: GetServicesParams = {}): Promise<Service[]> {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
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

/** The 6 newest approved, available services for the home page. */
export function getFeaturedServices(): Promise<Service[]> {
  return getServices({ limit: 6 });
}
