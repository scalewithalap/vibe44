/**
 * =============================================================================
 * CHART COLORS
 * =============================================================================
 *
 * Utility module.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import colors from "tailwindcss/colors";

export const CHART_COLORS = {
  primary: colors.violet[500], // #8b5cf6
  success: colors.emerald[500], // #10b981
  info: colors.cyan[500], // #06b6d4
  warning: colors.amber[500], // #f59e0b
  danger: colors.rose[500], // #f43f5e
  sky: colors.sky[500], // #0ea5e9
  indigo: colors.indigo[500], // #6366f1
  emerald: colors.emerald[500], // #10b981
  slate: {
    100: colors.slate[100], // #f1f5f9
    400: colors.slate[400], // #94a3b8
  },
  white: "#ffffff",
  grid: "#ccc",
  transparent: "transparent",
} as const;
