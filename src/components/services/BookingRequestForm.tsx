"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Loader2,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import { normalizeRole, ROLE_DASHBOARD, ROLE_LABELS } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Matches the backend validation in fix-mate-server (booking.controller.js). */
const MIN_DESCRIPTION_LENGTH = 20;
const MAX_DESCRIPTION_LENGTH = 1000;
const PHONE_PATTERN = /^[0-9+\-\s()]{6,20}$/;

interface BookingErrors {
  phone?: string;
  address?: string;
  preferredDate?: string;
  issueDescription?: string;
}

function validateBooking(values: {
  phone: string;
  address: string;
  preferredDate: string;
  issueDescription: string;
}): BookingErrors {
  const errors: BookingErrors = {};

  if (!values.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = "Please enter a valid phone number (6-20 digits).";
  }

  if (!values.address.trim()) {
    errors.address = "Service address is required.";
  } else if (values.address.trim().length < 10) {
    errors.address = "Please enter the full address (at least 10 characters).";
  }

  if (!values.preferredDate) {
    errors.preferredDate = "Please pick a preferred date.";
  } else if (values.preferredDate < new Date().toISOString().slice(0, 10)) {
    errors.preferredDate = "The date cannot be in the past.";
  }

  const description = values.issueDescription.trim();
  if (!description) {
    errors.issueDescription = "Please describe the problem.";
  } else if (description.length < MIN_DESCRIPTION_LENGTH) {
    errors.issueDescription = `Please add a little more detail (at least ${MIN_DESCRIPTION_LENGTH} characters).`;
  }

  return errors;
}

/** The signed-in customer, as far as this form needs it. */
interface Customer {
  name?: string | null;
  email: string;
  phone?: string | null;
}

/**
 * Repair request section on the service details page.
 *
 * Access rules (checked against the live session, in addition to the
 * server-side API guards):
 *  - logged out        -> "Request Repair" sends the user to sign-in first,
 *                         keeping this service page as the callback URL
 *  - technician/admin  -> no button, only the "customers only" message
 *  - customer          -> "Request Repair" opens the form, which POSTs to
 *                         /api/bookings
 */
export default function BookingRequestForm({
  serviceId,
  serviceTitle,
}: {
  serviceId: string;
  serviceTitle: string;
}) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = normalizeRole(user);

  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const callbackUrl = encodeURIComponent(`/services/${serviceId}`);

  // While the session loads, keep the space stable with a small skeleton.
  if (isPending) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6" aria-hidden="true">
        <div className="h-6 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-4 h-10 animate-pulse rounded-lg bg-muted" />
        <div className="mt-3 h-10 animate-pulse rounded-lg bg-muted" />
        <div className="mt-3 h-24 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  // Logged-out visitors: the button sends them to sign-in, then back here.
  if (!user) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent text-primary">
          <Wrench className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-foreground">
          Need this repair?
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
          Sign in as a customer to send a request. After signing in you will
          come back to this service.
        </p>
        <Link
          href={`/sign-in?callbackUrl=${callbackUrl}`}
          className="mt-5 inline-flex h-10 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Request Repair
        </Link>
      </div>
    );
  }

  // Only customers may book; technicians and admins get a clear message.
  if (role !== "customer") {
    return (
      <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-6 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-4 text-sm font-semibold text-amber-900 dark:text-amber-200">
          Only customers can request a repair.
        </p>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-amber-700 dark:text-amber-300">
          You are signed in as a {ROLE_LABELS[role]}.
        </p>
        <Link
          href={ROLE_DASHBOARD[role]}
          className="mt-5 inline-flex h-10 items-center rounded-full border border-amber-300 dark:border-amber-800 bg-card px-6 text-sm font-medium text-amber-800 dark:text-amber-200 transition-colors hover:bg-amber-100 dark:hover:bg-amber-950/60 focus-visible:ring-2 focus-visible:ring-amber-400/40 focus-visible:outline-none"
        >
          Go to My Dashboard
        </Link>
      </div>
    );
  }

  // Success panel after a real 201 from the API.
  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-6 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-300">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-emerald-900 dark:text-emerald-200">
          Request sent
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-emerald-700 dark:text-emerald-300">
          Your booking request for {serviceTitle} was sent to the technician.
          You can follow its status from your bookings page.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-10 items-center rounded-full bg-emerald-600 px-5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
          >
            View My Bookings
          </Link>
          <Link
            href="/services"
            className="inline-flex h-10 items-center rounded-full border border-emerald-300 dark:border-emerald-800 bg-card px-5 text-sm font-medium text-emerald-800 dark:text-emerald-200 transition-colors hover:bg-emerald-100 dark:hover:bg-emerald-950/60 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
          >
            Browse More Services
          </Link>
        </div>
      </div>
    );
  }

  // Customer, before opening the form.
  if (!showForm) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent text-primary">
          <Wrench className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-foreground">
          Request this repair
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
          Send a request for {serviceTitle} with your address and preferred date.
        </p>
        <Button
          type="button"
          onClick={() => setShowForm(true)}
          className="mt-5 h-10 rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90"
        >
          Request Repair
        </Button>
      </div>
    );
  }

  return (
    <RepairRequestForm
      serviceId={serviceId}
      customer={user}
      onCancel={() => setShowForm(false)}
      onSuccess={() => {
        setShowForm(false);
        setSubmitted(true);
      }}
    />
  );
}

