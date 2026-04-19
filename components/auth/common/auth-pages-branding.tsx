/**
 * =============================================================================
 * AUTH BRANDING
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import Image from "next/image";
import { m } from "motion/react";
import { TestimonialCarousel } from "@/components/auth/common/testimonial-carousel";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { config } from "@/lib/config";
import { useTranslations } from "next-intl";

interface AuthBrandingProps {
  /**
   * Main title text.
   */
  title: React.ReactNode;
  /**
   * Highlighted text (gradient).
   */
  highlight: React.ReactNode;
  /**
   * Description text.
   */
  description: string;
  /**
   * Optional custom gradient background class.
   * Default: "bg-linear-to-bl from-indigo-900 via-purple-800 to-violet-900"
   */
  gradientClass?: string;
  /**
   * Optional second mesh gradient step.
   * Default: "bg-linear-to-bl from-indigo-900 via-purple-800 to-violet-900"
   */
  meshGradientClass?: string;
  /**
   * Optional custom className for the parent container.
   */
  className?: string;
}

/**
 * Auth Branding component.
 */
export function AuthBranding({
  title,
  highlight,
  description,
  gradientClass = "bg-linear-to-bl from-indigo-900 from-purple-800 to-violet-900",
  className,
}: AuthBrandingProps) {
  const tCommon = useTranslations("Common");

  return (
    <div
      className={cn(
        "relative hidden w-0 flex-1 lg:block overflow-hidden",
        className,
      )}
    >
      {/* Dynamic Background Container */}
      <div className={cn("absolute inset-0", gradientClass)}>
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />

        {/* Animated Mesh Gradient Overlay */}
        <m.div
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse",
          }}
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 100% 100%, rgba(100,100,255,0.2) 0%, transparent 50%)",
            backgroundSize: "100% 100%",
          }}
        />
      </div>

      {/* Content Container */}
      <div className="relative z-10 flex h-full flex-col justify-center items-center p-12 text-white">
        <div className="flex w-full max-w-2xl flex-col justify-between h-full">
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col items-start text-left"
          >
            <Link href="/" className="mb-2 relative h-15">
              <Image
                src="/logo-light.png"
                alt={tCommon("logoAlt", { app_name: config.app.name })}
                width={150}
                height={50}
                priority
                loading="eager"
                className="h-9 w-auto object-contain"
                style={{ width: "auto", height: "auto" }}
              />
            </Link>
            <h1 className="font-heading text-4xl font-bold sm:text-5xl lg:text-7xl mb-6 leading-18 tracking-tighter">
              {title}
              <br />
              <span className="text-[#00E0FD]">{highlight}</span>
            </h1>
            <p className="max-w-2xl text-xl text-white leading-tight font-body">
              {description}
            </p>
          </m.div>

          {/* Testimonial Carousel */}
          <m.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="w-full"
          >
            <TestimonialCarousel />
          </m.div>
        </div>
      </div>
    </div>
  );
}
