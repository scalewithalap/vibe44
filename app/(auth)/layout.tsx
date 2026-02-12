// =============================================================================
// IMPORTS
// =============================================================================
import Link from "next/link";
import { Zap } from "lucide-react";

import { config } from "@/lib/config";

// =============================================================================
// LAYOUT COMPONENT
// =============================================================================

/**
 * Auth Layout
 *
 * A shared layout for all authentication pages.
 * Now supports both:
 * - Full-screen layouts (signup split-screen design)
 * - Traditional centered glass card layouts (login, forgot password, etc.)
 *
 * The layout passes children directly, allowing each page to control its own presentation.
 *
 * @param {React.ReactNode} children - The authentication form/content to display.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

/**
 * AuthCardWrapper
 *
 * Reusable wrapper for auth pages that need the traditional glass card design.
 * Used by login, forgot-password, magic-link pages.
 */
export function AuthCardWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-zinc-900">
      {/* Background: Abstract Geometric Pattern */}
      <div className="absolute inset-0 bg-linear-to-br from-[#1E1B4B] to-[#312E81]">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-purple-500/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 mix-blend-screen animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-indigo-500/20 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2 mix-blend-screen animate-pulse" />

        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />

        {/* Floating Shapes */}
        <div className="absolute top-1/4 left-1/4 w-32 h-32 border-4 border-white/5 rounded-xl transform -rotate-12 backdrop-blur-sm" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
      </div>

      {/* Main Container - Glass Card */}
      <div className="relative z-10 w-full max-w-lg px-4">
        <div className="flex flex-col items-center gap-6">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 group transition-transform hover:scale-105 duration-300"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-tr from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30 group-hover:shadow-indigo-500/50 transition-shadow">
              <Zap className="h-7 w-7 fill-current" />
            </div>
            <span className="font-heading text-3xl font-bold tracking-tight text-white drop-shadow-md">
              {config.app.name}
            </span>
          </Link>

          {/* Glass Card */}
          <div className="w-full rounded-2xl border border-white/10 bg-white/10 dark:bg-black/20 backdrop-blur-2xl shadow-2xl p-8 sm:p-10">
            {children}
          </div>

          {/* Footer */}
          <div className="text-center text-sm text-indigo-200/60">
            © {config.app.legal.copyrightYear} {config.app.legal.companyName}.
            All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
}
