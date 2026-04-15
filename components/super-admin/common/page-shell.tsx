/**
 * =============================================================================
 * PAGE SHELL
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { cn } from "@/lib/utils";
import { m } from "motion/react";

interface AdminPageShellProps {
  title: string;
  description?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Admin Page Shell component.
 */
export function AdminPageShell({
  title,
  description,
  headerAction,
  children,
  className,
}: AdminPageShellProps) {
  return (
    <div className={cn("space-y-4 p-3 md:p-6", className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-heading leading-tighter">
            {title}
          </h1>
          {description && (
            <p className="text-muted-foreground mt-1 text-sm md:text-base">
              {description}
            </p>
          )}
        </div>
        {headerAction && <div>{headerAction}</div>}
      </div>

      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="space-y-4 md:space-y-6"
      >
        {children}
      </m.div>
    </div>
  );
}
