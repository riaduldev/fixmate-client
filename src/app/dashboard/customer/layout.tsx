import type { ReactNode } from "react";
import { requireRole } from "@/lib/session";

/** Only customers may open /dashboard/customer/** pages. */
export default async function CustomerLayout({ children }: { children: ReactNode }) {
  await requireRole("customer");
  return <>{children}</>;
}
