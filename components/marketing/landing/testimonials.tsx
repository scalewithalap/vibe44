/**
 * =============================================================================
 * TESTIMONIALS
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import Image from "next/image";
import { m } from "motion/react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Testimonial {
  name: string;
  role: string;
  avatar: string;
  content: string;
  rating: number;
}

/**
 * @component TestimonialsGrid
 * @description Displays customer testimonials in a masonry-style grid layout. Supports different column counts based on viewport size.
 *
 * Features:
 * - **Masonry Layout**: Responsive column count (1/2/3).
 * - **Animation**: Staggered fade-in on scroll.
 *
 * @prop {string} title - Section header
 * @prop {string} description - Section subtext
 * @prop {Testimonial[]} testimonials - Array of testimonial objects
 */
interface TestimonialsGridProps {
  title: string;
  description: string;
  testimonials: Testimonial[];
}

/**
 * Testimonials Grid component.
 */
export function TestimonialsGrid({
  title,
  description,
  testimonials,
}: TestimonialsGridProps) {
  return (
    <section className="py-24 bg-background">
      <div className="container px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            {title}
          </h2>
          <p className="text-lg text-muted-foreground">{description}</p>
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {testimonials.map((testimonial, index) => (
            <m.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="break-inside-avoid rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6 shadow-xl hover:bg-white/10 transition-all duration-500 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-transparent opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "w-4 h-4 fill-primary text-primary",
                        i >= testimonial.rating &&
                          "fill-muted text-muted-foreground/20",
                      )}
                    />
                  ))}
                </div>
                <p className="text-foreground leading-relaxed mb-6 font-body">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-10 overflow-hidden rounded-full bg-muted">
                    {/* Placeholder Logic */}
                    <Image
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="font-bold text-sm">{testimonial.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </div>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
}
