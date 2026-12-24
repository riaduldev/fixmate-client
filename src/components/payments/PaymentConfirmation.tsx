"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Clock,
  Loader2,
} from "lucide-react";

import { ApiError, authFetch } from "@/lib/auth-fetch";
import { toast } from "sonner";

type ConfirmStatus = "loading" | "confirmed" | "pending" | "error";

interface VerifiedPayment {
  amount: number;
  currency: string;
  transactionId: string;
}

interface ConfirmState {
  status: ConfirmStatus;
  message?: string;
  payment?: VerifiedPayment | null;
}

interface VerifyResponse {
  paymentStatus: string;
  payment?: VerifiedPayment | null;
}

/**
 * After Stripe redirects back, the page asks the backend to verify the
 * Checkout session with Stripe. The backend - not this page - decides
 * whether the booking becomes paid, so a reload is always safe: the
 * session id stays in the URL and verification simply runs again.
 */
export default function PaymentConfirmation() {
  return (
    <Suspense fallback={<PaymentResult state={{ status: "loading" }} />}>
      <PaymentConfirmationInner />
    </Suspense>
  );
}

function PaymentConfirmationInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [state, setState] = useState<ConfirmState>({
    status: sessionId ? "loading" : "pending",
    message: sessionId
      ? undefined
      : "This page was opened without a payment reference, so there is nothing to verify.",
  });

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    authFetch<VerifyResponse>(
      `/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`
    )
      .then((data) => {
        if (cancelled) return;
        if (data.paymentStatus === "paid") {
          toast.success("Payment confirmed.");
          setState({ status: "confirmed", payment: data.payment ?? null });
        } else {
          setState({
            status: "pending",
            message:
              "Stripe has not confirmed the payment yet. If you just paid, wait a moment and check your bookings.",
          });
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        toast.error(
          error instanceof ApiError
            ? error.message
            : "Could not verify the payment."
        );
        setState({
          status: "error",
          message:
            error instanceof ApiError
              ? error.message
              : "Could not verify the payment. Please check your bookings.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  return <PaymentResult state={state} />;
}

function formatAmount(payment: VerifiedPayment) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: (payment.currency || "usd").toUpperCase(),
    }).format(payment.amount);
  } catch {
    return `$${payment.amount}`;
  }
}

function PaymentResult({ state }: { state: ConfirmState }) {
  const { status, message, payment } = state;

  const content = {
    loading: {
      icon: <Loader2 className="size-8 animate-spin" aria-hidden="true" />,
      iconClass: "bg-accent text-primary",
      title: "Confirming your payment…",
      text: "Please wait while we verify the payment with Stripe.",
    },
    confirmed: {
      icon: <CheckCircle2 className="size-8" aria-hidden="true" />,
      iconClass: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300",
      title: "Payment successful",
      text: "Your payment is confirmed and your booking is marked as paid. Thank you!",
    },
    pending: {
      icon: <Clock className="size-8" aria-hidden="true" />,
      iconClass: "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300",
      title: "Payment not confirmed yet",
      text:
        message ??
        "If you just paid, it can take a moment. Your bookings page always shows the latest status.",
    },
    error: {
      icon: <CircleAlert className="size-8" aria-hidden="true" />,
      iconClass: "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300",
      title: "We could not verify the payment",
      text: message ?? "Please check your bookings page for the latest status.",
    },
  }[status];

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-lg shadow-slate-900/5">
        <span
          className={`mx-auto flex size-16 items-center justify-center rounded-full ${content.iconClass}`}
        >
          {content.icon}
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
          {content.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{content.text}</p>

        {status === "confirmed" && payment && (
          <dl className="mt-6 space-y-3 rounded-xl border border-border bg-muted p-4 text-left text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="font-semibold text-foreground">{formatAmount(payment)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Transaction ID</dt>
              <dd className="min-w-0 truncate font-mono text-xs text-muted-foreground" title={payment.transactionId}>
                {payment.transactionId}
              </dd>
            </div>
          </dl>
        )}

        <div className="mt-7 flex flex-col gap-2">
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            My Bookings
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
