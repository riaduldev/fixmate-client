import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { House, MapPin, Store, UserRound, Wrench } from "lucide-react";

import { formatCurrency } from "@/lib/format";
import type { Service } from "@/types/service";
import { Button } from "@/components/ui/button";
import RatingSummary from "@/components/services/RatingSummary";
import { FavoriteHeartButton } from "@/components/services/FavoriteHeartButton";

/**
 * One service in a grid, styled like a repair ticket (FixMate's signature
 * element). Cards stretch to equal height: the body grows and the price row
 * sits at the bottom, so every card in a row lines up.
 *
 * `actions` is an optional slot (e.g. a "Remove Favorite" button) rendered
 * next to the "View Details" button.
 */
export default function ServiceCard({
  service,
  actions,
}: {
  service: Service;
  actions?: ReactNode;
}) {
  const isShopDropOff = service.serviceMode === "Shop Drop-off";
  const priceLabel =
    typeof service.startingPrice === "number"
      ? formatCurrency(service.startingPrice)
      : "Price on request";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
      {/* Ticket header */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-2.5">
        <span className="font-mono text-[11px] font-semibold tracking-widest text-cta uppercase">
          Repair Ticket
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
            {service.category}
          </span>
          <FavoriteHeartButton serviceId={service.id} />
        </div>
      </div>

      {/* Fixed 4:3 image so every ticket matches */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {service.image ? (
          <Image
            src={service.image}
            alt={service.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground/50">
            <Wrench className="size-12" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-semibold text-card-foreground">
          {service.title}
        </h3>

        <RatingSummary
          averageRating={service.averageRating}
          reviewCount={service.reviewCount}
          className="mt-1"
        />

        <div className="mt-2 space-y-1.5 text-sm text-muted-foreground">
          {service.serviceMode && (
            <p className="flex items-center gap-1.5">
              {isShopDropOff ? (
                <Store className="size-4 shrink-0" aria-hidden="true" />
              ) : (
                <House className="size-4 shrink-0" aria-hidden="true" />
              )}
              <span className="line-clamp-1">{service.serviceMode}</span>
            </p>
          )}
          {service.serviceArea && (
            <p className="flex items-center gap-1.5">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <span className="line-clamp-1">{service.serviceArea}</span>
            </p>
          )}
        </div>

        {/* Tear line: the ticket's "stub" holds price, technician and CTA */}
        <div className="relative mt-auto border-t border-dashed border-border pt-4">
          <span
            aria-hidden="true"
            className="absolute -top-2.5 -left-7 size-5 rounded-full border border-border bg-background"
          />
          <span
            aria-hidden="true"
            className="absolute -top-2.5 -right-7 size-5 rounded-full border border-border bg-background"
          />

          <div className="flex items-baseline justify-between gap-2">
            <p className="font-heading text-lg font-bold text-card-foreground">
              {priceLabel}
            </p>
            <span className="text-xs text-muted-foreground">starting price</span>
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <UserRound className="size-4 shrink-0" aria-hidden="true" />
            {service.technicianId ? (
              <Link
                href={`/technicians/${service.technicianId}`}
                className="line-clamp-1 transition-colors hover:text-primary hover:underline"
              >
                {service.technicianName ?? "Verified Technician"}
              </Link>
            ) : (
              <span className="line-clamp-1">
                {service.technicianName ?? "Verified Technician"}
              </span>
            )}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              render={<Link href={`/services/${service.id}`} />}
              nativeButton={false}
              variant="default"
              className="w-full flex-1"
            >
              View Details
            </Button>
            {actions}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Loading placeholder with the same shape/size as a real ticket. */
export function ServiceCardSkeleton() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card"
      aria-hidden="true"
    >
      <div className="h-9 animate-pulse border-b border-border bg-muted/40" />
      <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-5 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  );
}
