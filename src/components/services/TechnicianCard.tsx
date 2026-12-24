import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, UserRound } from "lucide-react";
import type { TechnicianSummary } from "@/types/service";

/**
 * Public technician profile shown on the service details page.
 * The data is embedded in the service API response (never invented here);
 * renders nothing when the technician could not be found.
 */
export default function TechnicianCard({
  technician,
}: {
  technician?: TechnicianSummary | null;
}) {
  if (!technician) return null;

  return (
    <section
      aria-labelledby="technician-heading"
      className="rounded-2xl border border-border bg-card p-5 shadow-sm"
    >
      <h2
        id="technician-heading"
        className="text-sm font-semibold tracking-wide text-muted-foreground/70 uppercase"
      >
        About the technician
      </h2>

      <div className="mt-4 flex items-center gap-3">
        {technician.image ? (
          <Image
            src={technician.image}
            alt={technician.name || "Technician"}
            width={48}
            height={48}
            className="size-12 rounded-full object-cover"
          />
        ) : (
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
            <UserRound className="size-6" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">
            {technician.name || "Verified Technician"}
          </p>
          {technician.area && (
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              {technician.area}
            </p>
          )}
        </div>
      </div>

      {technician.bio && (
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {technician.bio}
        </p>
      )}

      <Link
        href={`/technicians/${technician.id}`}
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        View full profile
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </section>
  );
}
