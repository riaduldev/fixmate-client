import type { Metadata } from "next";

import PaymentConfirmation from "@/components/payments/PaymentConfirmation";

export const metadata: Metadata = {
  title: "Payment Successful | FixMate",
  description: "Your FixMate payment was completed successfully.",
};

/**
 * /payment/success?session_id=...
 *
 * Shown after Stripe redirects back. The client component asks the backend
 * to verify the Checkout session with Stripe before anything is marked paid.
 */
export default function PaymentSuccessPage() {
  return <PaymentConfirmation />;
}
