import type { ReactNode } from "react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

/**
 * Layout for all public pages (Home, Services, About, Not Found).
 * The root layout (src/app/layout.tsx) still provides <html>, fonts and
 * global styles; this layout adds the Navbar above and the Footer below
 * the page content. The dashboard has its own separate layout.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="flex flex-1 flex-col">{children}</div>
      <Footer />
    </>
  );
}
