"use client";

import { useEffect, useRef } from "react";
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
  /** Desktop icon-only mode. */
  collapsed: boolean;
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
  compact,
  onNavigate,
}: {
  item: DashboardNavItem;
  active: boolean;
  compact: boolean;
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={compact ? item.label : undefined}
      title={compact ? item.label : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        compact && "justify-center px-0",
        active
          ? "bg-accent text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon
        className={cn(
          "size-4.5 shrink-0",
          active ? "text-primary" : "text-muted-foreground/70"
        )}
        aria-hidden="true"
      />
      {!compact && item.label}
      {active && !compact && (
        <span className="ml-auto size-1.5 rounded-full bg-primary" aria-hidden="true" />
      )}
    </Link>
  );
}

export default function DashboardSidebar({
  role,
  mobileOpen,
  collapsed,
  onClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const items = [...DASHBOARD_NAV[role], PROFILE_NAV_ITEM];
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const drawer = drawerRef.current;
      if (!drawer) return;

      const focusable = Array.from(
        drawer.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      if (event.shiftKey && (activeElement === first || !drawer.contains(activeElement))) {
        event.preventDefault();
        last?.focus();
      } else if (
        !event.shiftKey &&
        (activeElement === last || !drawer.contains(activeElement))
      ) {
        event.preventDefault();
        first?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onClose]);

  /** Shared sidebar body; the mobile drawer is never collapsed. */
  function renderContent(compact: boolean, showClose: boolean) {
    return (
      <div className="flex h-full flex-col overflow-y-auto px-4 py-5">
        {/* Brand + close (mobile only) */}
        <div className={cn("flex items-center", compact ? "justify-center" : "justify-between")}>
          <Logo compact={compact} />
          {showClose && (
            <button
              type="button"
              ref={closeButtonRef}
              onClick={onClose}
              aria-label="Close sidebar"
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <X className="size-5" />
            </button>
          )}
        </div>

        {/* Role badge */}
        {!compact && (
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-accent px-3 py-2.5 ring-1 ring-primary/20">
            <span className="text-xs font-medium tracking-wide text-primary uppercase">
              {ROLE_LABELS[role]} workspace
            </span>
          </div>
        )}

        {/* Navigation */}
        <nav aria-label="Dashboard" className={cn("flex-1 space-y-1", compact ? "mt-6" : "mt-5")}>
          {items.map((item) => (
            <SidebarLink
              key={item.href}
              item={item}
              active={isActivePath(pathname, item.href, role)}
              compact={compact}
              onNavigate={onClose}
            />
          ))}
        </nav>

        {/* Back to public site */}
        <Link
          href="/"
          onClick={onClose}
          aria-label={compact ? "Back to FixMate" : undefined}
          title={compact ? "Back to FixMate" : undefined}
          className={cn(
            "mt-4 flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/20 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
            compact && "justify-center px-0"
          )}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {!compact && "Back to FixMate"}
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Desktop sidebar (collapsible) */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-border bg-card transition-[width] duration-200 lg:block",
          collapsed ? "w-20" : "w-64"
        )}
      >
        {renderContent(collapsed, false)}
      </aside>

      {/* Mobile drawer + backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          mobileOpen ? "" : "pointer-events-none"
        )}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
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
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
          aria-hidden={!mobileOpen}
          tabIndex={-1}
          className={cn(
            "absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-card shadow-xl transition-transform duration-300",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {renderContent(false, true)}
        </aside>
      </div>
    </>
  );
}
