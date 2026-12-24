"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Loader2, MessageCircle, RefreshCw, Send } from "lucide-react";
import { toast } from "sonner";

import { ApiError } from "@/lib/auth-fetch";
import {
  fetchBookingMessages,
  sendBookingMessage,
} from "@/lib/booking-messages";
import { formatDateTime } from "@/lib/format";
import { getInitials } from "@/lib/initials";
import { cn } from "@/lib/utils";
import type { Booking, BookingMessage } from "@/types/booking";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** How often the thread refreshes while the page is open. */
const POLL_INTERVAL_MS = 5000;
/** Same limit the server enforces. */
const MAX_MESSAGE_LENGTH = 1000;

/** Name of the person who sent a message, using the booking's stored names. */
function senderName(message: BookingMessage, booking: Booking): string {
  if (message.senderId === booking.customerId) return booking.customerName;
  if (message.senderId === booking.technicianId) {
    return booking.technicianName ?? "Technician";
  }
  return message.senderRole === "customer"
    ? booking.customerName
    : (booking.technicianName ?? "Participant");
}

/** User-facing text for any error thrown by authFetch. */
function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Could not load the conversation. Please try again.";
}

/**
 * Customer <-> technician conversation for ONE booking.
 *
 * The server is the source of truth for who may read/send (only the two
 * participants), who sent what, and when. This component only renders the
 * thread, polls for updates, and posts new messages.
 */
export default function BookingMessages({
  bookingId,
  currentUserId,
}: {
  bookingId: string;
  currentUserId: string;
}) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const lastCountRef = useRef(0);

  /** Reusable refresh used by polling, the refresh button and retry. */
  const refresh = useCallback(
    (silent = false) =>
      fetchBookingMessages(bookingId)
        .then((data) => {
          setBooking(data);
          setError(null);
        })
        .catch((requestError: unknown) => {
          if (!silent) setError(errorMessage(requestError));
        }),
    [bookingId]
  );

  // First load. The state updates happen in the promise callbacks, never
  // synchronously in the effect body.
  useEffect(() => {
    let cancelled = false;
    fetchBookingMessages(bookingId)
      .then((data) => {
        if (cancelled) return;
        setBooking(data);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!cancelled) setError(errorMessage(requestError));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  // Lightweight polling: no real-time infrastructure exists in FixMate.
  useEffect(() => {
    const timer = setInterval(() => {
      void refresh(true);
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  // Oldest first, even if an old document stored them out of order.
  const messages = [...(booking?.messages ?? [])].sort(
    (a, b) =>
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  const messageCount = messages.length;

  // Keep the newest message visible when the list grows.
  useEffect(() => {
    const list = listRef.current;
    if (!list || messageCount === lastCountRef.current) return;
    lastCountRef.current = messageCount;
    list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messageCount]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;

    setSending(true);
    try {
      const updated = await sendBookingMessage(bookingId, text);
      setBooking(updated);
      setDraft("");
      setError(null);
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not send the message. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  if (loading) return <MessagesSkeleton />;

  if (error && !booking) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
        <p className="text-sm text-red-600 dark:text-red-300">{error}</p>
        <Button
          type="button"
          variant="outline"
          className="mt-3 h-9 rounded-full"
          onClick={() => {
            setLoading(true);
            void refresh().finally(() => setLoading(false));
          }}
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  if (!booking) return null;

  const counterpart =
    currentUserId === booking.customerId
      ? (booking.technicianName ?? "the technician")
      : booking.customerName;

  return (
    <section
      aria-labelledby="booking-messages-heading"
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h1
            id="booking-messages-heading"
            className="text-lg font-semibold text-foreground"
          >
            Messages
          </h1>
          <p className="truncate text-sm text-muted-foreground">
            {booking.serviceTitle} · with {counterpart}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground/70">
            {messageCount} message{messageCount === 1 ? "" : "s"}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Refresh messages"
            onClick={() => void refresh(true)}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </header>

      <div
        ref={listRef}
        className="max-h-[55vh] min-h-48 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
      >
        {messageCount === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground/70">
              <MessageCircle className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-medium text-foreground">
              No messages yet
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Start the conversation with {counterpart}.
            </p>
          </div>
        ) : (
          messages.map((message, index) => {
            const mine = message.senderId === currentUserId;
            const name = senderName(message, booking);

            return (
              <div
                key={`${message.senderId}-${message.createdAt}-${index}`}
                className={cn(
                  "flex items-end gap-2",
                  mine && "flex-row-reverse"
                )}
              >
                <Avatar size="sm" aria-hidden="true">
                  <AvatarFallback>{getInitials(name)}</AvatarFallback>
                </Avatar>

                <div
                  className={cn(
                    "flex max-w-[78%] min-w-0 flex-col",
                    mine ? "items-end text-right" : "items-start"
                  )}
                >
                  <div
                    className={cn(
                      "flex flex-wrap items-center gap-2 text-xs",
                      mine ? "justify-end" : "justify-start"
                    )}
                  >
                    <span className="font-medium text-muted-foreground">
                      {mine ? "You" : name}
                    </span>
                    <span className="text-muted-foreground/70">
                      {formatDateTime(message.createdAt)}
                    </span>
                    {!message.read && (
                      <span className="rounded-full bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                        Unread
                      </span>
                    )}
                  </div>

                  <p
                    className={cn(
                      "mt-1 inline-block rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap",
                      mine
                        ? "rounded-br-sm bg-primary text-primary-foreground"
                        : "rounded-bl-sm bg-muted text-foreground"
                    )}
                  >
                    {message.message}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-border bg-muted/70 p-3 sm:p-4"
      >
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder={`Message ${counterpart}...`}
          aria-label="Message"
          disabled={sending}
          className="h-10 flex-1 rounded-full bg-card"
        />
        <Button
          type="submit"
          disabled={!draft.trim() || sending}
          className="h-10 rounded-full px-4"
        >
          {sending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          <span className="sr-only sm:not-sr-only">Send</span>
        </Button>
      </form>
    </section>
  );
}

/** Simple chat-shaped skeleton while the first request runs. */
function MessagesSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      <div className="border-b border-border px-6 py-4">
        <div className="h-5 w-32 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-4 w-56 animate-pulse rounded bg-muted" />
      </div>
      <div className="space-y-4 px-6 py-6">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className={cn(
              "flex items-end gap-2",
              index % 2 === 1 && "flex-row-reverse"
            )}
          >
            <div className="size-6 animate-pulse rounded-full bg-muted" />
            <div className="h-12 w-52 animate-pulse rounded-2xl bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
