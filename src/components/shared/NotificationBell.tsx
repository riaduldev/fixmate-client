"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CircleAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { authFetch } from "@/lib/auth-fetch";
import type { UserRole } from "@/lib/roles";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  bookingId?: string | null;
  isRead: boolean;
  createdAt: string;
}

function formatNotificationTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function NotificationBell({
  role,
  showLabel = false,
}: {
  role: UserRole;
  showLabel?: boolean;
}) {
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [updating, setUpdating] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  const fetchNotifications = useCallback(
    () => authFetch<Notification[]>("/api/users/notifications"),
    []
  );

  useEffect(() => {
    let active = true;
    const refresh = () => {
      void fetchNotifications()
        .then((data) => {
          if (!active) return;
          setItems(data);
          setLoadError(false);
        })
        .catch(() => {
          if (active) setLoadError(true);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    refresh();
    const timer = window.setInterval(refresh, 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [fetchNotifications]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const unread = items.filter((notification) => !notification.isRead).length;
  const bookingHref =
    role === "admin"
      ? "/dashboard/admin/bookings"
      : role === "technician"
        ? "/dashboard/technician/requests"
        : "/dashboard/customer/bookings";

  async function markRead(id: string) {
    try {
      await authFetch(`/api/users/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });
      setItems((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch {
      toast.error("Could not update this notification. Please try again.");
    }
  }

  async function markAll() {
    if (unread === 0 || updating) return;

    setUpdating(true);
    try {
      await authFetch("/api/users/notifications/read-all", { method: "PATCH" });
      setItems((previous) =>
        previous.map((notification) => ({ ...notification, isRead: true }))
      );
    } catch {
      toast.error("Could not update notifications. Please try again.");
    } finally {
      setUpdating(false);
    }
  }

  async function openNotification(notification: Notification) {
    if (!notification.isRead) await markRead(notification.id);
    setOpen(false);
    if (notification.bookingId) router.push(bookingHref);
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        aria-controls="fixmate-notifications-panel"
        className={
          showLabel
            ? "inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            : "relative inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        }
      >
        <Bell className="size-5" aria-hidden="true" />
        {showLabel && <span>Notifications</span>}
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 min-w-5 rounded-full bg-red-600 px-1 text-center text-xs font-semibold leading-5 text-white"
          >
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <section
          id="fixmate-notifications-panel"
          aria-label="Notifications"
          className="absolute right-0 z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl ring-1 ring-foreground/10"
        >
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">Notifications</h2>
            <button
              type="button"
              onClick={() => void markAll()}
              disabled={unread === 0 || updating}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-primary transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {updating && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
              Mark all read
            </button>
          </header>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <p className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Loading notifications…
              </p>
            ) : loadError ? (
              <div className="flex flex-col items-center px-4 py-6 text-center">
                <CircleAlert className="size-5 text-destructive" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium">Notifications unavailable</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Check your connection and try again.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    void fetchNotifications()
                      .then((data) => {
                        setItems(data);
                        setLoadError(false);
                      })
                      .catch(() => setLoadError(true))
                      .finally(() => setLoading(false));
                  }}
                  className="mt-3 rounded-md px-3 py-1.5 text-sm font-medium text-primary hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  Try again
                </button>
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                You&apos;re all caught up.
              </p>
            ) : (
              <ul>
                {items.map((notification) => {
                  const formattedTime = formatNotificationTime(
                    notification.createdAt
                  );

                  return (
                    <li key={notification.id} className="border-b border-border last:border-b-0">
                      <button
                        type="button"
                        onClick={() => void openNotification(notification)}
                        className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none ${
                          notification.isRead ? "" : "bg-accent/50"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-1.5 size-2 shrink-0 rounded-full ${
                            notification.isRead ? "bg-transparent" : "bg-primary"
                          }`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-foreground">
                            {notification.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                            {notification.message}
                          </span>
                          {formattedTime && (
                            <time
                              dateTime={notification.createdAt}
                              className="mt-1.5 block text-[11px] text-muted-foreground/70"
                            >
                              {formattedTime}
                            </time>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
