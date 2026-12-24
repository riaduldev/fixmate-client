"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import { setFavoriteServicesCache } from "@/lib/favorites";
import type { Service } from "@/types/service";

interface RemoveFavoriteButtonProps {
  serviceId: string;
  /** Called after the service is removed (e.g. to refetch the list). */
  onRemoved: () => void;
}

/**
 * Remove a service from the signed-in customer's favorites.
 * Calls DELETE /api/users/favorites/:serviceId, updates the cached
 * favorites and notifies the parent via onRemoved.
 */
export function RemoveFavoriteButton({
  serviceId,
  onRemoved,
}: RemoveFavoriteButtonProps) {
  const [removing, setRemoving] = useState(false);

  async function handleRemove() {
    setRemoving(true);
    try {
      const updated = await authFetch<Service[]>(
        `/api/users/favorites/${encodeURIComponent(serviceId)}`,
        { method: "DELETE" }
      );
      setFavoriteServicesCache(updated);
      toast.success("Removed from favorites.");
      onRemoved();
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not remove the favorite. Please try again."
      );
    } finally {
      setRemoving(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={removing}
      className="h-9 rounded-full text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300"
      onClick={() => void handleRemove()}
    >
      {removing && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      Remove Favorite
    </Button>
  );
}
