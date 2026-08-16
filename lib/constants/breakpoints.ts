/**
 * =============================================================================
 * BREAKPOINTS
 * =============================================================================
 *
 * Shared viewport breakpoint constants for responsive design.
 * These values align with the Tailwind CSS default breakpoints.
 *
 * USAGE:
 * ```ts
 * import { BREAKPOINTS } from "@/lib/constants/breakpoints";
 * if (window.innerWidth < BREAKPOINTS.MOBILE) { ... }
 * ```
 *
 * @see hooks/use-mobile.ts — primary consumer
 * =============================================================================
 */

/**
 * Viewport breakpoints in pixels.
 * Values match Tailwind CSS defaults (sm: 640, md: 768, lg: 1024, xl: 1280).
 */
export const BREAKPOINTS = {
  /** Small screens (phones in landscape) */
  SM: 640,
  /** Medium screens — primary mobile/desktop pivot point */
  MOBILE: 768,
  /** Large screens (desktops) */
  LG: 1024,
  /** Extra-large screens */
  XL: 1280,
  /** 2XL screens */
  XXL: 1536,
} as const;
