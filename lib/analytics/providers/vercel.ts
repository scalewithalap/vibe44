/**
 * =============================================================================
 * VERCEL ANALYTICS ADAPTER
 * =============================================================================
 *
 * Vercel Web Analytics integration via @vercel/analytics npm package.
 * No CDN script needed — the package injects its own script.
 * Page views are auto-tracked by the <Analytics /> component.
 *
 * Env: none (auto-detected by Vercel platform)
 *
 * @see https://vercel.com/docs/analytics/package
 * @module lib/analytics/providers/vercel
 */

import type {
  AnalyticsAdapter,
  AnalyticsScriptConfig,
  EventParams,
} from "../types";
import { track } from "@vercel/analytics";

/**
 * VercelAnalyticsAdapter class.
 */
export class VercelAnalyticsAdapter implements AnalyticsAdapter {
  readonly name = "vercel" as const;

  getScriptProps(): AnalyticsScriptConfig | null {
    // Vercel Analytics injects its own script via the <Analytics /> React component.
    // No external CDN script tag needed.
    return null;
  }

  trackEvent(name: string, params?: EventParams): void {
    track(name, params);
  }

  trackPageView(): void {
    // Vercel Analytics auto-tracks page views via the <Analytics /> component.
    // Manual tracking is not needed.
  }

  identify(): void {
    // Vercel Analytics is privacy-first — no user identification supported
  }

  reset(): void {
    // Vercel Analytics is privacy-first — no session/identity to reset
  }
}
