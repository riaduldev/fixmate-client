import { cn } from "@/lib/utils";
import { getStatusStyle } from "@/lib/status-config";

interface StatusBadgeProps {
  status?: string | null;
  className?: string;
}

/**
 * Coloured pill for any status string. Colours come from
 * src/lib/status-config.ts - the single source of truth.
 */
export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const { label, badge } = getStatusStyle(status);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1",
        badge,
        className
      )}
    >
      {label}
    </span>
  );
}
