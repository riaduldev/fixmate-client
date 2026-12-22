import Link from "next/link";
import { Wrench } from "lucide-react";

/**
 * FixMate logo: Gradient badge with hover animation + modern typography.
 * Clicking it always navigates back to the home page (/).
 */
export default function Logo() {
  return (
    <Link
      href="/"
      className="group flex shrink-0 items-center gap-2.5 focus:outline-none"
      aria-label="FixMate home"
    >
      {/* Icon Box with Gradient & Glow */}
      <span className="relative flex size-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#4F46E5] via-[#6366F1] to-[#7C3AED] text-white shadow-md shadow-indigo-500/25 ring-1 ring-white/20 transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-indigo-500/40">
        {/* Subtle top shine effect */}
        <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent" />
        <Wrench className="relative size-5 transition-transform duration-300 ease-out group-hover:-rotate-12" />
      </span>

      {/* Brand Name */}
      <span className="text-[22px] font-extrabold tracking-tight text-slate-900">
        Fix
        <span className="bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent">
          Mate
        </span>
      </span>
    </Link>
  );
}