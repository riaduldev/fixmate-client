"use client";

import Link from "next/link";
import { CheckCircle2, Inbox, Star, Wrench } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { formatDate } from "@/lib/format";
import type { Service } from "@/types/service";
import type { Booking } from "@/types/booking";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import LoadingRows from "@/components/dashboard/LoadingRows";

/** Statistics + incoming requests for the technician dashboard. */
export default function TechnicianOverview() {
  const services = useApi<Service[]>("/api/services/mine");
  const requests = useApi<Booking[]>("/api/bookings/technician");

  if (services.loading || requests.loading) {
    return <LoadingRows rows={2} className="h-28" />;
  }

  const error = services.error ?? requests.error;
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          services.refetch();
          requests.refetch();
        }}
      />
    );
  }

  const serviceList = services.data ?? [];
  const requestList = requests.data ?? [];
  const approved = serviceList.filter((s) => s.approvalStatus === "approved").length;
  const pendingRequests = requestList.filter((r) => r.status === "requested").length;
  const completed = requestList.filter((r) => r.status === "completed").length;
  const recent = requestList.slice(0, 3);

  return (
    <div className="space-y-8">
      <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My services" value={String(serviceList.length)} icon={Wrench} />
        <StatCard label="Approved services" value={String(approved)} hint="Visible publicly" icon={Star} />
        <StatCard label="New requests" value={String(pendingRequests)} hint="Waiting for your response" icon={Inbox} />
        <StatCard label="Completed jobs" value={String(completed)} icon={CheckCircle2} />
      </section>

      <section aria-labelledby="incoming-requests-heading">
        <div className="flex items-center justify-between">
          <h2 id="incoming-requests-heading" className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
            Incoming requests
          </h2>
          {requestList.length > 0 && (
            <Link
              href="/dashboard/technician/requests"
              className="text-sm font-medium text-[#4F46E5] hover:underline"
            >
              View all
            </Link>
          )}
        </div>
        <div className="mt-3">
          {recent.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No booking requests yet"
              description="Customer requests for your services will appear here."
            />
          ) : (
            <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {recent.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-800">
                      {booking.serviceTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {booking.customerName} · {formatDate(booking.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
