/**
 * =============================================================================
 * SETTINGS SKELETON
 * =============================================================================
 *
 * UI Placeholder.
 *
 * =============================================================================
 */

"use client";

import { GlowCard } from "@/components/ui/glow-card";
import { Skeleton } from "@/components/ui/skeleton";

interface SettingsSkeletonProps {
  rows?: number;
  hasIcon?: boolean;
}

/**
 * @component SettingsSkeleton
 * @description A premium Glassmorphism 2.0 placeholder for settings panels.
 */
export function SettingsSkeleton({ rows = 3, hasIcon = true }: SettingsSkeletonProps) {
  return (
    <GlowCard className="animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mb-8">
        {hasIcon && (
          <Skeleton className="size-12 rounded-2xl bg-white/10 dark:bg-white/5" />
        )}
        <div className="space-y-2">
          <Skeleton className="h-6 w-32 bg-white/10 dark:bg-white/5" />
          <Skeleton className="h-4 w-48 bg-white/10 dark:bg-white/5" />
        </div>
      </div>

      <div className="space-y-8">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-5 w-40 bg-white/10 dark:bg-white/5" />
                <Skeleton className="h-4 w-64 bg-white/10 dark:bg-white/5" />
              </div>
              <Skeleton className="h-6 w-12 rounded-full bg-white/10 dark:bg-white/5" />
            </div>
            {i < rows - 1 && (
              <Skeleton className="h-px w-full bg-white/5" />
            )}
          </div>
        ))}
        
        <div className="pt-4 flex justify-end gap-3">
          <Skeleton className="h-10 w-24 rounded-xl bg-white/10 dark:bg-white/5" />
          <Skeleton className="h-10 w-32 rounded-xl bg-white/10 dark:bg-white/5" />
        </div>
      </div>
    </GlowCard>
  );
}
