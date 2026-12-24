"use client";

import { useState, type FormEvent } from "react";
import { CircleAlert, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDialogFocus } from "@/hooks/use-dialog-focus";

/**
 * Small dialog used by technicians to finish a job: they confirm the final
 * amount the customer has to pay. The backend validates and stores it.
 * Render it only while it should be visible.
 */
export default function FinalAmountModal({
  serviceTitle,
  initialAmount,
  loading = false,
  onCancel,
  onConfirm,
}: {
  serviceTitle: string;
  initialAmount: number | null;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (amount: number) => void;
}) {
  const dialogRef = useDialogFocus<HTMLFormElement>(
    () => {
      if (!loading) onCancel();
    }
  );
  const [amount, setAmount] = useState(
    initialAmount !== null ? String(initialAmount) : ""
  );
  const [error, setError] = useState<string | undefined>(undefined);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = Number(amount);
    if (!amount.trim() || !Number.isFinite(value) || value <= 0) {
      setError("Enter a final amount greater than 0.");
      return;
    }
    setError(undefined);
    onConfirm(value);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onCancel}
        disabled={loading}
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[1px]"
      />

      <form
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="final-amount-title"
        tabIndex={-1}
        onSubmit={handleSubmit}
        noValidate
        className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
      >
        <h2 id="final-amount-title" className="text-lg font-semibold text-foreground">
          Complete the job
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter the final amount for <span className="font-medium text-muted-foreground">{serviceTitle}</span>.
          The customer will pay this amount.
        </p>

        <div className="mt-5 space-y-1.5">
          <Label htmlFor="final-amount">Final amount</Label>
          <Input
            id="final-amount"
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setError(undefined);
            }}
            disabled={loading}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "final-amount-error" : undefined}
            className="h-10"
            autoFocus
          />
          {error && (
            <p
              id="final-amount-error"
              className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-300"
            >
              <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
            className="h-10 rounded-full px-5 text-muted-foreground"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="h-10 rounded-full bg-emerald-600 px-5 text-white hover:bg-emerald-700"
          >
            {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            Mark Completed
          </Button>
        </div>
      </form>
    </div>
  );
}
