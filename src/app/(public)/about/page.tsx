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
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/80 via-white to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#4F46E5] ring-1 ring-indigo-100">
              <Compass className="size-3.5" aria-hidden="true" />
              About FixMate
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Repairing devices should not be{" "}
              <span className="text-[#4F46E5]">hard work.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              FixMate is a smart device and home appliance repair platform. It
              brings customers, skilled technicians and platform admins
              together in one place, with clear service information and a
              simple request flow.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/services"
                className="inline-flex h-11 items-center rounded-full bg-[#4F46E5] px-6 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#4338CA] focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
              >
                Browse Services
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex h-11 items-center rounded-full border border-slate-200 bg-white px-6 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40 focus-visible:outline-none"
              >
                How It Works
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
            {VALUES.map((value) => (
              <div
                key={value.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
                  <value.icon className="size-5" />
                </span>
                <h2 className="mt-4 font-semibold text-slate-900">{value.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                  {value.description}
                </p>
              </div>
            ))}
            <div className="rounded-2xl bg-gradient-to-br from-[#4F46E5] to-violet-600 p-6 text-white shadow-lg shadow-indigo-600/20">
              <Wrench className="size-10" />
              <p className="mt-4 font-semibold">One platform</p>
              <p className="mt-1 text-sm text-indigo-100">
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
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <span className="flex size-12 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-sm">
              <Target className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-slate-900">Our mission</h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              Make device repair trustworthy and effortless: connect people
              with verified technicians, show honest prices and let payment
              happen after the job is done.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <span className="flex size-12 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-sm">
              <Eye className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-slate-900">Our vision</h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              A repair experience where anyone can find the right expert for
              any device or appliance, with the same clarity they expect from
              the best online services.
            </p>
          </div>
        </div>
      </section>

      {/* How the platform works */}
      <section id="how-it-works" className="scroll-mt-20 bg-slate-50/80 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              How FixMate works
            </h2>
            <p className="mt-3 text-slate-500">
              Four simple steps from a broken device to a working one.
            </p>
          </div>
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
                    <step.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-wide text-slate-400 uppercase">
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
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
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Why customers choose FixMate
            </h2>
            <p className="mt-3 text-slate-500">
              A repair platform built around trust, not guesswork.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {VALUES.map((value) => (
              <div
                key={value.title}
                className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-6"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-white text-[#4F46E5] shadow-sm">
                  <value.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold text-slate-900">{value.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-[#4F46E5] via-indigo-600 to-violet-600 px-6 py-14 text-center shadow-xl shadow-indigo-600/20 sm:px-12">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to fix your device?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-indigo-100">
            Browse approved repair services from verified technicians and send
            your first request today.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/services"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#4F46E5] shadow-sm transition-colors hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
            >
              Explore Services
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex h-11 items-center rounded-full border border-white/40 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
            >
              Create an Account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
