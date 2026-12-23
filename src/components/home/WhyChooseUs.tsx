import {
  BadgeCheck,
  CalendarCheck,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";

interface TrustPoint {
  title: string;
  description: string;
  icon: LucideIcon;
}

/** Trust points only — no invented platform numbers/statistics. */
const TRUST_POINTS: TrustPoint[] = [
  {
    title: "Verified Technicians",
    description: "Find skilled technicians who provide reliable repair services.",
    icon: ShieldCheck,
  },
  {
    title: "Pay After Service",
    description: "Pay only after your repair job has been completed.",
    icon: Wallet,
  },
  {
    title: "Easy Booking",
    description: "Request repair services through a simple and convenient process.",
    icon: CalendarCheck,
  },
  {
    title: "Trusted Service",
    description: "Get transparent service information and reliable support.",
    icon: BadgeCheck,
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-muted/40 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Why Choose FixMate"
          subtitle="A simple, trusted way to get your devices working again."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_POINTS.map((point) => (
            <div
              key={point.title}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <point.icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold text-foreground">{point.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {point.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
