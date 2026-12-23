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
 * Client shell shared by every dashboard page: role-based collapsible
 * sidebar on the left, top bar with the user menu, and the page content
 * (full width) on the right. The public Navbar/Footer are never here.
 */
export default function DashboardShell({
  user,
  role,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background lg:flex">
      <DashboardSidebar
        role={role}
        mobileOpen={mobileOpen}
        collapsed={collapsed}
        onClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          user={user}
          role={role}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((value) => !value)}
          onOpenSidebar={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
