import Link from "next/link";

/** Shown when a visitor opens a page that does not exist. */
export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-bold text-[#4F46E5]">404</p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-10 items-center rounded-full bg-[#4F46E5] px-5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#4338CA]"
      >
        Go to Home
      </Link>
    </main>
  );
}
