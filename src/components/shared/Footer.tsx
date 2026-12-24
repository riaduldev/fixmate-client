import Link from "next/link";
import { Mail, MapPin } from "lucide-react";

import Logo from "@/components/shared/Logo";

/** Quick links shown in the footer's "Explore" column. */
const EXPLORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "How It Works", href: "/about" },
];

/** Account links shown in the footer's "Account" column. */
const ACCOUNT_LINKS = [
  { label: "Sign In", href: "/sign-in" },
  { label: "Sign Up", href: "/sign-up" },
];

/**
 * Public site footer (never rendered inside the dashboard).
 * Static Server Component: links only, no invented contact details.
 */

// Read once when the module loads instead of during render: with Cache
// Components enabled, reading the current time while prerendering is not
// allowed (it would make the static page unstable).
const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Smart device and home appliance repair, made simple. Find verified
              technicians, book a repair, and pay only after the job is done.
            </p>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              Serving repair requests across Bangladesh
            </p>
          </div>

          {/* Explore */}
          <nav aria-label="Footer: explore">
            <h2 className="text-sm font-semibold text-foreground">Explore</h2>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account */}
          <nav aria-label="Footer: account">
            <h2 className="text-sm font-semibold text-foreground">Account</h2>
            <ul className="mt-4 space-y-2.5">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <Mail
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <a
                href="mailto:support@fixmate.com"
                className="transition-colors hover:text-primary"
              >
                support@fixmate.com
              </a>
            </p>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground/70 sm:flex-row">
          <p>© {CURRENT_YEAR} FixMate. All rights reserved.</p>
          <p>Built for customers, technicians and admins.</p>
        </div>
      </div>
    </footer>
  );
}
