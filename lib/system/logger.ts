/**
 * =============================================================================
 * ENVIRONMENT-AWARE LOGGER
 * =============================================================================
 *
 * Lightweight logger that suppresses debug-level output in production.
 * `console.log` is synchronous and blocks the Node.js event loop — in
 * high-frequency code paths (webhooks, background jobs) the cumulative
 * cost adds up. This module provides a drop-in replacement that skips
 * debug writes entirely when `NODE_ENV === 'production'`.
 *
 * USAGE:
 * ```ts
 * import { log } from "@/lib/system/logger";
 *
 * log.debug("[StripeProvider] Skipping duplicate event:", eventId);
 * log.warn("[StripeProvider] No user found for customer:", customerId);
 * log.error("[StripeProvider] handleWebhook error:", error);
 * ```
 *
 * LEVELS:
 * - `debug`  — Suppressed in production. Use for operational confirmations.
 * - `warn`   — Always emitted. Use for actionable, non-fatal issues.
 * - `error`  — Always emitted. Use for failures requiring investigation.
 *
 * @see lib/system/sentry.ts — for structured error capture (Sentry)
 * =============================================================================
 */

// Evaluated once at module load — zero per-call overhead.
const isProduction = process.env.NODE_ENV === "production";

// =============================================================================
// LOGGER
// =============================================================================

/**
 * Environment-aware logger.
 *
 * - `debug` is a no-op in production (avoids synchronous I/O on the hot path).
 * - `warn` and `error` always emit regardless of environment.
 */
export const log = {
  /** Debug-level output. Suppressed when `NODE_ENV === 'production'`. */
  debug: isProduction
    ? (): void => {}
    : (...args: unknown[]): void => {
        console.log(...args);
      },

  /** Warning-level output. Always emitted. */
  warn: (...args: unknown[]): void => {
    console.warn(...args);
  },

  /** Error-level output. Always emitted. */
  error: (...args: unknown[]): void => {
    console.error(...args);
  },
} as const;
