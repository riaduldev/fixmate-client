import { authFetch } from "@/lib/auth-fetch";
import type { Booking } from "@/types/booking";

/**
 * Client-side helpers for the booking conversation API.
 * They rely on authFetch, so only import them from Client Components.
 */

/** GET the booking with its embedded messages (marks them read for you). */
export function fetchBookingMessages(id: string): Promise<Booking> {
  return authFetch<Booking>(
    `/api/bookings/${encodeURIComponent(id)}/messages`
  );
}

/** POST a message; the server decides sender id, role and timestamp. */
export function sendBookingMessage(
  id: string,
  message: string
): Promise<Booking> {
  return authFetch<Booking>(
    `/api/bookings/${encodeURIComponent(id)}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ message }),
    }
  );
}
