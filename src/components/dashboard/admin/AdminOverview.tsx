"use client";

import { Layers, Receipt, Users, Wrench } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/format";
import type { AdminStats } from "@/types/admin";
import StatCard from "@/components/dashboard/StatCard";
import ErrorState from "@/components/dashboard/ErrorState";
import LoadingRows from "@/components/dashboard/LoadingRows";

/** Live platform counters for the admin dashboard. */
export default function AdminOverview() {
  const { data, error, loading, refetch } = useApi<AdminStats>("/api/admin/stats");

  if (loading) {
    return <LoadingRows rows={1} className="h-28" />;
  }
  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  const stats = data;
  return (
    <div className="space-y-6">
      <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={String(stats?.users ?? 0)} icon={Users} />
        <StatCard
          label="Total technicians"
          value={String(stats?.technicians ?? 0)}
          icon={Wrench}
        />
        <StatCard
          label="Pending services"
          value={String(stats?.services.pending ?? 0)}
          hint="Waiting for approval"
          icon={Layers}
        />
        <StatCard
          label="Revenue"
          value={formatCurrency(stats?.revenue ?? 0, "$0")}
          hint="From paid transactions"
          icon={Receipt}
        />
      </section>

      {stats && (
        <section
          aria-label="Status breakdown"
          className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-sm sm:grid-cols-2"
        >
          <div>
            <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Services
            </h2>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-slate-600">
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <dt>Approved</dt>
                <dd className="font-semibold text-slate-800">{stats.services.approved}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <dt>Pending</dt>
                <dd className="font-semibold text-slate-800">{stats.services.pending}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <dt>Rejected</dt>
                <dd className="font-semibold text-slate-800">{stats.services.rejected}</dd>
              </div>
            </dl>
          </div>
          <div>
            <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Bookings
            </h2>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-slate-600">
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <dt>Requested</dt>
                <dd className="font-semibold text-slate-800">{stats.bookings.requested}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <dt>Accepted</dt>
                <dd className="font-semibold text-slate-800">{stats.bookings.accepted}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <dt>In progress</dt>
                <dd className="font-semibold text-slate-800">{stats.bookings.inProgress}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <dt>Completed</dt>
                <dd className="font-semibold text-slate-800">{stats.bookings.completed}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <dt>Rejected</dt>
                <dd className="font-semibold text-slate-800">{stats.bookings.rejected}</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <dt>Cancelled</dt>
                <dd className="font-semibold text-slate-800">{stats.bookings.cancelled}</dd>
              </div>
            </dl>
          </div>
        </section>
      )}
    </div>
  );
}
