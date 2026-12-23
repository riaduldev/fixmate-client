"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";

import { CATEGORIES } from "@/constants/categories";
import { SERVICE_MODES, SERVICE_SORT_OPTIONS } from "@/constants/service-filters";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Current filter values, read from the URL by the services page. */
export interface ServicesFilterValues {
  q?: string;
  category?: string;
  mode?: string;
  area?: string;
  sort?: string;
}

/** All URL params this toolbar can set, in a stable order. */
const FILTER_KEYS = ["q", "category", "mode", "area", "sort"] as const;

/**
 * Search + filter controls for /services. The URL is the single source of
 * truth: every change rewrites the query string and the server page
 * re-renders with the new values (so filters survive refresh and sharing).
 */
export default function ServicesFilters({
  current,
}: {
  current: ServicesFilterValues;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Text inputs are applied on submit, so they keep local state. They are
  // initialised from the URL (the single source of truth) when the page
  // first renders; selecting a filter re-renders the page with new values.
  const [search, setSearch] = useState(current.q ?? "");
  const [area, setArea] = useState(current.area ?? "");

  function apply(next: ServicesFilterValues) {
    const merged = { ...current, ...next };
    const params = new URLSearchParams();
    for (const key of FILTER_KEYS) {
      const value = merged[key]?.trim();
      if (value && !(key === "sort" && value === "newest")) {
        params.set(key, value);
      }
    }
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `/services?${query}` : "/services");
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    apply({ q: search, area });
  }

  const hasFilters = Boolean(
    current.q ||
      current.category ||
      current.mode ||
      current.area ||
      (current.sort && current.sort !== "newest")
  );

  const selectClassName =
    "h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm text-slate-800 outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";

  return (
    <div
      className={cn(
        "mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-opacity sm:p-5",
        isPending && "opacity-60"
      )}
    >
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        {/* Keyword search */}
        <div className="space-y-1.5 sm:col-span-1">
          <Label htmlFor="services-search" className="text-xs text-slate-500">
            Search
          </Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id="services-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Title or keyword, e.g. screen"
              className="h-10 pl-9"
            />
          </div>
        </div>

        {/* Service area */}
        <div className="space-y-1.5">
          <Label htmlFor="services-area" className="text-xs text-slate-500">
            Service area
          </Label>
          <Input
            id="services-area"
            type="text"
            value={area}
            onChange={(event) => setArea(event.target.value)}
            placeholder="e.g. Mirpur, Dhaka"
            className="h-10"
          />
        </div>

        {/* Category + mode + sort */}
        <div className="space-y-1.5">
          <Label htmlFor="services-category" className="text-xs text-slate-500">
            Category
          </Label>
          <select
            id="services-category"
            value={current.category ?? ""}
            onChange={(event) =>
              apply({ q: search, area, category: event.target.value })
            }
            className={selectClassName}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category.label} value={category.label}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="services-mode" className="text-xs text-slate-500">
              Service mode
            </Label>
            <select
              id="services-mode"
              value={current.mode ?? ""}
              onChange={(event) => apply({ q: search, area, mode: event.target.value })}
              className={selectClassName}
            >
              <option value="">Any mode</option>
              {SERVICE_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="services-sort" className="text-xs text-slate-500">
              Sort by
            </Label>
            <select
              id="services-sort"
              value={current.sort ?? "newest"}
              onChange={(event) => apply({ q: search, area, sort: event.target.value })}
              className={selectClassName}
            >
              {SERVICE_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-end gap-2 sm:col-span-2">
          <Button
            type="submit"
            className="h-10 rounded-full bg-[#4F46E5] px-6 text-white hover:bg-[#4338CA]"
          >
            Apply filters
          </Button>
          {hasFilters && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearch("");
                setArea("");
                startTransition(() => router.replace("/services"));
              }}
              className="h-10 rounded-full px-4 text-slate-600"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Clear all
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
