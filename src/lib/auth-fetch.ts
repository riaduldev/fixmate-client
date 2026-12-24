// Helpers for talking to the FixMate backend API from Client Components.
//
// The public services API (src/lib/api.ts) is called from Server
// Components. This helper is for the authenticated endpoints (bookings,
// payments, technician services, admin): it asks Better Auth for a short
// lived JWT and sends it as a Bearer token. The Express server verifies it
// against the JWKS endpoint, so the session cookie never leaves the Next.js app.

import { authClient } from "@/lib/auth-client";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/$/, "");

/** Error thrown when the API answers with a non-2xx status. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface ApiEnvelope<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

/**
 * Ask Better Auth for a JWT (GET /api/auth/token).
 * The token is short lived (15 minutes by default) and is the only
 * credential the FixMate API trusts.
 */
async function getAuthToken(): Promise<string> {
  const { data, error } = await authClient.$fetch<{ token: string }>("/token", {
    method: "GET",
  });
  if (error || !data?.token) {
    throw new ApiError(401, "You must be signed in to do this");
  }
  return data.token;
}

/**
 * Authenticated JSON fetch against the FixMate API.
 * Returns the `data` field of the response envelope.
 *
 * @example
 * const bookings = await authFetch<Booking[]>("/api/bookings/mine");
 */
/**
 * Build the headers for an authenticated API call: JSON content type
 * (unless the body is FormData) plus the short-lived JWT.
 */
async function authHeaders(init: RequestInit = {}): Promise<Headers> {
  const headers = new Headers(init.headers);
  // FormData sets its own multipart boundary, so it must never get a
  // JSON content type.
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;
  if (init.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Authorization", `Bearer ${await getAuthToken()}`);
  return headers;
}

export async function authFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = await authHeaders(init);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  const body = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | null;

  if (!response.ok || !body?.success) {
    throw new ApiError(
      response.status,
      body?.message ?? `Request failed (${response.status})`
    );
  }

  return body.data;
}

/**
 * Authenticated fetch that returns the raw Response (no JSON parsing).
 *
 * Used for endpoints that answer with a binary body (e.g. the invoice PDF).
 * Throws ApiError when the response is not ok, so callers can show the
 * server's error message.
 */
export async function authFetchResponse(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = await authHeaders(init);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | ApiEnvelope<unknown>
      | null;
    throw new ApiError(
      response.status,
      body?.message ?? `Request failed (${response.status})`
    );
  }

  return response;
}
