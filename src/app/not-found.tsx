import Link from "next/link";

/** Decorative repair/tools illustration for the 404 page. */
function RepairToolsIllustration() {
  return (
    <svg
      viewBox="0 0 200 160"
      role="img"
      aria-label="Repair tools illustration"
      className="h-40 w-auto"
    >
      {/* soft background rings */}
      <circle cx="100" cy="80" r="58" fill="var(--muted)" />
      <circle cx="100" cy="80" r="44" fill="var(--accent)" />

      {/* gear */}
      <g transform="translate(100 80)" fill="var(--primary)">
        {[0, 45, 90, 135].map((angle) => (
          <rect
            key={angle}
            x="-6"
            y="-40"
            width="12"
            height="80"
            rx="4"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle r="30" />
        <circle r="12" fill="var(--accent)" />
      </g>

      {/* wrench */}
      <g transform="rotate(-35 100 80)">
        <rect x="95" y="32" width="10" height="54" rx="5" fill="var(--primary)" />
        <path d="M90 38a10 10 0 0 1 20 0v6a10 10 0 0 1-20 0z" fill="var(--primary)" />
      </g>

      {/* screwdriver */}
      <g transform="rotate(40 100 80)">
        <rect x="93" y="92" width="14" height="30" rx="6" fill="var(--primary)" />
        <rect x="98" y="58" width="4" height="36" rx="2" fill="var(--cta)" />
        <rect x="96" y="50" width="8" height="10" rx="2" fill="var(--cta)" />
      </g>
    </svg>
  );
}

/** Shown when a visitor opens a page that does not exist. */
export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <RepairToolsIllustration />
      <p className="mt-4 text-sm font-semibold tracking-wide text-primary uppercase">
        404 error
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        Back to Home
      </Link>
    </main>
  );
}
