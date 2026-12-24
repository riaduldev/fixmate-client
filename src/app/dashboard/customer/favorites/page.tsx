"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { subscribeFavorites } from "@/lib/favorites";
import ServiceCard, { ServiceCardSkeleton } from "@/components/ui/service-card";
import { RemoveFavoriteButton } from "@/components/services/RemoveFavoriteButton";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import PageHeader from "@/components/dashboard/PageHeader";
import type { Service } from "@/types/service";

/**
 * /dashboard/customer/favorites — the signed-in customer's favorite
 * services (from GET /api/users/favorites).
 */
export default function CustomerFavoritesPage() {
  const { data, error, loading, refetch } = useApi<Service[]>(
    "/api/users/favorites"
  );

  // Keep the list synced if the user toggles the heart icon directly on a card.
  useEffect(() => subscribeFavorites(refetch), [refetch]);

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Favorite Services"
        description="Services you saved with the heart on any service card."
        action={
          <Link
            href="/services"
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Browse Services
          </Link>
        }
      />

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <ServiceCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorite services yet"
          message="Tap the heart on any service card to save it here."
          action={
            <Link
              href="/services"
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Browse Services
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              actions={
                <RemoveFavoriteButton
                  serviceId={service.id}
                  onRemoved={refetch}
                />
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
