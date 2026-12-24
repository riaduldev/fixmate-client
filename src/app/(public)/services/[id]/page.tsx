import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  CalendarCheck,
  CircleAlert,
  Clock,
  MapPin,
  ShieldCheck,
  Store,
  Tag,
  UserRound,
  Wallet,
  Wrench,
} from "lucide-react";

import { getServiceById } from "@/lib/api";
import BookingRequestForm from "@/components/services/BookingRequestForm";
import TechnicianCard from "@/components/services/TechnicianCard";
import RatingSummary from "@/components/services/RatingSummary";

/**
 * /services/[id] — public service details page.
 *
 * The service is fetched before rendering (the route is dynamic), so an
 * unknown id can answer with a real 404 status via notFound().
 */
export default async function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Wait for a real request (outside try/catch on purpose) so the build
  // never calls the API.
  await connection();

  let service;
  try {
    service = await getServiceById(id);
  } catch (error) {
    console.error("Failed to load service:", error);
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to services
        </Link>
        <div
          role="alert"
          className="mt-6 flex flex-col items-center rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-6 py-10 text-center"
        >
          <CircleAlert className="size-10 text-red-500 dark:text-red-400" aria-hidden="true" />
          <h1 className="mt-3 font-semibold text-red-700 dark:text-red-300">Could not load this service</h1>
          <p className="mt-1 text-sm text-red-600 dark:text-red-300">
            Please check your connection and try again in a moment.
          </p>
        </div>
      </main>
    );
  }

  if (!service) notFound();

  const priceLabel =
    typeof service.startingPrice === "number"
      ? `$${service.startingPrice.toLocaleString()}`
      : "Price on request";
  const isHomeVisit = service.serviceMode !== "Shop Drop-off";

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to services
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* Service information */}
        <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
            {service.image ? (
              <Image
                src={service.image}
                alt={service.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground/50">
                <Wrench className="size-16" aria-hidden="true" />
              </div>
            )}
            <span className="absolute top-4 left-4 rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-primary shadow-sm backdrop-blur">
              {service.category}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {service.title}
            </h1>

            <RatingSummary
              averageRating={service.averageRating}
              reviewCount={service.reviewCount}
              className="mt-2"
            />

            <p className="mt-3 leading-relaxed text-muted-foreground">
              {service.description ??
                "The technician will inspect the device, explain the problem and carry out the repair. Full service details will be provided by the technician."}
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoItem icon={Wallet} label="Base price" value={priceLabel} />
              <InfoItem
                icon={UserRound}
                label="Technician"
                value={service.technicianName ?? "Verified Technician"}
              />
              <InfoItem
                icon={isHomeVisit ? MapPin : Store}
                label="Service mode"
                value={service.serviceMode ?? "To be confirmed"}
              />
              <InfoItem
                icon={MapPin}
                label="Service area"
                value={service.serviceArea ?? "Confirmed with the technician"}
              />
              <InfoItem
                icon={Clock}
                label="Estimated duration"
                value={service.estimatedDuration ?? "Confirmed with the technician"}
              />
              <InfoItem
                icon={ShieldCheck}
                label="Availability"
                value="Available for requests"
              />
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
              <Tag className="size-4 shrink-0 text-primary" aria-hidden="true" />
              Listed category: <span className="font-medium">{service.category}</span>
            </div>
          </div>
        </article>

        {/* Booking column */}
        <aside className="space-y-4">
          <BookingRequestForm serviceId={service.id} serviceTitle={service.title} />

          <TechnicianCard technician={service.technician} />

          <div className="rounded-2xl border border-border bg-muted p-5 text-sm text-muted-foreground">
            <p className="flex items-center gap-2 font-medium text-foreground">
              <CalendarCheck className="size-4 text-primary" aria-hidden="true" />
              How a request works
            </p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5">
              <li>Send a request with your address and preferred date.</li>
              <li>The technician accepts and confirms the schedule.</li>
              <li>Pay only after the repair is completed.</li>
            </ol>
          </div>
        </aside>
      </div>
    </main>
  );
}

/** One labelled row in the service details grid. */
function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Wallet;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/60 p-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-sm">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted-foreground/70">{label}</dt>
        <dd className="truncate text-sm font-medium text-foreground">{value}</dd>
      </div>
    </div>
  );
}
