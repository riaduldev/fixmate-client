import type { ReactNode } from "react";
import {
  Award,
  CalendarDays,
  MapPin,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { formatDate } from "@/lib/format";
import type { TechnicianProfile } from "@/types/technician";

/** A small labelled block used by the info card. */
function InfoBlock({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground/70 uppercase">
        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
        {title}
      </h3>
      <div className="mt-2 text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

/** Chips for skills / service areas, or nothing when the list is empty. */
function ChipList({ values }: { values: string[] }) {
  if (values.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {values.map((value) => (
        <li
          key={value}
          className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground"
        >
          {value}
        </li>
      ))}
    </ul>
  );
}

/**
 * Sidebar with the technician's details. Every field is optional, so old
 * accounts (created before the profile fields existed) still render fine.
 */
export default function TechnicianInfo({
  profile,
}: {
  profile: TechnicianProfile;
}) {
  const skills = profile.skills ?? [];
  const serviceAreas =
    profile.serviceAreas && profile.serviceAreas.length > 0
      ? profile.serviceAreas
      : profile.area
        ? [profile.area]
        : [];

  return (
    <section
      aria-labelledby="technician-info-heading"
      className="space-y-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <h2
        id="technician-info-heading"
        className="font-heading text-lg font-semibold text-foreground"
      >
        About the Technician
      </h2>

      <InfoBlock icon={UserRound} title="About">
        {profile.bio || "This technician has not written a bio yet."}
      </InfoBlock>

      {(skills.length > 0 || profile.specialty) && (
        <InfoBlock icon={Sparkles} title="Skills & specialties">
          {profile.specialty && (
            <p className="mb-2 font-medium text-foreground">{profile.specialty}</p>
          )}
          <ChipList values={skills} />
        </InfoBlock>
      )}

      <InfoBlock icon={Award} title="Experience">
        {profile.experience && profile.experience > 0
          ? `${profile.experience} ${profile.experience === 1 ? "year" : "years"} of hands-on repair experience`
          : "Experience details will be added soon."}
      </InfoBlock>

      <InfoBlock icon={MapPin} title="Service areas">
        {serviceAreas.length > 0 ? (
          <ChipList values={serviceAreas} />
        ) : (
          "Service area confirmed with the technician."
        )}
      </InfoBlock>

      {profile.memberSince && (
        <InfoBlock icon={CalendarDays} title="Member since">
          {formatDate(profile.memberSince)}
        </InfoBlock>
      )}
    </section>
  );
}
