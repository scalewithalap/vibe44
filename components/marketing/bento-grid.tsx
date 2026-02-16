/**
 * =============================================================================
 * BENTO GRID
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { cn } from "@/lib/utils";
import { m } from "motion/react";
import {
  BarChart3,
  Calendar,
  FileText,
  Globe,
  Layout,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * @component BentoGridItem
 * @description Represents a single cell in the bento grid. Features hover effects and slot-based content organization.
 *
 * @prop {string} title - Cell title
 * @prop {string} description - Small helper text
 * @prop {React.ReactNode} header - Graphic or skeletal content
 * @prop {React.ReactNode} icon - Icon displayed near title
 */

/**
 * Bento Grid Item Component
 *
 * Represents a single cell in the bento grid.
 * Features hover effects and slot-based content organization.
 *
 * @param {string} title - Cell title
 * @param {string} description - Small helper text
 * @param {React.ReactNode} header - Graphic or skeletal content
 * @param {React.ReactNode} icon - Icon displayed near title
 */
interface BentoItemProps {
  title: string;
  description: string;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

function BentoGridItem({
  title,
  description,
  header,
  icon,
  className,
}: BentoItemProps) {
  return (
    <m.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "row-span-1 rounded-xl group/bento hover:shadow-xl transition duration-200 shadow-input dark:shadow-none p-4 dark:bg-black/40 dark:border-white/10 bg-white/60 border border-black/5 justify-between flex flex-col space-y-4 backdrop-blur-md",
        className,
      )}
    >
      {header}
      <div className="group-hover/bento:translate-x-2 transition duration-200">
        <div className="mb-2 text-primary">{icon}</div>
        <div className="font-heading font-bold text-foreground mb-1 mt-2">
          {title}
        </div>
        <div className="font-body text-muted-foreground text-xs dark:text-muted-foreground">
          {description}
        </div>
      </div>
    </m.div>
  );
}

/**
 * @component BentoGrid
 * @description A grid layout for displaying features in a bento box style.
 */

export function BentoGrid() {
  const t = useTranslations("LandingPage");
  const tItems = useTranslations("LandingPage.BentoItems");

  const items = [
    {
      title: tItems("analyticsTitle"),
      description: tItems("analyticsDesc"),
      header: (
        <div className="flex flex-1 w-full h-full min-h-24 rounded-xl bg-linear-to-br from-primary/10 to-primary/5 p-4 items-center justify-center relative overflow-hidden">
          <BarChart3 className="w-16 h-16 text-primary/40 absolute -right-2 -bottom-2" />
          <div className="w-full h-full bg-background/50 rounded-lg border border-border/50 p-2 flex items-end gap-1">
            <div className="w-4 h-1/3 bg-primary/40 rounded-t" />
            <div className="w-4 h-2/3 bg-primary/60 rounded-t" />
            <div className="w-4 h-full bg-primary rounded-t" />
            <div className="w-4 h-1/2 bg-primary/50 rounded-t" />
          </div>
        </div>
      ),
      icon: <BarChart3 className="h-4 w-4" />,
      className: "md:col-span-2",
    },
    {
      title: tItems("edgeTitle"),
      description: tItems("edgeDesc"),
      header: <Skeleton />,
      icon: <Globe className="h-4 w-4" />,
      className: "md:col-span-1",
    },
    {
      title: tItems("authTitle"),
      description: tItems("authDesc"),
      header: <Skeleton />,
      icon: <ShieldCheck className="h-4 w-4" />,
      className: "md:col-span-1",
    },
    {
      title: tItems("dbTitle"),
      description: tItems("dbDesc"),
      header: <Skeleton />,
      icon: <Layout className="h-4 w-4" />,
      className: "md:col-span-2",
    },
    {
      title: tItems("apiTitle"),
      description: tItems("apiDesc"),
      header: <Skeleton />,
      icon: <Zap className="h-4 w-4" />,
      className: "md:col-span-1",
    },
    {
      title: tItems("cmsTitle"),
      description: tItems("cmsDesc"),
      header: <Skeleton />,
      icon: <FileText className="h-4 w-4" />,
      className: "md:col-span-1",
    },
    {
      title: tItems("scheduleTitle"),
      description: tItems("scheduleDesc"),
      header: <Skeleton />,
      icon: <Calendar className="h-4 w-4" />,
      className: "md:col-span-1",
    },
  ];

  return (
    <section className="py-24" id="features">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            {t("bentoTitle")}
          </h2>
          <p className="text-lg text-muted-foreground">
            {t("bentoDescription")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[290px] w-full max-w-7xl mx-auto">
          {items.map((item, i) => (
            <BentoGridItem
              key={i}
              title={item.title}
              description={item.description}
              header={item.header}
              icon={item.icon}
              className={item.className}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// -----------------------------------------------------------------------------
// MOCK DATA ITEMS
// -----------------------------------------------------------------------------

const Skeleton = () => (
  <div className="flex flex-1 w-full h-full min-h-24 rounded-xl bg-linear-to-br from-neutral-200 to-neutral-100 dark:from-neutral-900 dark:to-neutral-800 animate-pulse" />
);
