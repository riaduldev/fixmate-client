import type { ReactNode } from "react";
import { requireRole } from "@/lib/session";

/** Only technicians may open /dashboard/technician/** pages. */
export default async function TechnicianLayout({ children }: { children: ReactNode }) {
  await requireRole("technician");
  return <>{children}</>;
}
