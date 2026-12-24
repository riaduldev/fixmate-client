import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Compass,
  Eye,
  HandCoins,
  Search,
  ShieldCheck,
  Target,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About FixMate | How It Works",
  description:
    "FixMate connects customers with verified repair technicians for smartphones, laptops and home appliances. Learn how the platform works.",
};

/** The four steps of a repair request, shown on the About page. */
const STEPS = [
  {
    title: "Find a service",
    description:
      "Browse approved repair services by category, or search for the exact repair you need.",
    icon: Search,
  },
  {
    title: "Send a request",
    description:
      "Open a service, check the price, mode and technician, then send a booking request.",
    icon: CalendarCheck,
  },
  {
    title: "Get it repaired",
    description:
      "A technician accepts the request, completes the repair and keeps you informed.",
    icon: Wrench,
  },
  {
    title: "Pay after service",
    description:
      "Only pay once the repair is finished and you are satisfied with the result.",
    icon: HandCoins,
  },
];

/** The values the platform is built around. */
const VALUES: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Verified technicians",
    description:
      "Services come from technicians who go through approval before appearing on the platform.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent pricing",
    description:
      "Every service shows its starting price up front, so there are no surprises later.",
    icon: BadgeCheck,
  },
  {
    title: "Pay after completion",
    description:
      "Your money is settled only after the repair has been completed.",
    icon: HandCoins,
  },
];

export default function AboutPage() {
  return (
    <main>
      {/* Intro */}
      <section className="relative overflow-hidden border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-medium text-primary ring-1 ring-primary/20">
              <Compass className="size-3.5" aria-hidden="true" />
              About FixMate
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Repairing devices should not be{" "}
              <span className="text-primary">hard work.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              FixMate is a smart device and home appliance repair platform. It
              brings customers, skilled technicians and platform admins
              together in one place, with clear service information and a
              simple request flow.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/services"
                className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                Browse Services
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/20 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                How It Works
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
            {VALUES.map((value) => (
              <div
                key={value.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                  <value.icon className="size-5" />
                </span>
                <h2 className="mt-4 font-semibold text-foreground">{value.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {value.description}
                </p>
              </div>
            ))}
            <div className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-lg shadow-primary/10">
              <Wrench className="size-10" />
              <p className="mt-4 font-semibold">One platform</p>
              <p className="mt-1 text-sm text-primary-foreground/80">
                Customers, technicians and admins each get their own
                dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Target className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-foreground">Our mission</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Make device repair trustworthy and effortless: connect people
              with verified technicians, show honest prices and let payment
              happen after the job is done.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Eye className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-foreground">Our vision</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              A repair experience where anyone can find the right expert for
              any device or appliance, with the same clarity they expect from
              the best online services.
            </p>
          </div>
        </div>
      </section>

      {/* How the platform works */}
      <section id="how-it-works" className="scroll-mt-20 bg-muted/80 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              How FixMate works
            </h2>
            <p className="mt-3 text-muted-foreground">
              Four simple steps from a broken device to a working one.
            </p>
          </div>
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
                    <step.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-wide text-muted-foreground/70 uppercase">
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold text-foreground">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why choose FixMate */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Why customers choose FixMate
            </h2>
            <p className="mt-3 text-muted-foreground">
              A repair platform built around trust, not guesswork.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {VALUES.map((value) => (
              <div
                key={value.title}
                className="rounded-2xl border border-primary/20 bg-accent/50 p-6"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
                  <value.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold text-foreground">{value.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center shadow-xl shadow-primary/10 sm:px-12">
          <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
            Ready to fix your device?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/80">
            Browse approved repair services from verified technicians and send
            your first request today.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/services"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-card px-6 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
            >
              Explore Services
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex h-11 items-center rounded-full border border-primary-foreground/40 px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-primary-foreground/60 focus-visible:outline-none"
            >
              Create an Account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
