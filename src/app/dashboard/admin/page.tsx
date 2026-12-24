import { Suspense } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  ClipboardList,
  Layers,
  Receipt,
  Users,
  type LucideIcon,
} from "lucide-react";

import { requireUser } from "@/lib/session";
import PageHeader from "@/components/dashboard/PageHeader";
import AdminOverview from "@/components/dashboard/admin/AdminOverview";
import AdminAnalytics from "@/components/dashboard/analytics/AdminAnalytics";

/** Shortcut cards under the stats. */
const QUICK_ACTIONS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
  { href: "/dashboard/admin/services", label: "Manage Services", icon: Layers },
  { href: "/dashboard/admin/bookings", label: "Manage Bookings", icon: ClipboardList },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
];

function BookingsAction() {
  return (
    <Link
      href="/dashboard/admin/bookings"
      className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <CalendarCheck className="size-4" aria-hidden="true" />
      Bookings
    </Link>
  );
}

async function AdminWelcomeHeader() {
  const user = await requireUser();
  const firstName = user.name?.trim().split(/\s+/)[0] || "there";

  return (
    <PageHeader
      title={`Welcome back, ${firstName}`}
      description="Platform overview for administrators."
      action={<BookingsAction />}
    />
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="w-full space-y-8">
      <Suspense
        fallback={
          <PageHeader
            title="Welcome back"
            description="Platform overview for administrators."
            action={<BookingsAction />}
          />
        }
      >
        <AdminWelcomeHeader />
      </Suspense>

      <AdminOverview /><AdminAnalytics />

      <section aria-labelledby="management-heading">
        <h2 id="management-heading" className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Management
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <action.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="truncate font-semibold text-foreground">{action.label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
