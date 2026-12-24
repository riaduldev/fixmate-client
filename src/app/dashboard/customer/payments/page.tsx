"use client";

import Link from "next/link";
import { CreditCard } from "lucide-react";

import { useApi } from "@/hooks/use-api";
import { formatCurrency, formatDate } from "@/lib/format";
import { getPaymentStatus } from "@/lib/payment-status";
import { DownloadInvoiceButton } from "@/components/payments/DownloadInvoiceButton";
import type { Payment } from "@/types/admin";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/ui/status-badge";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import TableSkeleton from "@/components/skeletons/TableSkeleton";

export default function CustomerPaymentsPage() {
  const { data, error, loading, refetch } = useApi<Payment[]>("/api/payments/mine");

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Payment History"
        description="Payments you made for completed repairs."
      />

      {loading ? (
        <TableSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          message="Payments are made after a repair is completed. Your receipts will appear here."
          action={
            <Link
              href="/dashboard/customer/bookings"
              className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              View My Bookings
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <p className="px-4 py-2 text-xs text-muted-foreground sm:hidden">
            Scroll horizontally to view all columns.
          </p>
          <div
            role="region"
            aria-label="Payment history table"
            tabIndex={0}
            className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50"
          >
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-muted text-xs tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Service</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Technician</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Transaction</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Date</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Amount</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.map((payment) => (
                  <tr key={payment.id}>
                    <td className="px-5 py-3.5 font-medium text-foreground">
                      {payment.serviceTitle ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {payment.technicianName ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">
                      {payment.transactionId ?? payment.id.slice(-8)}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {formatDate(payment.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium text-foreground">
                      {formatCurrency(payment.amount, "—")}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <StatusBadge status={getPaymentStatus(payment)} />
                    </td>
                    <td className="px-5 py-3.5">
                      {payment.bookingId ? (
                        <DownloadInvoiceButton bookingId={payment.bookingId} />
                      ) : null}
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
