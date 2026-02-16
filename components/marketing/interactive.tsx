/**
 * =============================================================================
 * INTERACTIVE
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { m } from "motion/react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * @component ButtonLead
 * @description A high-conversion button with hover effects and arrow animation. Used for primary calls-to-action throughout the site.
 *
 * @prop {React.ReactNode} children - Button content
 * @prop {string} className - Optional className
 * @prop {string} href - Link destination
 */
export function ButtonLead({
  children,
  className,
  href = "/signup",
}: {
  children: React.ReactNode;
  className?: string;
  href?: string;
}) {
  return (
    <Link href={href}>
      <m.span
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          "group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full bg-primary px-8 font-medium text-primary-foreground shadow-lg transition-all hover:bg-primary/90 hover:shadow-primary/25",
          className,
        )}
      >
        <span className="mr-2">{children}</span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        <div className="absolute inset-0 bg-white/20 translate-y-full skew-y-12 transition-transform group-hover:translate-y-[-150%]" />
      </m.span>
    </Link>
  );
}
