import Link from "next/link";
import {
  CreditCard,
  Search,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import StatusBadge from "@/components/ui/status-badge";

/**
 * Home page hero: headline, a working search box (submits to /services?q=…),
 * the two main CTAs, and a "repair ticket" visual - FixMate's signature
 * element - built with plain markup so it always loads instantly.
 */
export default function Hero() {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        {/* Left: copy, search and CTAs */}
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground ring-1 ring-primary/15">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Verified repair professionals
          </span>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Broken Device? Get It Fixed by{" "}
            <span className="text-primary">Verified Technicians.</span>
          </h1>

          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            From smartphones to home appliances, find trusted repair
            professionals and get your devices fixed without the hassle.
          </p>

          {/* Search: submits as GET /services?q=… (handled by the services page) */}
          <form
            action="/services"
            method="get"
            role="search"
            className="mt-7 flex max-w-xl items-center gap-1 rounded-full border border-border bg-card p-1.5 shadow-sm focus-within:ring-2 focus-within:ring-ring/40"
          >
            <Search
              className="ml-3 size-5 shrink-0 text-muted-foreground"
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
              className="min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center rounded-full bg-cta px-5 text-sm font-medium text-cta-foreground transition-colors hover:bg-cta/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/services"
              className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Explore Services
            </Link>
            <Link
              href="/about"
              className="inline-flex h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              How It Works
            </Link>
          </div>

          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              Verified technicians
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CreditCard className="size-4 text-primary" aria-hidden="true" />
              Pay after service
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="size-4 text-primary" aria-hidden="true" />
              Transparent pricing
            </span>
          </p>
        </div>

        {/* Right: the signature repair-ticket visual */}
        <div className="relative mx-auto w-full max-w-md">
          <RepairTicket />
        </div>
      </div>
    </section>
  );
}

/** Decorative job ticket that shows how a FixMate repair looks. */
function RepairTicket() {
  return (
    <div className="relative rounded-3xl border border-border bg-card p-6 shadow-xl shadow-primary/5 sm:p-8">
      <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-widest text-cta uppercase">
            Job Ticket
          </p>
          <p className="font-heading text-lg font-bold text-foreground">
            #FM-2041
          </p>
        </div>
        <StatusBadge status="in-progress" />
      </div>

      <dl className="mt-4 space-y-3 text-sm" aria-hidden="true">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Device</dt>
          <dd className="font-medium text-foreground">Smartphone screen</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Technician</dt>
          <dd className="font-medium text-foreground">Rakib Hasan</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Area</dt>
          <dd className="font-medium text-foreground">Mirpur, Dhaka</dd>
        </div>
      </dl>

      {/* Tear line with cut-out notches */}
      <div className="relative my-5 border-t border-dashed border-border">
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -left-8 size-5 rounded-full border border-border bg-background"
        />
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -right-8 size-5 rounded-full border border-border bg-background"
        />
      </div>

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">Service total</p>
          <p className="font-heading text-2xl font-bold text-foreground">
            $89.00
          </p>
        </div>
        <span className="rounded-full bg-cta px-3 py-1 text-xs font-semibold text-cta-foreground">
          Pay after service
        </span>
      </div>

      {/* Decorative barcode */}
      <div className="mt-5 flex h-9 items-stretch gap-1" aria-hidden="true">
        {[3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1].map(
          (width, index) => (
            <span
              key={index}
              className="rounded-[1px] bg-foreground/70"
              style={{ width: `${width}px` }}
            />
          )
        )}
      </div>
    </div>
  );
}
