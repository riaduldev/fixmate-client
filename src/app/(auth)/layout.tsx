import type { ReactNode } from "react";
import Logo from "@/components/shared/Logo";
import ThemeToggle from "@/components/ui/theme-toggle";

/**
 * Layout for the auth pages (sign-in / sign-up): a centered narrow column
 * with the FixMate logo on top. Auth pages intentionally have no Navbar —
 * the root layout still provides <html>, fonts and global styles.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="w-full flex-1 bg-muted/40">
      <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
        <div className="mb-8 flex items-center justify-between">
          <span className="size-10" aria-hidden="true" />
          <Logo />
          <ThemeToggle />
        </div>
        {children}
      </div>
    </main>
  );
}
