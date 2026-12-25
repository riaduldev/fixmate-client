import { Check, CircleStop } from "lucide-react";

import { cn } from "@/lib/utils";

/** The happy path of a booking, in display order. */
const STEPS = [
  { status: "requested", label: "Requested" },
  { status: "accepted", label: "Accepted" },
  { status: "in-progress", label: "In Progress" },
  { status: "completed", label: "Completed" },
  { status: "paid", label: "Paid" },
] as const;

const STEP_STATUSES: string[] = STEPS.map((step) => step.status);
const STOPPED_STATUSES = new Set(["rejected", "cancelled"]);

interface StatusHistoryEntry {
  status: string;
  changedAt?: string;
}

/**
 * How far the booking got, from 0 (requested) to 4 (paid).
 *
 * Old bookings were saved before statusHistory existed, so when the array is
 * missing we fall back to the booking's current status. A paid booking always
 * counts as reached step 4, even if its history has no "Paid" entry.
 */
function reachedStep(
  status: string,
  statusHistory: StatusHistoryEntry[] | null | undefined,
  paid: boolean
): number {
  if (paid) return STEPS.length - 1;

  const lastKnown = [...(statusHistory ?? [])]
    .reverse()
    // Legacy/partial history entries may lack a status — never throw on them.
    .map((entry) => (entry?.status ?? "").toLowerCase())
    .find((entryStatus) => STEP_STATUSES.includes(entryStatus));

  return STEP_STATUSES.indexOf(lastKnown ?? (status ?? "").toLowerCase());
}

/**
 * Stepper for one booking: Requested -> Accepted -> In Progress -> Completed
 * -> Paid. Rejected and cancelled bookings show a stopped state instead.
 *
 * @example <BookingTimeline status={booking.status} statusHistory={booking.statusHistory} paid={booking.paymentStatus === "paid"} />
 */
export default function BookingTimeline({
  status,
  statusHistory,
  paid = false,
}: {
  status: string;
  statusHistory?: StatusHistoryEntry[] | null;
  paid?: boolean;
}) {
  const stopped = STOPPED_STATUSES.has(status);
  const current = reachedStep(status, statusHistory, paid);

  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card px-3 py-3 sm:px-4">
      <ol className="flex min-w-[320px] items-start" aria-label="Booking progress">
        {STEPS.map((step, index) => {
          const done = index <= current;
          const active = index === current;

          return (
            <li
              key={step.status}
              className="flex flex-1 flex-col items-center gap-1.5 last:flex-none"
              aria-current={active ? "step" : undefined}
            >
              <div className="flex w-full items-center">
                <span
                  className={cn(
                    "h-0.5 flex-1 rounded",
                    index === 0 && "invisible",
                    done ? "bg-primary" : "bg-muted"
                  )}
                />
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-semibold",
                    done
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground/70",
                    active && "ring-4 ring-primary/15",
                    stopped && active && "border-red-400 dark:border-red-500 bg-red-400 dark:bg-red-600 ring-red-100 dark:ring-red-900/50"
                  )}
                >
                  {done && !active ? <Check className="size-3" aria-hidden="true" /> : index + 1}
                </span>
                <span
                  className={cn(
                    "h-0.5 flex-1 rounded",
                    index === STEPS.length - 1 && "invisible",
                    index < current ? "bg-primary" : "bg-muted"
                  )}
                />
              </div>
              <span
                className={cn(
                  "text-center text-[10px] leading-tight sm:text-xs",
                  done ? "font-medium text-foreground" : "text-muted-foreground/70"
                )}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>

      {stopped && (
        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-300">
          <CircleStop className="size-3.5 shrink-0" aria-hidden="true" />
          {status === "rejected" ? "Request rejected" : "Booking cancelled"} - the
          timeline stopped here.
        </p>
      )}
    </div>
  );
}
