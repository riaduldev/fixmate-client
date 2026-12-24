import { Suspense } from "react";
import Link from "next/link";
import { Inbox, PlusCircle, Wrench, type LucideIcon } from "lucide-react";

import { requireUser } from "@/lib/session";
import PageHeader from "@/components/dashboard/PageHeader";
import TechnicianOverview from "@/components/dashboard/technician/TechnicianOverview";
import TechnicianAnalytics from "@/components/dashboard/analytics/TechnicianAnalytics";

/** Shortcut cards under the overview. */
const QUICK_ACTIONS: {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    href: "/dashboard/technician/add-service",
    label: "Add Service",
    description: "List a new repair offer",
    icon: PlusCircle,
  },
  {
    href: "/dashboard/technician/my-services",
    label: "My Services",
    description: "Manage your listings",
    icon: Wrench,
  },
  {
    href: "/dashboard/technician/requests",
    label: "Booking Requests",
    description: "Respond to customers",
    icon: Inbox,
  },
];

function AddServiceAction() {
  return (
    <Link
      href="/dashboard/technician/add-service"
      className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      Add a Service
    </Link>
  );
}

async function TechnicianWelcomeHeader() {
  const user = await requireUser();
  const firstName = user.name?.trim().split(/\s+/)[0] || "there";

  return (
    <PageHeader
      title={`Welcome back, ${firstName}`}
      description="Here is an overview of your repair work."
      action={<AddServiceAction />}
    />
  );
}

export default function TechnicianDashboardPage() {
  return (
    <div className="w-full space-y-8">
      <Suspense
        fallback={
          <PageHeader
            title="Welcome back"
            description="Here is an overview of your repair work."
            action={<AddServiceAction />}
          />
        }
      >
        <TechnicianWelcomeHeader />
      </Suspense>

      <TechnicianOverview /><TechnicianAnalytics />

      <section aria-labelledby="quick-actions-heading">
        <h2 id="quick-actions-heading" className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Quick actions
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <action.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold text-foreground">{action.label}</span>
                <span className="block truncate text-xs text-muted-foreground">{action.description}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
