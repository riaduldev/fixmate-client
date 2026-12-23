import {
  ClipboardList,
  CreditCard,
  Search,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";

interface Step {
  title: string;
  description: string;
  icon: LucideIcon;
}

/** The four steps, in order. Add/remove steps here only. */
const STEPS: Step[] = [
  {
    title: "Find a Service",
    description:
      "Browse available repair services and choose the one that matches your needs.",
    icon: Search,
  },
  {
    title: "Send a Request",
    description:
      "Select your preferred service, provide the details, and submit your repair request.",
    icon: ClipboardList,
  },
  {
    title: "Technician Fixes It",
    description:
      "A qualified technician accepts your request and completes the repair.",
    icon: Wrench,
  },
  {
    title: "Pay After Completion",
    description:
      "Review the completed repair and pay securely after the service is finished.",
    icon: CreditCard,
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-muted/40 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="How FixMate Works"
          subtitle="Getting your device repaired is simple, transparent, and hassle-free."
        />

        <div className="relative mt-12">
          {/* Dashed connector line behind the step icons (desktop only) */}
          <div
            aria-hidden="true"
            className="absolute top-10 right-[12%] left-[12%] hidden border-t-2 border-dashed border-primary/20 lg:block"
          />

          <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative mx-auto flex size-20 items-center justify-center rounded-full bg-accent text-primary ring-8 ring-card">
                  <step.icon className="size-9" aria-hidden="true" />
                  <span className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full bg-cta text-xs font-bold text-cta-foreground shadow-sm">
                    {index + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
