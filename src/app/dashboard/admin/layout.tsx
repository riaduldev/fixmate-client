import { Suspense, type ReactNode } from "react";
import { requireRole } from "@/lib/session";

async function AdminGuard({ children }: { children: ReactNode }) {
  await requireRole("admin");
  return <>{children}</>;
}

/** Only admins may open /dashboard/admin/** pages. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
