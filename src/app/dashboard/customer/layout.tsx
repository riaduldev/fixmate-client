import { Suspense, type ReactNode } from "react";
import { requireRole } from "@/lib/session";

async function CustomerGuard({ children }: { children: ReactNode }) {
  await requireRole("customer");
  return <>{children}</>;
}

/** Only customers may open /dashboard/customer/** pages. */
export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <CustomerGuard>{children}</CustomerGuard>
    </Suspense>
  );
}
