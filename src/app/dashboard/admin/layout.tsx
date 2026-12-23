import type { ReactNode } from "react";
import { requireRole } from "@/lib/session";

/** Only admins may open /dashboard/admin/** pages. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireRole("admin");
  return <>{children}</>;
}
