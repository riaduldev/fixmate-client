"use client";

import { useState, type ReactNode } from "react";

import type { UserRole } from "@/lib/roles";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardTopbar from "@/components/dashboard/DashboardTopbar";

export interface DashboardUser {
  name: string;
  email: string;
  image?: string | null;
}

interface DashboardShellProps {
  user: DashboardUser;
  role: UserRole;
  children: ReactNode;
}

/**
 * Client shell shared by every dashboard page: role-based sidebar on the
 * left, top bar with the user menu, and the page content on the right.
 * The public Navbar/Footer are never rendered here.
 */
export default function DashboardShell({
  user,
  role,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // The sidebar closes the drawer itself on link clicks (see its onClose
  // callback), so no route-change effect is needed here.

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <DashboardSidebar
        role={role}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          user={user}
          role={role}
          onOpenSidebar={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
