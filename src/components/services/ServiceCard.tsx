import Image from "next/image";
import Link from "next/link";
import { House, MapPin, Store, UserRound, Wrench } from "lucide-react";
import type { Service } from "@/types/service";

/**
 * One service in a grid. Cards stretch to equal height: the article is
 * full-height flex, the body grows, and the button row sits at the bottom
 * (mt-auto), so every card in a row lines up.
 */
export default function ServiceCard({ service }: { service: Service }) {
  const isShopDropOff = service.serviceMode === "Shop Drop-off";
  const priceLabel =
    typeof service.startingPrice === "number"
      ? `$${service.startingPrice.toLocaleString()}`
      : "Price on request";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg">
      {/* Service image with a fixed aspect ratio so all cards match */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {service.image ? (
          <Image
            src={service.image}
            alt={service.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-slate-300">
            <Wrench className="size-12" aria-hidden="true" />
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-[#4F46E5] shadow-sm backdrop-blur">
          {service.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-semibold text-slate-900">
          {service.title}
        </h3>

        {service.serviceMode && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
            {isShopDropOff ? (
              <Store className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <House className="size-4 shrink-0" aria-hidden="true" />
            )}
            {service.serviceMode}
          </p>
        )}

        {service.serviceArea && (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {service.serviceArea}
          </p>
        )}

        {/* Price + technician, pinned to the bottom of the card */}
        <div className="mt-auto pt-4">
          <p className="text-lg font-bold text-slate-900">
            {priceLabel}
            <span className="ml-1 text-xs font-normal text-slate-500">
              starting price
            </span>
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
            <UserRound className="size-4 shrink-0" aria-hidden="true" />
            {service.technicianName ?? "Verified Technician"}
          </p>

          <Link
            href={`/services/${service.id}`}
            className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-full bg-[#4F46E5] px-4 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Loading placeholder with the same shape/size as a real card. */
export function ServiceCardSkeleton() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
      aria-hidden="true"
    >
      <div className="aspect-[4/3] w-full animate-pulse bg-slate-100" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
        <div className="h-5 w-1/3 animate-pulse rounded bg-slate-100" />
        <div className="h-10 w-full animate-pulse rounded-full bg-slate-100" />
      </div>
    </div>
  );
}
