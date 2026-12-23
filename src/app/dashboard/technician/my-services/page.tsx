"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, MapPin, Store, Wrench } from "lucide-react";
import { toast } from "sonner";

import { useApi } from "@/hooks/use-api";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Service } from "@/types/service";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import LoadingRows from "@/components/dashboard/LoadingRows";
import { Button } from "@/components/ui/button";

export default function MyServicesPage() {
  const { data, error, loading, refetch } =
    useApi<Service[]>("/api/services/mine");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function toggleAvailability(service: Service) {
    setBusyId(service.id);
    try {
      await authFetch(`/api/services/${service.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isAvailable: !service.isAvailable }),
      });
      toast.success(
        service.isAvailable
          ? "Service hidden from customers."
          : "Service is available again.",
      );
      refetch();
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not update the service. Please try again.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="My Services"
        description="The repair services you have listed on FixMate."
        action={
          <Link
            href="/dashboard/technician/add-service"
            className="inline-flex h-10 items-center rounded-full bg-[#4F46E5] px-5 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
          >
            Add Service
          </Link>
        }
      />

      {loading ? (
        <LoadingRows rows={3} className="h-28" />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No services listed yet"
          description="Create your first service. It stays pending until an admin approves it, then it appears publicly."
          action={
            <Link
              href="/dashboard/technician/add-service"
              className="inline-flex h-10 items-center rounded-full bg-[#4F46E5] px-5 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
            >
              Create Your First Service
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {data.map((service) => {
            const busy = busyId === service.id;
            const isStore = service.serviceMode === "Shop Drop-off";

            return (
              <li
                key={service.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-slate-900">
                      {service.title}
                    </h2>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                      <span>{service.category}</span>
                      <span className="inline-flex items-center gap-1.5">
                        {isStore ? (
                          <Store className="size-4" aria-hidden="true" />
                        ) : (
                          <MapPin className="size-4" aria-hidden="true" />
                        )}
                        {service.serviceMode ?? "—"}
                      </span>
                      <span>Added {formatDate(service.createdAt)}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={service.approvalStatus ?? "pending"} />
                    <StatusBadge
                      status={
                        service.isAvailable === false ? "cancelled" : "accepted"
                      }
                    />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-500">
                    Starting price:{" "}
                    <span className="font-semibold text-slate-800">
                      {formatCurrency(service.startingPrice)}
                    </span>
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void toggleAvailability(service)}
                    disabled={busy}
                    className="h-9 rounded-full"
                  >
                    {busy ? (
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : service.isAvailable === false ? (
                      <Eye className="size-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="size-4" aria-hidden="true" />
                    )}
                    {service.isAvailable === false
                      ? "Make Available"
                      : "Hide Service"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
