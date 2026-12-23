/**
 * Values shared by every service form/filter in the app.
 * Keep them in sync with fix-mate-server's service controller, which
 * validates the same values.
 */
export const SERVICE_MODES = ["Home Visit", "Shop Drop-off"] as const;

/** Sort options shown in the services toolbar (value = URL/API param). */
export const SERVICE_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;
