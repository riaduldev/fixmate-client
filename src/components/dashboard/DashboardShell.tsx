"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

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
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  const closeMobileSidebar = useCallback(() => {
    setMobileOpen(false);
    window.requestAnimationFrame(() => mobileTriggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-background lg:flex">
      <a
        href="#dashboard-content"
        className="sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:not-sr-only focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:font-medium focus:text-primary-foreground focus:shadow-lg focus:outline-none"
      >
        Skip to content
      </a>
      <DashboardSidebar
        role={role}
        mobileOpen={mobileOpen}
        collapsed={collapsed}
        onClose={closeMobileSidebar}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          user={user}
          role={role}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((value) => !value)}
          onOpenSidebar={() => setMobileOpen(true)}
          mobileTriggerRef={mobileTriggerRef}
        />
        <main
          id="dashboard-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 lg:p-8 focus:outline-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
