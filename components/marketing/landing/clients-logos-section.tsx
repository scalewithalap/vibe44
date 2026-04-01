/**
 * =============================================================================
 * CLIENTLOGOS
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";

interface Logo {
  src: string;
  alt: string;
}

/**
 * @component LogoTicker
 * @description Displays an infinite horizontal scrolling marquee of logos. Uses CSS animations for the infinite loop effect.
 *
 * Features:
 * - **Infinite Scroll**: Seamless CSS-based animation.
 * - **Responsive**: Adapts to screen width.
 * - **Fade Effect**: Left/Right gradient masks for smooth edges.
 *
 * @prop {Logo[]} logos - Array of logo objects (src, alt)
 * @prop {string} title - Optional title above the logos
 */
interface LogoTickerProps {
  logos: Logo[];
  title?: string;
  className?: string;
}

/**
 * Logo Ticker component.
 */
export function LogoTicker({ logos, title, className }: LogoTickerProps) {
  return (
    <section
      className={cn("py-12 md:py-16 bg-background overflow-hidden", className)}
    >
      <div className="container mx-auto px-4 md:px-8 max-w-7xl mb-8">
        <p className="text-center text-sm font-medium text-muted-foreground">
          {title}
        </p>
      </div>

      <div className="relative w-full max-w-full">
        {/* Gradients for fade effect */}
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-linear-to-r from-background to-transparent z-10" />
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-linear-to-l from-background to-transparent z-10" />

        <div className="flex gap-16 animate-infinite-scroll w-max hover:paused pl-4">
          {[...logos, ...logos, ...logos].map((logo, index) => (
            <div
              key={index}
              className="group flex items-center justify-center grayscale opacity-50 transition-all duration-300 hover:grayscale-0 hover:opacity-100 dark:brightness-0 dark:invert dark:opacity-60 dark:hover:opacity-100 cursor-pointer"
            >
              <div className="relative h-8 w-32">
                {/* Placeholder Logic: In production, these should be real SVGs. 
                      For now, we use a text fallback if image fails or just styled divs if we want purely CSS.
                      But assuming src is passed. */}
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 128px"
                  className="object-contain"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
