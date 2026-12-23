import Link from "next/link";

/**
 * FixMate brand: the X mark + wordmark.
 * One component means the logo is exactly the same size in the navbar,
 * the footer and the dashboard.
 */
export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="FixMate home"
      className="group flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 5l14 14M19 5L5 19"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="font-heading text-xl font-bold tracking-tight text-foreground">
          Fix<span className="text-primary">Mate</span>
        </span>
      )}
    </Link>
  );
}
