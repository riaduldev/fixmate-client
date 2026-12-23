"use client";

import { Receipt, Wallet } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { formatCurrency, formatDate } from "@/lib/format";
import { getPaymentStatus, isPaidPayment } from "@/lib/payment-status";
import type { Payment } from "@/types/admin";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import StatsSkeleton from "@/components/skeletons/StatsSkeleton";
import TableSkeleton from "@/components/skeletons/TableSkeleton";

export default function AdminTransactionsPage() {
  const { data, error, loading, refetch } = useApi<Payment[]>("/api/admin/transactions");

  // Revenue counts successful payments only - never unpaid/failed records.
  const totalRevenue = (data ?? [])
    .filter(isPaidPayment)
    .reduce((sum, payment) => sum + (payment.amount ?? 0), 0);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="Transactions"
        description="Payments collected through the platform."
      />

      {loading ? (
        <StatsSkeleton cards={1} />
      ) : error ? null : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Wallet className="size-4" aria-hidden="true" />
            Total Revenue
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-emerald-900">
            {formatCurrency(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            Sum of every successful payment.
          </p>
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions yet"
          message="Payment records appear here after customers pay for completed repairs."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Service</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Customer</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Technician</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Transaction</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Date</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Amount</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((payment) => (
                  <tr key={payment.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      {payment.serviceTitle ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {payment.customerName ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {payment.technicianName ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      {payment.transactionId ?? payment.id.slice(-8)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {formatDate(payment.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium text-slate-800">
                      {formatCurrency(payment.amount, "—")}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <StatusBadge status={getPaymentStatus(payment)} />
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
