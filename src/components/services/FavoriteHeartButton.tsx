"use client";

import { useEffect, useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import {
  getFavoriteServices,
  invalidateFavoriteCache,
  setFavoriteServicesCache,
  subscribeFavorites,
} from "@/lib/favorites";
import { normalizeRole } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import type { Service } from "@/types/service";

interface FavoriteHeartButtonProps {
  serviceId: string;
}

/**
 * Heart toggle for a service card. Shows a filled heart when the service
 * is in the signed-in customer's favorites; clicking adds/removes it.
 * The favorites list is read from GET /api/users/favorites (cached),
 * and synced across all cards via subscribeFavorites.
 *
 * Renders nothing while the session is loading, when signed out, or for
 * non-customer roles (technician/admin).
 */
export function FavoriteHeartButton({ serviceId }: FavoriteHeartButtonProps) {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const isCustomer = Boolean(session && normalizeRole(session.user) === "customer");
  const [favorites, setFavorites] = useState<Service[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    if (!isCustomer) return;
    let cancelled = false;

    const load = () => {
      getFavoriteServices()
        .then((data) => {
          if (!cancelled) setFavorites(data);
        })
        .catch(() => {
          // Ignore: the heart simply starts un-filled.
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    load();
    const unsubscribe = subscribeFavorites(load);

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [isCustomer]);

  if (sessionPending || !isCustomer) return null;

  const isFavorite = favorites?.some((service) => service.id === serviceId) ?? false;

  async function toggle() {
    setToggling(true);
    try {
      const updated = isFavorite
        ? await authFetch<Service[]>(
            `/api/users/favorites/${encodeURIComponent(serviceId)}`,
            { method: "DELETE" }
          )
        : await authFetch<Service[]>(
            `/api/users/favorites/${encodeURIComponent(serviceId)}`,
            { method: "POST" }
          );

      setFavoriteServicesCache(updated);
      setFavorites(updated);
      toast.success(
        isFavorite ? "Removed from favorites." : "Added to favorites."
      );
    } catch (requestError) {
      invalidateFavoriteCache();
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not update favorites. Please try again."
      );
    } finally {
      setToggling(false);
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={isFavorite}
      onClick={() => void toggle()}
      disabled={loading || toggling}
      title={isFavorite ? "Remove from favorites" : "Add to favorites"}
    >
      {loading || toggling ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Heart
          className={
            isFavorite
              ? "size-4 fill-red-500 text-red-500 dark:text-red-400 transition-transform"
              : "size-4 text-muted-foreground/70 transition-colors text-red-500 dark:text-red-400"
          }
          aria-hidden="true"
        />
      )}
    </Button>
  );
}
