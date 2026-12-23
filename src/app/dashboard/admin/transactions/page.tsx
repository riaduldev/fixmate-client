"use client";

import { Receipt } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Payment } from "@/types/admin";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import LoadingRows from "@/components/dashboard/LoadingRows";

export default function AdminTransactionsPage() {
  const { data, error, loading, refetch } = useApi<Payment[]>("/api/admin/transactions");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="Transactions"
        description="Payments collected through the platform."
      />

      {loading ? (
        <LoadingRows rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions yet"
          description="Payment records appear here once the Stripe payment flow is connected and customers pay for completed repairs."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Payment</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Booking</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Provider</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Date</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Amount</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((payment) => (
                  <tr key={payment.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      {payment.id.slice(-8)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      {payment.bookingId ? payment.bookingId.slice(-8) : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{payment.provider ?? "—"}</td>
                    <td className="px-5 py-3.5 text-slate-500">{formatDate(payment.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right font-medium text-slate-800">
                      {formatCurrency(payment.amount, "—")}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <StatusBadge status={payment.status ?? "unpaid"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
