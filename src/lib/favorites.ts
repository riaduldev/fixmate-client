import { authFetch } from "@/lib/auth-fetch";
import type { Service } from "@/types/service";

/**
 * Cached access to the signed-in customer's favorite services.
 *
 * GET /api/users/favorites returns the favorite service objects
 * (the backend joins the ids with the services collection). The promise
 * is cached so every heart toggle / card reads share one request, and
 * can be updated or reset after a change.
 */
let favoritesPromise: Promise<Service[]> | null = null;
const listeners = new Set<() => void>();

export function getFavoriteServices(): Promise<Service[]> {
  if (!favoritesPromise) {
    favoritesPromise = authFetch<Service[]>("/api/users/favorites");
  }
  return favoritesPromise;
}

/** Update the cached favorites directly (e.g. from POST/DELETE response) and notify subscribers. */
export function setFavoriteServicesCache(services: Service[]) {
  favoritesPromise = Promise.resolve(services);
  listeners.forEach((listener) => listener());
}

/** Forget the cached favorites and notify subscribers (call after a toggle). */
export function invalidateFavoriteCache() {
  favoritesPromise = null;
  listeners.forEach((listener) => listener());
}

/** Subscribe to favorite list updates across cards and the favorites page. */
export function subscribeFavorites(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
