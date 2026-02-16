/**
 * =============================================================================
 * CTA
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import Link from "next/link";
import { m } from "motion/react";
import { ArrowRight } from "lucide-react";

/**
 * @component CTA
 * @description A high-impact section designed to drive final conversions at the bottom of pages. Features background glow effects and primary/secondary action buttons.
 *
 * Features:
 * - **Background**: Animated gradient blur for visual impact.
 * - **Motion**: Staggered text reveal on scroll.
 */

/**
 * Call to Action (CTA) Component
 *
 * A high-impact section designed to drive final conversions at the bottom of pages.
 * Features background glow effects and primary/secondary action buttons.
 *
 * Features:
 * - **Background**: Animated gradient blur for visual impact.
 * - **Motion**: Staggered text reveal on scroll.
 */
interface CTAProps {
  title: string;
  description: string;
  ctaText: string;
  ctaHref: string;
  secondaryCta?: {
    text: string;
    href: string;
  };
}

/**
 * C T A component.
 */
export function CTA({
  title,
  description,
  ctaText,
  ctaHref,
  secondaryCta,
}: CTAProps) {
  return (
    <section className="py-32 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute inset-0 bg-primary/5" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-primary/20 blur-[100px] rounded-full pointer-events-none" />

      <div className="container relative z-10 text-center px-4">
        <m.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-heading text-4xl md:text-6xl font-bold tracking-tight mb-6"
        >
          {title}
        </m.h2>
        <m.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
        >
          {description}
        </m.p>
        <m.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <Link
            href={ctaHref}
            className="inline-flex h-14 items-center justify-center rounded-full bg-primary px-10 text-lg font-medium text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 hover:scale-105 hover:shadow-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            {ctaText}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
          {secondaryCta && (
            <Link
              href={secondaryCta.href}
              className="ml-4 inline-flex h-14 items-center justify-center rounded-full bg-white/5 px-10 text-lg font-medium text-foreground ring-1 ring-white/10 transition-all hover:bg-white/10 hover:ring-white/20"
            >
              {secondaryCta.text}
              <ArrowRight className="ml-2 h-5 w-5 opacity-50" />
            </Link>
          )}
        </m.div>
      </div>
    </section>
  );
}
