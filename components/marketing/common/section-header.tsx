"use client";

import { m } from "motion/react";
import { LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  pill: string | React.ReactNode;
  title: string | React.ReactNode;
  description: string | React.ReactNode;
  icon: LucideIcon;
}

export function SectionHeader({
  pill,
  title,
  description,
  icon: Icon,
}: SectionHeaderProps) {
  return (
    <div className="text-center max-w-4xl mb-12 flex flex-col items-center mx-auto">
      <m.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-sm font-medium mb-6 shadow-xl shadow-destructive/5"
      >
        <Icon className="w-4 h-4 text-primary" />
        <span className="bg-linear-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          {pill}
        </span>
      </m.div>

      <m.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1 }}
        className="font-heading max-w-3xl text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-3 pb-2 bg-linear-to-br from-foreground to-foreground/70 bg-clip-text text-transparent"
      >
        {title}
      </m.h2>

      <m.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 }}
        className="font-body text-xl text-muted-foreground leading-tight"
      >
        {description}
      </m.p>
    </div>
  );
}
