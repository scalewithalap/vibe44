/**
 * =============================================================================
 * GLOW CARD
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use strict";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

// Map logical names to full hex codes to ensure consistent glass/glow effects
// These match Tailwind's 500 equivalent colors used in the design system
const COLOR_MAP = {
  blue: "#3b82f6", // blue-500
  green: "#22c55e", // green-500
  emerald: "#10b981", // emerald-500
  amber: "#f59e0b", // amber-500
  violet: "#8b5cf6", // violet-500
  cyan: "#06b6d4", // cyan-500
  rose: "#f43f5e", // rose-500
  indigo: "#6366f1", // indigo-500
  sky: "#0ea5e9", // sky-500
} as const;

export type GlowCardColor = keyof typeof COLOR_MAP;

interface GlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /**
   * The primary color for the glow and gradient effects.
   * Maps to standard Tailwind 500 colors.
   * @default "violet"
   */
  color?: GlowCardColor;
  /**
   * Intensity of the transparency/glass effect.
   * @default "medium"
   */
  transparency?: "low" | "medium" | "high";
}

/**
 * @component GlowCard
 * @description A premium "Glassmorphism 2.0" card with iridescent shine,
 * mesh gradient background, and hover primitives.
 *
 * Used for: Stats cards, Settings panels, Feature highlights.
 */
export function GlowCard({
  children,
  color = "violet",
  className,
  style,
  ...props
}: GlowCardProps) {
  const baseColor = COLOR_MAP[color];

  return (
    <Card
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-white/80 p-6 shadow-xl",
        "backdrop-blur-2xl transition-all duration-500",
        "hover:scale-[1.02] hover:bg-white/80",
        className,
      )}
      style={{
        boxShadow: `0 8px 32px -8px ${baseColor}40`, // 25% opacity
        background: `linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.6) 60%, ${baseColor}15 100%)`, // ~10% opacity at end
        ...style,
      }}
      {...props}
    >
      {/* Iridescent Shine Effect (Animated) */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          background: `linear-gradient(105deg, transparent 40%, ${baseColor}20 45%, white 50%, ${baseColor}20 55%, transparent 60%)`,
          backgroundSize: "200% 100%",
          animation: "shimmer 2s infinite linear",
        }}
      />

      {/* Subtle Mesh Gradient Background (Static/Hover-Transform) */}
      <div
        className="absolute -top-20 -right-20 h-64 w-64 rounded-full opacity-20 blur-3xl transition-transform duration-700 group-hover:scale-150"
        style={{ background: baseColor }}
      />

      {/* Content Wrapper to ensure z-index above background elements */}
      <div className="relative z-10 h-full">{children}</div>
    </Card>
  );
}
