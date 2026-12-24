import {
  CalendarCheck,
  ClipboardList,
  CreditCard,
  Heart,
  Inbox,
  LayoutDashboard,
  Layers,
  PlusCircle,
  Receipt,
  UserRound,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import type { UserRole } from "@/lib/roles";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/** Sidebar links for each role. The hrefs mirror the app router folders. */
export const DASHBOARD_NAV: Record<UserRole, DashboardNavItem[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "My Bookings", href: "/dashboard/customer/bookings", icon: CalendarCheck },
    { label: "Payment History", href: "/dashboard/customer/payments", icon: CreditCard },
    { label: "Favorites", href: "/dashboard/customer/favorites", icon: Heart },
  ],
  technician: [
    { label: "Overview", href: "/dashboard/technician", icon: LayoutDashboard },
    { label: "Add a Service", href: "/dashboard/technician/add-service", icon: PlusCircle },
    { label: "My Services", href: "/dashboard/technician/my-services", icon: Wrench },
    { label: "Manage Requests", href: "/dashboard/technician/requests", icon: Inbox },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Service Approval", href: "/dashboard/admin/services", icon: Layers },
    { label: "All Bookings", href: "/dashboard/admin/bookings", icon: ClipboardList },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
  ],
};

/** Profile link is available to every signed-in role. */
export const PROFILE_NAV_ITEM: DashboardNavItem = {
  label: "Update Profile",
  href: "/dashboard/profile",
  icon: UserRound,
};
