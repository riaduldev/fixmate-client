import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { requireUser } from "@/lib/session";
import BookingMessages from "@/components/bookings/BookingMessages";

/**
 * /dashboard/technician/bookings/[id]/messages
 * Technician side of the conversation for one assigned booking. The API
 * re-checks that the caller really is the booking's assigned technician.
 */
export default async function TechnicianBookingMessagesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  return (
    <div className="w-full space-y-4">
      <Link
        href="/dashboard/technician/requests"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Manage Requests
      </Link>
      <BookingMessages bookingId={id} currentUserId={user.id} />
    </div>
  );
}
