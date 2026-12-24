import { Suspense, type ReactNode } from "react";

import { requireUser } from "@/lib/session";
import { normalizeRole } from "@/lib/roles";
import DashboardShell from "@/components/dashboard/DashboardShell";

async function AuthenticatedDashboard({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const role = normalizeRole(user);

  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, image: user.image }}
      role={role}
    >
      {children}
    </DashboardShell>
  );
}

/**
 * Layout for every /dashboard route: requires a signed-in user (logged-out
 * visitors are redirected by proxy.ts first, then verified here on the
 * server), and renders the sidebar + top bar shell. The public Navbar and
 * Footer are not part of this layout.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}
