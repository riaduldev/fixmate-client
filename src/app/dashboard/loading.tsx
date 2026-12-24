import StatsSkeleton from "@/components/skeletons/StatsSkeleton";
import TableSkeleton from "@/components/skeletons/TableSkeleton";

/**
 * Loading skeleton for dashboard pages. Renders inside the dashboard shell
 * (sidebar + top bar stay visible) while the page content loads.
 */
export default function DashboardLoading() {
  return (
    <div className="w-full space-y-6">
      <div className="space-y-2" aria-hidden="true">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
      </div>

      <StatsSkeleton />

      <TableSkeleton rows={5} />
    </div>
  );
}
