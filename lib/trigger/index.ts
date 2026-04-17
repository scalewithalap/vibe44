/**
 * =============================================================================
 * TRIGGER.DEV CLIENT
 * =============================================================================
 *
 * Trigger.dev client utilities for scheduling background tasks and
 * delayed messages. Provides type-safe wrappers around the Trigger.dev SDK
 * for common use cases.
 *
 * USAGE:
 * ```ts
 * import { isTriggerEnabled } from '@/lib/trigger';
 *
 * if (isTriggerEnabled()) {
 *   // Trigger tasks via the SDK
 *   await tasks.trigger<typeof emailDigestTask>("email-digest", {});
 * }
 * ```
 * =============================================================================
 */

import { configure } from "@trigger.dev/sdk";
import { log } from "@/lib/system/logger";

// =============================================================================
// CONFIGURATION
// =============================================================================

/**
 * Initialize Trigger.dev SDK configuration.
 * Called once at app startup to set the project ref and API URL.
 */
export function initTrigger(): void {
  const secretKey = process.env.TRIGGER_SECRET_KEY;

  if (!secretKey) {
    log.warn("[Trigger] TRIGGER_SECRET_KEY not set — tasks will not run");
    return;
  }

  configure({
    secretKey,
  });
}

// =============================================================================
// CHECK IF ENABLED
// =============================================================================

/**
 * Check if Trigger.dev is configured and available.
 */
export function isTriggerEnabled(): boolean {
  return !!process.env.TRIGGER_SECRET_KEY;
}
