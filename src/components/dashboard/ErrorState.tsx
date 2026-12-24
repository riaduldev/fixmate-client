"use client";

import { CircleAlert, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Red error block with an optional retry button, used by dashboard pages. */
export default function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-6 py-10 text-center"
    >
      <CircleAlert className="size-10 text-red-500 dark:text-red-400" aria-hidden="true" />
      <h2 className="mt-3 font-semibold text-red-700 dark:text-red-300">Could not load this data</h2>
      <p className="mt-1 max-w-md text-sm text-red-600 dark:text-red-300">{message}</p>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="mt-4 rounded-full border-red-200 dark:border-red-900 bg-card text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      )}
    </div>
  );
}
