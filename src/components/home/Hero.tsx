import Link from "next/link";
import {
  CreditCard,
  Laptop,
  Refrigerator,
  Search,
  ShieldCheck,
  Smartphone,
  Tv,
  WashingMachine,
  Wallet,
  Wrench,
  Zap,
} from "lucide-react";

/**
 * Home page hero: headline, a working search box (submits to /services?q=…),
 * the two main CTAs, and a built-in visual panel made of icons
 * (no external photo, so it always loads instantly).
 */
export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/80 via-white to-white">
      {/* Soft decorative blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-indigo-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 -left-32 size-80 rounded-full bg-violet-200/30 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        {/* Left: copy, search and CTAs */}
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#4F46E5] ring-1 ring-indigo-100">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Verified repair professionals
          </span>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Broken Device? Get It Fixed by{" "}
            <span className="text-[#4F46E5]">Verified Technicians.</span>
          </h1>

          <p className="mt-5 max-w-xl text-lg text-slate-600">
            From smartphones to home appliances, find trusted repair
            professionals and get your devices fixed without the hassle.
          </p>

          {/* Search: submits as GET /services?q=… (handled by the services page) */}
          <form
            action="/services"
            method="get"
            role="search"
            className="mt-7 flex max-w-xl items-center gap-1 rounded-full border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/5 ring-1 ring-slate-900/5 focus-within:ring-2 focus-within:ring-[#4F46E5]/40"
          >
            <Search
              className="ml-3 size-5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="hero-search" className="sr-only">
              Search repair services
            </label>
            <input
              id="hero-search"
              name="q"
              type="search"
              placeholder="Search repairs, e.g. smartphone screen…"
              className="min-w-0 flex-1 bg-transparent px-2 text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center rounded-full bg-[#4F46E5] px-5 text-sm font-medium text-white transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
            >
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/services"
              className="inline-flex h-11 items-center rounded-full bg-[#4F46E5] px-6 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
            >
              Explore Services
            </Link>
            <Link
              href="/about"
              className="inline-flex h-11 items-center rounded-full border border-slate-200 bg-white px-6 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
            >
              How It Works
            </Link>
          </div>

          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-[#4F46E5]" aria-hidden="true" />
              Verified technicians
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CreditCard className="size-4 text-[#4F46E5]" aria-hidden="true" />
              Pay after service
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="size-4 text-[#4F46E5]" aria-hidden="true" />
              Transparent pricing
            </span>
          </p>
        </div>

        {/* Right: built-in visual panel (decorative icons, no external photo) */}
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none" aria-hidden="true">
          <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#4F46E5] via-indigo-600 to-violet-600 shadow-2xl shadow-indigo-600/20">
            <div className="flex size-36 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 sm:size-44">
              <div className="flex size-28 items-center justify-center rounded-full bg-white/15 sm:size-36">
                <Wrench className="size-14 text-white sm:size-16" />
              </div>
            </div>
            {/* Device icons along the bottom of the panel */}
            <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-4 text-white/80 sm:gap-6">
              <Smartphone className="size-6" />
              <Laptop className="size-6" />
              <Refrigerator className="size-6" />
              <Tv className="size-6" />
              <WashingMachine className="size-6" />
              <Zap className="size-6" />
            </div>
          </div>

          {/* Floating trust cards */}
          <div className="absolute -top-4 -right-2 flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-slate-900/5 sm:-right-4">
            <span className="flex size-9 items-center justify-center rounded-full bg-indigo-50 text-[#4F46E5]">
              <ShieldCheck className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-slate-900">
                Verified
              </span>
              <span className="block text-xs text-slate-500">Technicians</span>
            </span>
          </div>
          <div className="absolute -bottom-4 -left-2 flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-slate-900/5 sm:-left-4">
            <span className="flex size-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CreditCard className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-slate-900">
                Pay After Service
              </span>
              <span className="block text-xs text-slate-500">
                Only when the job is done
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
