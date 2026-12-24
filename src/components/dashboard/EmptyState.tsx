import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  /** Short explanation shown under the title. */
  message: string;
  /** Optional call-to-action (usually a link or button). */
  action?: ReactNode;
}

/**
 * Friendly "nothing here (yet)" block used when a list has no data.
 * Render it only when the request succeeded and the list is really empty -
 * never while loading or after an error.
 */
export default function EmptyState({
  icon: Icon,
  title,
  message,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground/70">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-semibold text-foreground">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
