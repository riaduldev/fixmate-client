"use client";

import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { ApiError, authFetchResponse } from "@/lib/auth-fetch";
import { Button } from "@/components/ui/button";

interface DownloadInvoiceButtonProps {
  /** Booking id; the button is hidden when missing. */
  bookingId?: string | null;
}

/**
 * Download button for the PDF invoice of a paid booking.
 *
 * The request goes to GET /api/payments/:bookingId/invoice, which
 * verifies the JWT, the caller's ownership and that the payment is paid
 * before generating the PDF. The filename is derived from the booking id.
 */
export function DownloadInvoiceButton({ bookingId }: DownloadInvoiceButtonProps) {
  const [downloading, setDownloading] = useState(false);

  // The booking id is required for the endpoint; without it there is
  // nothing to download.
  if (!bookingId) return null;
  const invoiceBookingId = bookingId;

  async function handleDownload() {
    setDownloading(true);
    try {
      const response = await authFetchResponse(
        `/api/payments/${encodeURIComponent(invoiceBookingId)}/invoice`
      );
      if (!response.headers.get("content-type")?.includes("application/pdf")) {
        throw new ApiError(500, "The server did not return a PDF");
      }
      const blob = await response.blob();
      if (blob.type && !blob.type.includes("application/pdf")) {
        throw new ApiError(500, "The server did not return a PDF");
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `FixMate-Invoice-${invoiceBookingId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      toast.error(
        requestError instanceof ApiError
          ? requestError.message
          : "Could not download the invoice. Please try again."
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => void handleDownload()}
      disabled={downloading}
      className="h-9 rounded-full"
    >
      {downloading ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Generating…
        </>
      ) : (
        <>
          <FileDown className="size-4" aria-hidden="true" />
          Download Invoice
        </>
      )}
    </Button>
  );
}
