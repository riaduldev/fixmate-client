import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import type { ServicesFilterValues } from "@/components/services/ServicesFilters";

/** How many numbered buttons to show around the current page. */
const WINDOW = 5;

/**
 * Page numbers to render: every page when the list is short, otherwise
 * first + last with a window around the current page and "ellipsis" gaps.
 */
function getPageNumbers(
  page: number,
  totalPages: number
): Array<number | "ellipsis"> {
  if (totalPages <= WINDOW + 2) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const start = Math.max(1, Math.min(page - 2, totalPages - WINDOW + 1));
  const end = Math.min(totalPages, start + WINDOW - 1);

  const pages: Array<number | "ellipsis"> = [];
  if (start > 1) pages.push(1, "ellipsis");
  for (let number = start; number <= end; number += 1) pages.push(number);
  if (end < totalPages) pages.push("ellipsis", totalPages);
  return pages;
}

/**
 * Previous / page numbers / Next for /services. Every control is a plain
 * link, so the page number lives in the URL and works without JavaScript.
 * The active filters are carried over to the next page.
 */
export default function ServicesPagination({
  page,
  totalPages,
  current,
}: {
  page: number;
  totalPages: number;
  current: Omit<ServicesFilterValues, "page">;
}) {
  if (totalPages <= 1) return null;

  function hrefFor(targetPage: number): string {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(current)) {
      const clean = value?.trim();
      if (clean) params.set(key, clean);
    }
    // Page 1 is the default, so it stays out of the URL.
    if (targetPage > 1) params.set("page", String(targetPage));
    const query = params.toString();
    return query ? `/services?${query}` : "/services";
  }

  const disabledClass = cn(
    buttonVariants({ variant: "outline", size: "sm" }),
    "pointer-events-none opacity-50"
  );

  return (
    <nav
      aria-label="Services pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>
          <ChevronLeft className="size-4" aria-hidden="true" />
          Previous
        </Link>
      ) : (
        <span aria-disabled="true" className={disabledClass}>
          <ChevronLeft className="size-4" aria-hidden="true" />
          Previous
        </span>
      )}

      {getPageNumbers(page, totalPages).map((item, index) =>
        item === "ellipsis" ? (
          <span key={`ellipsis-${index}`} className="px-1 text-sm text-muted-foreground">
            {"\u2026"}
          </span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            aria-current={item === page ? "page" : undefined}
            aria-label={`Page ${item}`}
            className={cn(
              buttonVariants({ variant: item === page ? "default" : "outline", size: "sm" }),
              "size-8 px-0"
            )}
          >
            {item}
          </Link>
        )
      )}

      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span aria-disabled="true" className={disabledClass}>
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