/**
 * The actual request form, mounted only once a customer is known, so the
 * phone field can start from their profile value.
 */
function RepairRequestForm({
  serviceId,
  customer,
  onCancel,
  onSuccess,
}: {
  serviceId: string;
  customer: Customer;
  onCancel: () => void;
  onSuccess: () => void;
}) {
  const [phone, setPhone] = useState(customer.phone ?? "");
  const [address, setAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [errors, setErrors] = useState<BookingErrors>({});
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return; // ignore double clicks / double submits

    const validationErrors = validateBooking({
      phone,
      address,
      preferredDate,
      issueDescription,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      await authFetch("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          serviceId,
          phone: phone.trim(),
          address: address.trim(),
          preferredDate,
          issueDescription: issueDescription.trim(),
        }),
      });
      toast.success("Booking request sent!");
      onSuccess();
    } catch (error) {
      // Includes the backend's 409 duplicate message.
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Could not send your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField(setter: (value: string) => void, field: keyof BookingErrors) {
    return (value: string) => {
      setter(value);
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    };
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-foreground">Request this repair</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Sending as{" "}
        <span className="font-medium text-muted-foreground">
          {customer.name || customer.email}
        </span>
        .
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        {/* Identity comes from the session; the backend ignores these fields. */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="booking-name">Name</Label>
            <Input
              id="booking-name"
              value={customer.name ?? ""}
              readOnly
              aria-readonly="true"
              className="h-10 bg-muted text-muted-foreground"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="booking-email">Email</Label>
            <Input
              id="booking-email"
              type="email"
              value={customer.email}
              readOnly
              aria-readonly="true"
              className="h-10 bg-muted text-muted-foreground"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="booking-phone">Phone</Label>
            <Input
              id="booking-phone"
              type="tel"
              value={phone}
              onChange={(event) => updateField(setPhone, "phone")(event.target.value)}
              placeholder="e.g. 01XXX-XXXXXX"
              autoComplete="tel"
              disabled={loading}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "booking-phone-error" : undefined}
              className="h-10"
            />
            <FieldError id="booking-phone-error" message={errors.phone} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="booking-date">Preferred date</Label>
            <div className="relative">
              <CalendarDays
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70"
                aria-hidden="true"
              />
              <Input
                id="booking-date"
                type="date"
                min={today}
                value={preferredDate}
                onChange={(event) =>
                  updateField(setPreferredDate, "preferredDate")(event.target.value)
                }
                disabled={loading}
                aria-invalid={Boolean(errors.preferredDate)}
                aria-describedby={
                  errors.preferredDate ? "booking-date-error" : undefined
                }
                className="h-10 pl-9"
              />
            </div>
            <FieldError id="booking-date-error" message={errors.preferredDate} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="booking-address">Service address</Label>
          <Input
            id="booking-address"
            type="text"
            value={address}
            onChange={(event) => updateField(setAddress, "address")(event.target.value)}
            placeholder="House, road, area, city"
            autoComplete="street-address"
            disabled={loading}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? "booking-address-error" : undefined}
            className="h-10"
          />
          <FieldError id="booking-address-error" message={errors.address} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="booking-issue">Describe the problem</Label>
          <textarea
            id="booking-issue"
            value={issueDescription}
            onChange={(event) =>
              updateField(setIssueDescription, "issueDescription")(event.target.value)
            }
            placeholder="What happened? Any error message, noise or damage?"
            rows={4}
            maxLength={MAX_DESCRIPTION_LENGTH}
            disabled={loading}
            aria-invalid={Boolean(errors.issueDescription)}
            aria-describedby={
              errors.issueDescription
                ? "booking-issue-hint booking-issue-error"
                : "booking-issue-hint"
            }
            className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
          />
          <div className="flex items-center justify-between gap-2">
            <p id="booking-issue-hint" className="text-xs text-muted-foreground/70">
              At least {MIN_DESCRIPTION_LENGTH} characters.
            </p>
            <p className="text-xs text-muted-foreground/70">
              {issueDescription.length}/{MAX_DESCRIPTION_LENGTH}
            </p>
          </div>
          <FieldError id="booking-issue-error" message={errors.issueDescription} />
        </div>

        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={loading}
            className="h-11 flex-1 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Sending…
              </>
            ) : (
              "Send Booking Request"
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={onCancel}
            className="h-11 rounded-full px-5 text-muted-foreground"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

/** Small red validation message shown under a field. */
function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-300">
      <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
