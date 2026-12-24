"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Eye, EyeOff, Layers, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { useApi } from "@/hooks/use-api";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import { formatCurrency } from "@/lib/format";
import type { Service } from "@/types/service";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/ui/status-badge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import { Button } from "@/components/ui/button";

type ApprovalFilter = "all" | "pending" | "approved" | "rejected";

const FILTER_OPTIONS: { value: ApprovalFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function AdminServicesPage() {
  const { data, error, loading, refetch } = useApi<Service[]>("/api/admin/services");
  const [filter, setFilter] = useState<ApprovalFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const services = (data ?? [])
    .filter((service) => filter === "all" || service.approvalStatus === filter)
    // Pending services need attention, so they come first.
    .sort((a, b) => {
      const weight = (status?: string) => (status === "pending" ? 0 : 1);
      return weight(a.approvalStatus) - weight(b.approvalStatus);
    });

  async function update(id: string, body: { approvalStatus?: string; isAvailable?: boolean }, successMessage: string) {
    setBusyId(id);
    try {
      await authFetch(`/api/admin/services/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      toast.success(successMessage);
      refetch();
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not update the service. Please try again."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Service Approval"
        description="Approve, reject or hide services submitted by technicians."
      />

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="admin-service-filter" className="text-sm text-muted-foreground">
          Filter
        </label>
        <select
          id="admin-service-filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value as ApprovalFilter)}
          className="h-10 rounded-lg border border-input bg-transparent px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : services.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No services found"
          message={
            filter === "all"
              ? "Services submitted by technicians will appear here."
              : `There are no ${filter} services right now.`
          }
        />
      ) : (
        <ul className="space-y-3">
          {services.map((service) => {
            const busy = busyId === service.id;
            return (
              <li
                key={service.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    {service.image ? (
                      <Image
                        src={service.image}
                        alt={service.title}
                        width={48}
                        height={48}
                        className="size-12 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                        <Layers className="size-5" aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-foreground">{service.title}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {service.category} · {service.technicianName ?? "Unknown technician"} ·{" "}
                        {formatCurrency(service.startingPrice)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={service.approvalStatus ?? "pending"} />
                    <span
                      className={
                        service.isAvailable === false
                          ? "inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground ring-1 ring-border"
                          : "inline-flex rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200 dark:ring-emerald-800"
                      }
                    >
                      {service.isAvailable === false ? "Hidden" : "Available"}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {service.approvalStatus !== "approved" && (
                    <Button
                      type="button"
                      onClick={() => void update(service.id, { approvalStatus: "approved" }, "Service approved.")}
                      disabled={busy}
                      className="h-9 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
                      Approve
                    </Button>
                  )}
                  {service.approvalStatus !== "rejected" && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void update(service.id, { approvalStatus: "rejected" }, "Service rejected.")}
                      disabled={busy}
                      className="h-9 rounded-full text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300"
                    >
                      <X className="size-4" aria-hidden="true" />
                      Reject
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      void update(
                        service.id,
                        { isAvailable: service.isAvailable === false },
                        service.isAvailable === false
                          ? "Service is available again."
                          : "Service hidden from customers."
                      )
                    }
                    disabled={busy}
                    className="h-9 rounded-full"
                  >
                    {service.isAvailable === false ? (
                      <Eye className="size-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="size-4" aria-hidden="true" />
                    )}
                    {service.isAvailable === false ? "Make Available" : "Hide"}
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
