"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Logo from "./Logo";

/** Main navigation links shown on desktop and mobile. */
const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "How It Works", href: "/about" },
];

export type UserRole = "customer" | "technician" | "admin";

/** Human-readable label for each role badge. */
const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
};

/** Dashboard route for each role. */
const ROLE_DASHBOARD: Record<UserRole, string> = {
  customer: "/dashboard/customer",
  technician: "/dashboard/technician",
  admin: "/dashboard/admin",
};

/**
 * Read the user's role from the session.
 * Better Auth's default user schema has no role field yet, so this safely
 * falls back to "customer" until a real role field is added to the session.
 */
function getUserRole(user: unknown): UserRole {
  const role = (user as { role?: unknown } | null | undefined)?.role;
  const value = typeof role === "string" ? role.toLowerCase() : "";
  return value === "technician" || value === "admin" ? value : "customer";
}

/** Turn a name like "John Smith" into initials like "JS" for the avatar. */
function getInitials(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.trim() || "";
  if (!source) return "?";
  return source
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** "/" is active only on the exact home route; others also match nested routes. */
function isActiveRoute(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  // Live Better Auth session: updates automatically on sign-in / sign-out.
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = getUserRole(user);
  const displayName =
    user?.name?.trim() || user?.email?.split("@")[0] || "User";

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Add a soft shadow once the page is scrolled a little.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Note: the mobile menu closes on every link click (see onClick handlers
  // below), so no route-change effect is needed here.

  async function handleSignOut() {
    const { error } = await authClient.signOut();
    if (error) {
      console.error("Failed to sign out:", error.message);
      return;
    }
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  // Shared styles for the Sign Up call-to-action (desktop + mobile).
  const signUpClassName =
    "inline-flex h-9 items-center justify-center rounded-full bg-[#4F46E5] px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none";

  return (
    <header
      className={`sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur transition-shadow ${
        scrolled ? "shadow-[0_1px_12px_rgba(15,23,42,0.08)]" : ""
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop navigation links */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => {
            const active = isActiveRoute(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-[#4F46E5]"
                    : "text-slate-600 hover:text-slate-950"
                )}
              >
                {link.label}
                {/* Underline bar: full width when active, grows on hover */}
                <span
                  className={cn(
                    "absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-[#4F46E5] transition-transform duration-200",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right side: auth buttons / user menu (desktop) + hamburger (mobile) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isPending ? (
            // Keep the space reserved while the session is loading.
            <div className="hidden items-center gap-2 md:flex" aria-hidden="true">
              <div className="h-9 w-20 animate-pulse rounded-full bg-slate-100" />
              <div className="h-9 w-24 animate-pulse rounded-full bg-slate-100" />
            </div>
          ) : user ? (
            <div className="hidden md:block">
              <DropdownMenu>
                <DropdownMenuTrigger
                  className="flex items-center gap-2 rounded-full py-1 pr-1.5 pl-1 outline-none transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40"
                  aria-label="Open user menu"
                >
                  <Avatar>
                    {user.image ? (
                      <AvatarImage src={user.image} alt={displayName} />
                    ) : null}
                    <AvatarFallback className="bg-indigo-50 font-medium text-[#4F46E5]">
                      {getInitials(user.name, user.email)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-32 truncate text-sm font-medium text-slate-800 lg:block">
                    {displayName}
                  </span>
                  <ChevronDown className="size-4 text-slate-500" />
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" style={{ minWidth: "16rem" }}>
                  {/* Menu header: name, email and role badge */}
                  <div className="px-2.5 py-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {displayName}
                    </p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <span className="mt-1.5 inline-flex rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-[#4F46E5] ring-1 ring-indigo-100">
                      {ROLE_LABELS[role]}
                    </span>
                  </div>
                  <DropdownMenuSeparator />

                  {/* render makes the menu item itself a real link,
                      so mouse and keyboard navigation both work */}
                  <DropdownMenuItem
                    render={<Link href={ROLE_DASHBOARD[role]} />}
                    className="gap-2.5 px-2.5 py-2"
                  >
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={<Link href="/dashboard/profile" />}
                    className="gap-2.5 px-2.5 py-2"
                  >
                    <User className="size-4" />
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
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/sign-in"
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "h-9 rounded-full px-4 text-slate-700 hover:text-slate-950"
                )}
              >
                Sign In
              </Link>
              <Link href="/sign-up" className={signUpClassName}>
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="fixmate-mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex size-10 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none md:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu panel: expands/collapses with a smooth height animation */}
      <div
        id="fixmate-mobile-menu"
        className={cn(
          "grid transition-all duration-300 ease-in-out md:hidden",
          mobileOpen
            ? "visible grid-rows-[1fr] opacity-100"
            : "invisible grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <nav
            aria-label="Mobile"
            className="space-y-1 border-t border-slate-100 px-4 py-4 sm:px-6"
          >
            {isPending ? (
              <div className="space-y-2 py-2" aria-hidden="true">
                <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              </div>
            ) : (
              <>
                {/* Logged-in user summary on mobile */}
                {user && (
                  <>
                    <div className="flex items-center gap-3 px-2 py-2">
                      <Avatar>
                        {user.image ? (
                          <AvatarImage src={user.image} alt={displayName} />
                        ) : null}
                        <AvatarFallback className="bg-indigo-50 font-medium text-[#4F46E5]">
                          {getInitials(user.name, user.email)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {displayName}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {user.email}
                        </p>
                      </div>
                      <span className="ml-auto inline-flex shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-[#4F46E5] ring-1 ring-indigo-100">
                        {ROLE_LABELS[role]}
                      </span>
                    </div>
                    <div className="my-2 border-t border-slate-100" />
                  </>
                )}

                {/* Page links */}
                {NAV_LINKS.map((link) => {
                  const active = isActiveRoute(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-indigo-50 text-[#4F46E5]"
                          : "text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}

                {/* Auth actions / dashboard actions */}
                {user ? (
                  <>
                    <div className="my-2 border-t border-slate-100" />
                    <Link
                      href={ROLE_DASHBOARD[role]}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950"
                    >
                      <LayoutDashboard className="size-4" />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950"
                    >
                      <User className="size-4" />
                      Update Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="size-4" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2 pt-3 sm:flex-row">
                    <Link
                      href="/sign-in"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "h-10 flex-1 rounded-full"
                      )}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={() => setMobileOpen(false)}
                      className={cn(signUpClassName, "flex-1")}
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
