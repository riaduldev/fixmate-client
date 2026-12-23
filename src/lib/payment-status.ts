import type { Payment } from "@/types/admin";

/**
 * Canonical status of a payment record.
 *
 * New records store `paymentStatus`; older ones stored `status`. Read both so
 * the UI never shows "unpaid" for a payment that actually succeeded.
 */
export function getPaymentStatus(payment: Payment): string {
  return payment.paymentStatus ?? payment.status ?? "unpaid";
}

/** True when the payment succeeded. */
export function isPaidPayment(payment: Payment): boolean {
  return getPaymentStatus(payment).toLowerCase() === "paid";
}
