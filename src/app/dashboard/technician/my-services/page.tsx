"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, EyeOff, Loader2, MapPin, Pencil, Store, Trash2, Wrench } from "lucide-react";
import { toast } from "sonner";

import { useApi } from "@/hooks/use-api";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Service } from "@/types/service";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/ui/status-badge";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import ServiceForm from "@/components/technician/ServiceForm";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import { Button } from "@/components/ui/button";
import { useDialogFocus } from "@/hooks/use-dialog-focus";

export default function MyServicesPage() {
  const { data, error, loading, refetch } =
    useApi<Service[]>("/api/services/mine");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Service | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);
  const editDialogRef = useDialogFocus<HTMLDivElement>(
    () => setEditing(null),
    Boolean(editing)
  );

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
          : "Service is available again."
      );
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

  async function confirmDelete() {
    if (!serviceToDelete) return;

    setDeleting(true);
    try {
      await authFetch(`/api/services/${serviceToDelete.id}`, { method: "DELETE" });
      toast.success("Service deleted.");
      setServiceToDelete(null);
      refetch();
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not delete the service. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="My Services"
        description="The repair services you have listed on FixMate."
        action={
          <Link
            href="/dashboard/technician/add-service"
            className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Add Service
          </Link>
        }
      />

      {loading ? (
        <TableSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No services listed yet"
          message="Create your first service. It stays pending until an admin approves it, then it appears publicly."
          action={
            <Link
              href="/dashboard/technician/add-service"
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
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
                        <Wrench className="size-5" aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-foreground">
                        {service.title}
                      </h2>
                      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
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

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    Starting price:{" "}
                    <span className="font-semibold text-foreground">
                      {formatCurrency(service.startingPrice)}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setEditing(service)}
                      className="h-9 rounded-full"
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void toggleAvailability(service)}
                      disabled={busy}
                      className="h-9 rounded-full"
                    >
                      {busy ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : service.isAvailable === false ? (
                        <Eye className="size-4" aria-hidden="true" />
                      ) : (
                        <EyeOff className="size-4" aria-hidden="true" />
                      )}
                      {service.isAvailable === false ? "Make Available" : "Hide Service"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setServiceToDelete(service)}
                      className="h-9 rounded-full text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Edit modal: the same ServiceForm, pre-filled */}
      {editing && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <button
            type="button"
            aria-label="Close dialog"
            onClick={() => setEditing(null)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
          />
          <div
            ref={editDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Edit service"
            tabIndex={-1}
            className="relative mx-auto my-6 w-[calc(100%-2rem)] max-w-3xl"
          >
            <ServiceForm
              service={editing}
              onSuccess={() => {
                setEditing(null);
                refetch();
              }}
              onCancel={() => setEditing(null)}
            />
          </div>
        </div>
      )}

      {serviceToDelete && (
        <ConfirmModal
          title="Delete this service?"
          message={`"${serviceToDelete.title}" will be permanently removed. Existing bookings keep their copied service information.`}
          confirmLabel="Delete Service"
          cancelLabel="Keep Service"
          loading={deleting}
          destructive
          onConfirm={() => void confirmDelete()}
          onCancel={() => setServiceToDelete(null)}
        />
      )}
    </div>
  );
}
