"use client";

import Link from "next/link";
import type { RefObject } from "react";
import {
  ChevronDown,
  House,
  LogOut,
  Menu,
  PanelLeft,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { getInitials } from "@/lib/initials";
import { ROLE_LABELS, type UserRole } from "@/lib/roles";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Logo from "@/components/shared/Logo";
import ThemeToggle from "@/components/ui/theme-toggle";

interface DashboardTopbarProps {
  user: { name: string; email: string; image?: string | null };
  role: UserRole;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onOpenSidebar: () => void;
  mobileTriggerRef: RefObject<HTMLButtonElement | null>;
}

/**
 * Sticky top bar of the dashboard: sidebar toggles on the left, the
 * signed-in user (avatar, name, role) and a profile dropdown with
 * "Update Profile" and "Sign Out" on the right.
 */
export default function DashboardTopbar({
  user,
  role,
  collapsed,
  onToggleCollapsed,
  onOpenSidebar,
  mobileTriggerRef,
}: DashboardTopbarProps) {
  const displayName = user.name.trim() || user.email.split("@")[0] || "User";

  async function handleSignOut() {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error("Could not sign out. Please try again.");
      return;
    }
    // Full reload: drops every cached session value from the page.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- required after sign-out
    window.location.assign("/");
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-border bg-card px-3 sm:gap-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
        {/* Mobile: open the sidebar drawer */}
        <button
          type="button"
          ref={mobileTriggerRef}
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
          aria-controls="dashboard-sidebar"
          className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none lg:hidden"
        >
          <Menu className="size-5" />
        </button>
        {/* Desktop: collapse/expand the sidebar */}
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-controls="dashboard-sidebar"
          aria-expanded={!collapsed}
          className="hidden size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none lg:inline-flex"
        >
          <PanelLeft className="size-5" />
        </button>
        {/* Mobile: the sidebar (with the logo) is hidden, so show it here */}
        <div className="lg:hidden">
          <Logo />
        </div>
        <span className="hidden text-sm font-medium text-muted-foreground/70 lg:inline">
          Dashboard
        </span>
        {/* Home: present on every dashboard page, all screen sizes */}
        <Link
          href="/"
          aria-label="Go to the FixMate home page"
          title="Home"
          className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <House className="size-5" aria-hidden="true" />
        </Link>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <span className="hidden rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-primary ring-1 ring-primary/20 sm:inline-flex">
          {ROLE_LABELS[role]}
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex items-center gap-2 rounded-full py-1 pr-1.5 pl-1 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
            aria-label="Open account menu"
          >
            <Avatar>
              {user.image ? <AvatarImage src={user.image} alt={displayName} /> : null}
              <AvatarFallback className="bg-accent font-medium text-primary">
                {getInitials(user.name, user.email)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden max-w-36 truncate text-sm font-medium text-foreground sm:block">
              {displayName}
            </span>
            <ChevronDown className="size-4 text-muted-foreground" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" style={{ minWidth: "16rem" }}>
            <div className="px-2.5 py-2">
              <p className="truncate text-sm font-semibold text-foreground">
                {displayName}
              </p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              <span className="mt-1.5 inline-flex rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-primary ring-1 ring-primary/20">
                {ROLE_LABELS[role]}
              </span>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              render={<Link href="/dashboard/profile" />}
              className="gap-2.5 px-2.5 py-2"
            >
              <UserRound className="size-4" />
              Update Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => void handleSignOut()}
              className="gap-2.5 px-2.5 py-2"
            >
              <LogOut className="size-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
