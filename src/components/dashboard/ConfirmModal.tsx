"use client";

import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDialogFocus } from "@/hooks/use-dialog-focus";
import { Button } from "@/components/ui/button";

interface ConfirmModalProps {
  title: string;
  /** Short explanation of what will happen. */
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Shows a spinner and disables both buttons while the action runs. */
  loading?: boolean;
  /** Red confirm button for destructive actions (delete, cancel, reject…). */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * One reusable confirmation dialog for destructive actions
 * (delete a service, cancel a booking, reject a request…).
 *
 * Render it only while it should be visible:
 * `{serviceToDelete && <ConfirmModal … />}`.
 * Pass `loading` while the request is in flight so nobody can double-submit.
 */
export default function ConfirmModal({
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Keep it",
  loading = false,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(
    () => {
      if (!loading) onCancel();
    }
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onCancel}
        disabled={loading}
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[1px]"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-message"
        tabIndex={-1}
        className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
      >
        <h2 id="confirm-modal-title" className="text-lg font-semibold text-foreground">
          {title}
        </h2>
        <p id="confirm-modal-message" className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {message}
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
            className="h-10 rounded-full px-5 text-muted-foreground"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              "h-10 rounded-full px-5",
              destructive
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
