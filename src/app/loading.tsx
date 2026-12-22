import { Loader2 } from "lucide-react";

/** Shown automatically while a page is loading. */
export default function Loading() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
      <Loader2 className="size-8 animate-spin text-[#4F46E5]" />
      <p className="text-sm text-slate-500">Loading…</p>
    </main>
  );
}
