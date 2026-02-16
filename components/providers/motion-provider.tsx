/**
 * =============================================================================
 * MOTION PROVIDER
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

/**
 * Motion Provider
 *
 * Uses LazyMotion with domAnimation for reduced bundle size.
 * Import `m` instead of `motion` across the app for optimized animations.
 *
 * @see https://motion.dev/docs/react-lazy-motion
 */

import { LazyMotion, domAnimation } from "motion/react";
import type { ReactNode } from "react";

interface MotionProviderProps {
  children: ReactNode;
}

/**
 * Wraps the app with LazyMotion for tree-shakeable animations.
 * Reduces motion bundle by ~60-80KB compared to full motion import.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}
