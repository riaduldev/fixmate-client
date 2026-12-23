import Link from "next/link";
import { Search, UserRound, type LucideIcon } from "lucide-react";

import { requireUser } from "@/lib/session";
import PageHeader from "@/components/dashboard/PageHeader";
import CustomerOverview from "@/components/dashboard/customer/CustomerOverview";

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

export default async function CustomerDashboardPage() {
  const user = await requireUser();
  const firstName = user.name?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Here is an overview of your repair activity."
        action={
          <Link
            href="/services"
            className="inline-flex h-10 items-center rounded-full bg-[#4F46E5] px-5 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
          >
            Book a Repair
          </Link>
        }
      />

      <CustomerOverview />

      <section aria-labelledby="quick-actions-heading">
        <h2 id="quick-actions-heading" className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
          Quick actions
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5] transition-colors group-hover:bg-[#4F46E5] group-hover:text-white">
                <action.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold text-slate-800">{action.label}</span>
                <span className="block truncate text-xs text-slate-500">{action.description}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
