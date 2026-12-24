import { Suspense } from "react";
import Link from "next/link";
import { Search, UserRound, type LucideIcon } from "lucide-react";

import { requireUser } from "@/lib/session";
import PageHeader from "@/components/dashboard/PageHeader";
import CustomerOverview from "@/components/dashboard/customer/CustomerOverview";
import CustomerAnalytics from "@/components/dashboard/analytics/CustomerAnalytics";

/** Shortcut cards under the overview. */
const QUICK_ACTIONS: {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    href: "/services",
    label: "Browse Services",
    description: "Find the repair you need",
    icon: Search,
  },
  {
    href: "/dashboard/profile",
    label: "Update Profile",
    description: "Keep your details current",
    icon: UserRound,
  },
];

function BookRepairAction() {
  return (
    <Link
      href="/services"
      className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      Book a Repair
    </Link>
  );
}

async function CustomerWelcomeHeader() {
  const user = await requireUser();
  const firstName = user.name?.trim().split(/\s+/)[0] || "there";

  return (
    <PageHeader
      title={`Welcome back, ${firstName}`}
      description="Here is an overview of your repair activity."
      action={<BookRepairAction />}
    />
  );
}

export default function CustomerDashboardPage() {
  return (
    <div className="w-full space-y-8">
      <Suspense
        fallback={
          <PageHeader
            title="Welcome back"
            description="Here is an overview of your repair activity."
            action={<BookRepairAction />}
          />
        }
      >
        <CustomerWelcomeHeader />
      </Suspense>

      <CustomerOverview /><CustomerAnalytics />

      <section aria-labelledby="quick-actions-heading">
        <h2 id="quick-actions-heading" className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Quick actions
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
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
