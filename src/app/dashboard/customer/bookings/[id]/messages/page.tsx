import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { requireUser } from "@/lib/session";
import BookingMessages from "@/components/bookings/BookingMessages";

/**
 * /dashboard/customer/bookings/[id]/messages
 * Customer side of the conversation for one booking. Access to the booking
 * itself is re-checked by the API (only its customer/technician get in).
 */
export default async function CustomerBookingMessagesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  return (
    <div className="w-full space-y-4">
      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to My Bookings
      </Link>
      <BookingMessages bookingId={id} currentUserId={user.id} />
    </div>
  );
}
