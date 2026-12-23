"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, X } from "lucide-react";

import {
  DASHBOARD_NAV,
  PROFILE_NAV_ITEM,
  type DashboardNavItem,
} from "@/constants/dashboard-nav";
import { ROLE_LABELS, type UserRole } from "@/lib/roles";
import { cn } from "@/lib/utils";
import Logo from "@/components/shared/Logo";

interface DashboardSidebarProps {
  role: UserRole;
  /** Mobile drawer state (the desktop sidebar is always visible on lg). */
  mobileOpen: boolean;
  onClose: () => void;
}

/**
 * True when `href` is the current page. The role's overview link only
 * matches exactly, so sub-pages don't highlight it as well.
 */
function isActivePath(pathname: string, href: string, role: UserRole): boolean {
  if (pathname === href) return true;
  const isRoleRoot = href === `/dashboard/${role}`;
  return !isRoleRoot && pathname.startsWith(`${href}/`);
}

/** One sidebar link with an active highlight. */
function SidebarLink({
  item,
  active,
  onNavigate,
}: {
  item: DashboardNavItem;
  active: boolean;
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-indigo-50 text-[#4F46E5]"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
      )}
    >
      <Icon
        className={cn("size-4.5 shrink-0", active ? "text-[#4F46E5]" : "text-slate-400")}
        aria-hidden="true"
      />
      {item.label}
      {active && (
        <span className="ml-auto size-1.5 rounded-full bg-[#4F46E5]" aria-hidden="true" />
      )}
    </Link>
  );
}

export default function DashboardSidebar({
  role,
  mobileOpen,
  onClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const items = [...DASHBOARD_NAV[role], PROFILE_NAV_ITEM];

  const content = (
    <div className="flex h-full flex-col px-4 py-5">
      {/* Brand + close (mobile only) */}
      <div className="flex items-center justify-between">
        <Logo />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none lg:hidden"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Role badge */}
      <div className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-50/80 px-3 py-2.5 ring-1 ring-indigo-100">
        <span className="text-xs font-medium tracking-wide text-indigo-500 uppercase">
          {ROLE_LABELS[role]} workspace
        </span>
      </div>

      {/* Navigation */}
      <nav aria-label="Dashboard" className="mt-5 flex-1 space-y-1">
        {items.map((item) => (
          <SidebarLink
            key={item.href}
            item={item}
            active={isActivePath(pathname, item.href, role)}
            onNavigate={onClose}
          />
        ))}
      </nav>

      {/* Back to public site */}
      <Link
        href="/"
        onClick={onClose}
        className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-indigo-200 hover:text-[#4F46E5] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to FixMate
      </Link>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        {content}
      </aside>

      {/* Mobile drawer + backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          mobileOpen ? "" : "pointer-events-none"
        )}
      >
        <button
          type="button"
          aria-label="Close sidebar"
          tabIndex={mobileOpen ? 0 : -1}
          onClick={onClose}
          className={cn(
            "absolute inset-0 bg-slate-900/50 transition-opacity duration-300",
            mobileOpen ? "opacity-100" : "opacity-0"
          )}
        />
        <aside
          id="dashboard-sidebar"
          className={cn(
            "absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-xl transition-transform duration-300",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {content}
        </aside>
      </div>
    </>
  );
}
