"use client";

import { m } from "motion/react";
import { Star, MessageSquareQuote } from "lucide-react";
import { cn } from "@/lib/utils";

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
const TESTIMONIAL_GRADIENTS = [
  "bg-gradient-to-br from-violet-500 to-fuchsia-500",
  "bg-gradient-to-br from-cyan-500 to-blue-500",
  "bg-gradient-to-br from-amber-500 to-orange-500",
  "bg-gradient-to-br from-emerald-500 to-teal-500",
  "bg-gradient-to-br from-rose-500 to-pink-500",
  "bg-gradient-to-br from-indigo-500 to-purple-500",
  "bg-gradient-to-br from-lime-500 to-green-500",
  "bg-gradient-to-br from-sky-500 to-cyan-500",
  "bg-gradient-to-br from-red-500 to-rose-500",
];

import { useTranslations } from "next-intl";
import { SectionHeader } from "@/components/marketing/common/section-header";

/**
 * Testimonials Grid component.
 */
export function TestimonialsGrid() {
  const t = useTranslations("LandingPage");

  const testimonials = TESTIMONIAL_GRADIENTS.map((gradient, i) => ({
    name: t(`items.${i}.author`),
    role: t(`items.${i}.role`),
    gradient,
    content: t(`items.${i}.body`),
    rating: 5,
    subject: t(`items.${i}.subject`),
  }));

  return (
    <section
      id="testimonials"
      className="py-24 bg-background max-w-7xl mx-auto"
    >
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <SectionHeader
          icon={MessageSquareQuote}
          pill={t("testimonialsPill")}
          title={t("testimonialsTitle")}
          description={t("testimonialsDescription")}
        />

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {testimonials.map((testimonial, index) => (
            <m.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={cn(
                "break-inside-avoid rounded-3xl border border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-slate-950 p-6 shadow-sm hover:shadow-xl transition-all duration-500 relative overflow-hidden group",
                index % 3 === 0
                  ? "hover:-rotate-2"
                  : index % 3 === 2
                    ? "hover:rotate-2"
                    : "hover:-translate-y-2",
              )}
            >
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div className="font-heading font-black text-xl text-foreground/80 tracking-tight uppercase">
                    {testimonial.subject}
                  </div>
                  <div className="flex items-center gap-1 px-2 py-1 bg-slate-50 dark:bg-slate-900 rounded-full border border-slate-100 dark:border-slate-800">
                    <span className="font-bold text-xs text-foreground">
                      {testimonial.rating}.0
                    </span>
                    <Star className="w-3 h-3 fill-primary text-primary" />
                  </div>
                </div>

                <p className="text-foreground leading-relaxed mb-6 font-body text-sm md:text-base flex-1">
                  "{testimonial.content}"
                </p>

                <div className="flex items-center gap-3 mt-auto pt-4 border-t border-slate-100/60">
                  <div className={`relative h-10 w-10 overflow-hidden rounded-full ${testimonial.gradient} flex items-center justify-center`}>
                    <span className="text-white text-sm font-bold select-none">
                      {testimonial.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="font-bold text-sm text-foreground">
                      {testimonial.name}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">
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
