"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { m } from "motion/react";
import { ArrowRight, ChevronRight, Star } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * @component Hero
 * @description The main entry point of the landing page. Redesigned to match a specific "Stratos" style layout with split typography and social proof.
 *
 * Features:
 * - **Split Typography**: Accepts a ReactNode for the title to allow bold/italic mixing.
 * - **Social Proof**: Displays avatar group and star rating.
 * - **Gradients**: Specific "Soft Blob" gradients (Purple/Teal).
 *
 * @prop {string} pill - Optional text for the "new feature" pill.
 * @prop {React.ReactNode} title - The main H1 headline.
 * @prop {string} description - The subtext displayed below the headline.
 * @prop {object} primaryCta - Configuration for the main call-to-action button.
 * @prop {boolean} showMockup - Whether to show the 3D mockup (default: false).
 */
interface HeroProps {
  pill?: string;
  title: React.ReactNode;
  description: string;
  primaryCta: {
    text: string;
    href: string;
  };
  showMockup?: boolean;
  mockupImage?: string;
  trustedBy?: string;
  children?: React.ReactNode;
}

export function Hero({
  pill,
  title,
  description,
  primaryCta,
  showMockup = false,
  mockupImage = "/dashboard-preview.png",
  trustedBy,
  children,
}: HeroProps) {
  const t = useTranslations("Hero"); // Assuming we reuse Hero namespace or new keys if needed. But wait, this component is used in page.tsx which passes props.
  // Actually, I should use t for internal strings like alt texts
  // But wait, page.tsx passes EVERYTHING except alt texts.
  // So I can use t("altUser") etc. if I import useTranslations.

  return (
    <div className="relative min-h-[90vh] flex flex-col items-center justify-center overflow-hidden pt-24 md:pt-32 pb-12">
      {/* Background Ambience - Reference Match */}
      {/* Left Purple Blob */}
      <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-purple-500/30 blur-[120px] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 dark:bg-purple-900/20" />
      {/* Right Teal Blob */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-teal-500/30 blur-[100px] rounded-full pointer-events-none translate-x-1/3 -translate-y-1/3 dark:bg-teal-900/20" />

      {/* Content */}
      <div className="container relative z-10 flex flex-col items-center text-center px-4 max-w-7xl mb-12">
        {/* Pill */}
        {pill && (
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-muted/50 border border-border backdrop-blur-md text-sm font-medium text-muted-foreground hover:bg-muted transition-colors cursor-default">
              <span>{pill}</span>
              <ChevronRight className="w-3 h-3 text-primary" />
            </div>
          </m.div>
        )}

        {/* Headline */}
        <m.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl font-heading font-bold tracking-tight leading-[1.1] mb-8"
        >
          {title}
        </m.h1>

        {/* Description */}
        <m.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-2xl text-lg md:text-xl text-muted-foreground mb-12 leading-relaxed font-body"
        >
          {description}
        </m.p>

        {/* CTAs & Social Proof */}
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-8 md:gap-12"
        >
          {/* Primary CTA */}
          <Link
            href={primaryCta.href}
            className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full bg-primary px-8 font-medium text-primary-foreground transition-all duration-300 hover:bg-primary/90 hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(var(--primary),0.5)]"
          >
            <span className="mr-2">{primaryCta.text}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>

          {/* Social Proof */}
          <div className="flex items-center gap-4">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-10 h-10 rounded-full border-2 border-background bg-muted overflow-hidden relative"
                >
                  <Image
                    src={`https://i.pravatar.cc/100?img=${i + 10}`}
                    alt={t("altUser")}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-col items-start">
              <div className="flex gap-0.5 mb-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                {trustedBy}
              </span>
            </div>
          </div>
        </m.div>

        {/* Optional 3D Mockup (Hidden by default to match reference) */}
        {showMockup && (
          <m.div
            initial={{ opacity: 0, scale: 0.95, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, type: "spring" }}
            className="perspective-1000 w-full max-w-5xl mt-20"
          >
            <div className="relative rounded-xl md:rounded-2xl border border-white/10 bg-white/5 p-2 backdrop-blur-sm shadow-2xl ring-1 ring-white/10 lg:rounded-3xl">
              <div className="relative aspect-video overflow-hidden rounded-lg md:rounded-xl border border-white/10 bg-background/50">
                <Image
                  src={mockupImage}
                  alt={t("altMockup")}
                  fill
                  className="object-cover object-top"
                  priority
                />
              </div>
            </div>
          </m.div>
        )}
      </div>

      {/* Children (e.g. Logos) */}
      <div className="w-full z-10">{children}</div>
    </div>
  );
}
