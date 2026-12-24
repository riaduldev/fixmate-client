"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { authFetch } from "@/lib/auth-fetch";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  bookingId?: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationBell() {
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const load = async () => {
    try {
      const data = await authFetch<Notification[]>("/api/notifications");
      setItems(data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const run = () => void load();
    run();
    const t = setInterval(run, 15000);
    return () => clearInterval(t);
  }, []);

  const unread = items.filter((n) => !n.isRead).length;

  const markRead = async (id: string) => {
    await authFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAll = async () => {
    await authFetch("/api/notifications/read-all", { method: "PATCH" });
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative p-2">
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 rounded-full bg-red-600 px-1 text-xs text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded border bg-card shadow-lg">
          <div className="flex items-center justify-between p-2 border-b">
            <span className="font-medium">Notifications</span>
            <button onClick={markAll} className="text-xs text-blue-600 dark:text-blue-300">
              Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-auto">
            {items.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">No notifications</p>
            ) : (
              items.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 border-b cursor-pointer ${n.isRead ? "" : "bg-blue-50 dark:bg-blue-950/40"}`}
                  onClick={() => {
                    markRead(n.id);
                    if (n.bookingId) router.push("/dashboard/customer/bookings");
                  }}
                >
                  <p className="font-medium text-sm">{n.title}</p>
                  <p className="text-xs text-muted-foreground">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
