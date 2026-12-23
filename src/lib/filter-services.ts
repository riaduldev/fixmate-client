import type { Service } from "@/types/service";

/** The filter/sort values the services page reads from the URL. */
export interface ServiceFilters {
  mode?: string;
  area?: string;
  sort?: string;
}

/** Sort options shown in the services toolbar (value = URL param value). */
export const SERVICE_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "title-asc", label: "Name: A to Z" },
] as const;

export const SERVICE_MODES = ["Home Visit", "Shop Drop-off"] as const;

/**
 * Apply the filters the backend does not support yet (mode, area, sort)
 * to an already-fetched list. Category and search (q) are handled by the
 * API itself, so they are not repeated here.
 *
 * Pure function: returns a new array and never mutates the input.
 */
export function filterServices(
  services: Service[],
  { mode, area, sort }: ServiceFilters
): Service[] {
  let result = services;

  if (mode) {
    result = result.filter((service) => service.serviceMode === mode);
  }

  if (area) {
    const needle = area.trim().toLowerCase();
    if (needle) {
      result = result.filter((service) =>
        (service.serviceArea ?? "").toLowerCase().includes(needle)
      );
    }
  }

  switch (sort) {
    case "price-asc":
      return [...result].sort(
        (a, b) => (a.startingPrice ?? Infinity) - (b.startingPrice ?? Infinity)
      );
    case "price-desc":
      return [...result].sort(
        (a, b) => (b.startingPrice ?? -Infinity) - (a.startingPrice ?? -Infinity)
      );
    case "title-asc":
      return [...result].sort((a, b) => a.title.localeCompare(b.title));
    default:
      // "newest" is already the API's default order (createdAt desc).
      return result;
  }
}
