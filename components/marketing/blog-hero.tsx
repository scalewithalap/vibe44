/**
 * =============================================================================
 * BLOG HERO
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { m } from "motion/react";
import { useTranslations } from "next-intl";

/**
 * Blog Hero component.
 */
export function BlogHero() {
  const t = useTranslations("Blog");

  return (
    <div className="relative pt-24 pb-12 md:pt-32 md:pb-20 flex flex-col items-center text-center px-4">
      {/* Pill */}
      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-muted/50 border border-border/50 text-xs font-medium text-muted-foreground backdrop-blur-md">
          <span className="opacity-70">📄</span>
          <span>{t("pill")}</span>
        </div>
      </m.div>

      {/* Title */}
      <m.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="text-4xl md:text-6xl font-heading font-bold tracking-tight mb-6"
      >
        {t("heroTitle")}
      </m.h1>

      {/* Description */}
      <m.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="max-w-2xl text-lg text-muted-foreground leading-relaxed"
      >
        {t("heroDescription")}
      </m.p>
    </div>
  );
}
