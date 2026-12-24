import { Suspense, type ReactNode } from "react";
import { requireRole } from "@/lib/session";

async function TechnicianGuard({ children }: { children: ReactNode }) {
  await requireRole("technician");
  return <>{children}</>;
}

/** Only technicians may open /dashboard/technician/** pages. */
export default function TechnicianLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <TechnicianGuard>{children}</TechnicianGuard>
    </Suspense>
  );
}
