import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  Briefcase,
  CalendarDays,
  MapPin,
  UserRound,
} from "lucide-react";

import { formatDate } from "@/lib/format";
import type { TechnicianProfile } from "@/types/technician";
import RatingSummary from "@/components/services/RatingSummary";
import { Button } from "@/components/ui/button";

/**
 * Hero of the public technician profile: photo, identity, trust signals
 * (verified badge, rating, completed jobs) and availability.
 * Every value comes from the API - nothing is invented here.
 */
export default function TechnicianProfileHeader({
  profile,
}: {
  profile: TechnicianProfile;
}) {
  const available = profile.isAvailable === true;

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {/* Plain brand band - no gradients */}
      <div className="h-20 bg-primary/10 sm:h-24" />

      <div className="px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:gap-4">
            {profile.image ? (
              <Image
                src={profile.image}
                alt={profile.name || "Technician"}
                width={112}
                height={112}
                priority
                className="size-24 shrink-0 rounded-2xl border-4 border-card bg-muted object-cover shadow-sm sm:size-28"
              />
            ) : (
              <span className="flex size-24 shrink-0 items-center justify-center rounded-2xl border-4 border-card bg-accent text-primary shadow-sm sm:size-28">
                <UserRound className="size-10" aria-hidden="true" />
              </span>
            )}

            <div className="min-w-0 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {profile.name || "Technician"}
                </h1>
                {profile.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-primary ring-1 ring-primary/20">
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    Verified Technician
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm font-medium text-primary">
                {profile.specialty || "Repair Technician"}
              </p>
            </div>
          </div>

          <span
            className={
              available
                ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200 dark:ring-emerald-800"
                : "inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground ring-1 ring-border"
            }
          >
            <span
              className={
                available
                  ? "size-1.5 rounded-full bg-emerald-500"
                  : "size-1.5 rounded-full bg-muted-foreground"
              }
              aria-hidden="true"
            />
            {available ? "Available" : "Unavailable"}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <RatingSummary
            averageRating={profile.averageRating}
            reviewCount={profile.reviewCount}
          />
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="size-4 shrink-0" aria-hidden="true" />
            {profile.totalCompletedJobs ?? 0} completed jobs
          </span>
          {profile.area && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              {profile.area}
            </span>
          )}
          {profile.memberSince && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              Member since {formatDate(profile.memberSince)}
            </span>
          )}
        </div>

        {profile.bio && (
          <p className="mt-4 line-clamp-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {profile.bio}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <Button render={<Link href="/services" />} nativeButton={false}>
            Book a repair
          </Button>
          <Button
            render={<Link href="#technician-services" />}
            nativeButton={false}
            variant="outline"
          >
            View services
          </Button>
        </div>
      </div>
    </section>
  );
}
