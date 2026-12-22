import type { ReactNode } from "react";
import Navbar from "@/components/shared/Navbar";

/**
 * Layout for all public pages (Home, Services, About).
 * The root layout (src/app/layout.tsx) still provides <html>, fonts and
 * global styles; this layout only adds the Navbar above the page content.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
