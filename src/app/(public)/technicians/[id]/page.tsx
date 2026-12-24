import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, CircleAlert, Wrench } from "lucide-react";

import {
  getTechnicianById,
  getTechnicianReviews,
  getTechnicianServices,
} from "@/lib/api";
import type { Service } from "@/types/service";
import type {
  TechnicianProfile,
  TechnicianReviews as TechnicianReviewsData,
} from "@/types/technician";
import ServiceCard from "@/components/ui/service-card";
import EmptyState from "@/components/dashboard/EmptyState";
import TechnicianProfileHeader from "@/components/technicians/TechnicianProfileHeader";
import TechnicianInfo from "@/components/technicians/TechnicianInfo";
import TechnicianReviews from "@/components/technicians/TechnicianReviews";

/** Empty review summary used before the request resolves (and on error). */
const NO_REVIEWS: TechnicianReviewsData = {
  items: [],
  averageRating: null,
  reviewCount: 0,
  distribution: {},
};

/**
 * /technicians/[id] - public technician profile.
 *
 * Server component: the profile, its services and its reviews are fetched in
 * one request each (in parallel), so the page is fast and works without
 * JavaScript. No login is required.
 */
export default async function TechnicianProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Wait for a real request (outside try/catch on purpose) so the build
  // never calls the API.
  await connection();

  let profile: TechnicianProfile | null = null;
  let services: Service[] = [];
  let reviews: TechnicianReviewsData = NO_REVIEWS;

  try {
    profile = await getTechnicianById(id);
    if (profile) {
      [services, reviews] = await Promise.all([
        getTechnicianServices(id),
        getTechnicianReviews(id),
      ]);
    }
  } catch (error) {
    console.error("Failed to load technician:", error);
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
          <h1 className="mt-3 font-semibold text-red-700 dark:text-red-300">
            Could not load this technician
          </h1>
          <p className="mt-1 text-sm text-red-600 dark:text-red-300">
            Please check your connection and try again in a moment.
          </p>
        </div>
      </main>
    );
  }

  // Unknown id, or the user exists but is not a technician.
  if (!profile) notFound();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to services
      </Link>

      <div className="mt-6">
        <TechnicianProfileHeader profile={profile} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          <section
            id="technician-services"
            aria-labelledby="technician-services-heading"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="technician-services-heading"
                className="font-heading text-xl font-bold text-foreground"
              >
                Services by {profile.name}
              </h2>
              <Link
                href="/services"
                className="text-sm font-medium text-primary hover:underline"
              >
                Browse all services
              </Link>
            </div>

            {services.length > 0 ? (
              <div className="mt-4 grid gap-6 sm:grid-cols-2">
                {services.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            ) : (
              <div className="mt-4">
                <EmptyState
                  icon={Wrench}
                  title="No services available"
                  message="This technician has no approved, available services right now."
                />
              </div>
            )}
          </section>

          <TechnicianReviews reviews={reviews} />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <TechnicianInfo profile={profile} />
        </aside>
      </div>
    </main>
  );
}
