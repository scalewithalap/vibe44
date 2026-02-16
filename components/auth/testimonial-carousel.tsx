/**
 * =============================================================================
 * TESTIMONIAL CAROUSEL
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import * as React from "react";
import { m, AnimatePresence } from "motion/react";
import { Star } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

import { QUOTES } from "@/lib/constants/mock-data";

/**
 * Testimonial Carousel component.
 */
export function TestimonialCarousel() {
  const t = useTranslations("Auth");
  const [current, setCurrent] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % QUOTES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Current quote data
  const author = t(`Testimonials.${current}.author`);
  const role = t(`Testimonials.${current}.role`);
  const body = t(`Testimonials.${current}.body`);
  const avatar = QUOTES[current].avatar;

  return (
    <div className="relative w-full max-w-xl">
      <AnimatePresence mode="wait">
        <m.div
          key={current}
          initial={{ opacity: 0, scale: 0.9, x: -100 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.9, x: 100 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10 p-8 rounded-3xl bg-linear-to-br from-white/20 to-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl"
        >
          {/* Stars */}
          <div className="flex gap-1 mb-6">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className="h-5 w-5 fill-amber-400 text-amber-400 drop-shadow-md"
              />
            ))}
          </div>

          {/* Quote */}
          <blockquote className="text-xl font-medium text-white mb-6 font-heading tracking-tight">
            &ldquo;{body}&rdquo;
          </blockquote>

          {/* Author */}
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full ring-2 ring-white/20 overflow-hidden relative shadow-lg">
              <Image src={avatar} alt={author} fill className="object-cover" />
            </div>
            <div>
              <p className="font-bold text-white text-base tracking-wide">
                {author}
              </p>
              <p className="text-sm text-blue-200 font-medium">{role}</p>
            </div>
          </div>
        </m.div>
      </AnimatePresence>

      {/* Indicators */}
      <div className="flex gap-3 mt-8 justify-center">
        {QUOTES.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={cn(
              "h-2 rounded-full transition-all duration-500 ease-out",
              current === index
                ? "w-8 bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                : "w-2 bg-white/20 hover:bg-white/40",
            )}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
