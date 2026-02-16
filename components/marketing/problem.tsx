/**
 * =============================================================================
 * PROBLEM
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { m } from "motion/react";
import { XCircle } from "lucide-react";

interface PainPoint {
  title: string;
  description: string;
}

/**
 * @component Problem
 * @description Visualizes the key pain points or problems the product solves. Uses a grid of cards with "X" icons to signify negatives.
 *
 * Features:
 * - **Visual Language**: Uses destructive colors for negative reinforcement.
 * - **Interactive**: Cards glow on hover.
 *
 * @prop {string} title - Section header
 * @prop {string} description - Section subtext
 * @prop {PainPoint[]} problems - Array of pain point objects
 */
interface ProblemProps {
  title: string;
  description: string;
  problems: PainPoint[];
}

/**
 * Problem component.
 */
export function Problem({ title, description, problems }: ProblemProps) {
  return (
    <section className="py-24 bg-background relative overflow-hidden">
      <div className="container px-4">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-4 text-foreground">
            {title}
          </h2>
          <p className="text-lg text-muted-foreground">{description}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {problems.map((problem, index) => (
            <m.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative group p-8 rounded-2xl bg-muted/20 border border-border/50 hover:bg-destructive/5 hover:border-destructive/20 transition-colors"
            >
              <div className="absolute top-8 right-8 text-muted-foreground/20 group-hover:text-destructive/20 transition-colors">
                <XCircle className="w-12 h-12" />
              </div>
              <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                {problem.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {problem.description}
              </p>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
}
