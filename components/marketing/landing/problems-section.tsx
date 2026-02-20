/**
 * =============================================================================
 * PROBLEM
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { m } from "motion/react";
import {
  Blocks,
  Waypoints,
  ShieldAlert,
  PaintbrushIcon,
  Globe,
  Gauge,
} from "lucide-react";

interface PainPoint {
  title: string;
  description: string;
}

/**
 * @component Problem
 * @description Visualizes the key pain points or problems the product solves. Uses a stunning 3x2 grid of glass cards.
 *
 * Features:
 * - **Visual Language**: Uses destructive color accents gently inside a Glass 2.0 shell.
 * - **Interactive**: Cards glow softly in red and lift on hover.
 *
 * @prop {string} title - Section header
 * @prop {string} description - Section subtext
 * @prop {PainPoint[]} problems - Array of exactly 6 pain point objects
 */
interface ProblemProps {
  pill: string;
  title: string;
  description: string;
  problems: PainPoint[];
}

const ICONS = [Blocks, PaintbrushIcon, Waypoints, ShieldAlert, Globe, Gauge];

/**
 * Problem component.
 */
export function Problem({ pill, title, description, problems }: ProblemProps) {
  return (
    <section className="py-24 bg-background relative overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center mb-12 flex flex-col items-center">
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-sm font-medium mb-6 shadow-xl shadow-destructive/5"
          >
            <ShieldAlert className="w-4 h-4 text-destructive" />
            <span className="bg-linear-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {pill}
            </span>
          </m.div>

          <m.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading max-w-3xl text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-3 pb-2 bg-linear-to-br from-foreground to-foreground/70 bg-clip-text text-transparent"
          >
            {title}
          </m.h2>
          <m.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="font-body text-xl text-muted-foreground leading-tight mx-auto"
          >
            {description}
          </m.p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-7xl mx-auto">
          {problems.map((problem, index) => {
            const Icon = ICONS[index % ICONS.length];

            return (
              <m.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.1,
                  ease: [0.21, 0.47, 0.32, 0.98],
                }}
                className="relative group p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border transition-all duration-500 border-border/80 hover:border-border/80 dark:border-white/10 dark:hover:border-white/20 hover:bg-white/10 hover:shadow-2xl hover:-translate-y-1 overflow-hidden"
              >
                {/* Background gradient on hover */}
                <div className="absolute inset-0 bg-linear-to-br from-cyan-500/1 via-cyan-500/5 to-transparent opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-700 z-10" />

                {/* Decorative background ambient light */}
                <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-cyan-500/5 rounded-full blur-[3rem] -z-10 group-hover:bg-cyan-500/10 transition-colors duration-700 group-hover:scale-150" />

                <div className="relative z-20 flex flex-col h-full gap-6">
                  {/* The Icon Container */}
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500 shadow-sm shadow-primary/5">
                    <Icon className="w-7 h-7" />
                  </div>

                  <div className="mt-auto group-hover:translate-x-1 transition-transform duration-500">
                    <h3 className="font-heading font-bold text-foreground text-xl mb-3">
                      {problem.title}
                    </h3>
                    <p className="font-body text-muted-foreground leading-relaxed">
                      {problem.description}
                    </p>
                  </div>
                </div>
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
