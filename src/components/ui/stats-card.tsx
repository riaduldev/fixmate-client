import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface StatsCardProps {
  label: string;
  /**
   * The number to show. Use "—" when the value cannot be known yet:
   * never invent numbers.
   */
  value: string;
  hint?: string;
  icon?: LucideIcon;
  className?: string;
}

/**
 * One metric card used in every dashboard overview grid.
 * Equal height by default (the grid rows stretch, content is clamped).
 */
export default function StatsCard({
  label,
  value,
  hint,
  icon: Icon,
  className,
}: StatsCardProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <Icon className="size-4.5" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-2 truncate font-heading text-2xl font-bold tracking-tight text-foreground">
        {value}
      </p>
      {hint && <p className="mt-auto pt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
