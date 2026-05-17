/**
 * =============================================================================
 * BACKGROUND JOBS PROVIDER FACTORY
 * =============================================================================
 *
 * This is the SINGLE entry point for background job configuration.
 * The entire app imports from here, NEVER from lib/qstash or lib/trigger
 * directly (except for their own internal wrappers).
 *
 * CONFIGURATION:
 * Set BACKGROUND_JOBS_PROVIDER environment variable to switch providers:
 * - 'qstash' (default) — Upstash QStash, HTTP webhook-based scheduler
 * - 'trigger' — Trigger.dev, dedicated background jobs platform
 *
 * LOOSE COUPLING PRINCIPLE:
 * If you delete any provider directory, just don't set that provider in env.
 * The app will still compile and run with the remaining provider.
 *
 * @example
 * ```ts
 * import { getBackgroundJobsProviderType, isBackgroundJobsEnabled } from '@/lib/jobs';
 *
 * if (isBackgroundJobsEnabled()) {
 *   const provider = getBackgroundJobsProviderType();
 *   // route to appropriate handler
 * }
 * ```
 * =============================================================================
 */

import type { BackgroundJobsProviderType } from "./types";
import { DEFAULT_BACKGROUND_JOBS_PROVIDER } from "./types";

// Re-export types for convenience
export type { BackgroundJobsProviderType, TaskResult, TaskPayload, TaskType } from "./types";
export { DEFAULT_BACKGROUND_JOBS_PROVIDER } from "./types";

// Re-export shared handlers for use by provider wrappers and API routes
export { handleCleanupSessions } from "./handlers/cleanup-sessions";
export { handleCleanupWebauthn } from "./handlers/cleanup-webauthn";
export { handleEmailDigest } from "./handlers/email-digest";
export { handleResetUsage } from "./handlers/reset-usage";
export {
  handleSubscriptionReminder,
  SubscriptionReminderPayload,
} from "./handlers/subscription-reminder";
export {
  handleTrialExpiring,
  TrialExpiringPayload,
} from "./handlers/trial-expiring";

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Gets the currently configured background jobs provider type.
 *
 * @returns The provider type string
 */
export function getBackgroundJobsProviderType(): BackgroundJobsProviderType {
  return (
    (process.env.BACKGROUND_JOBS_PROVIDER as BackgroundJobsProviderType) ||
    DEFAULT_BACKGROUND_JOBS_PROVIDER
  );
}

/**
 * Checks if the QStash provider is the active background jobs provider.
 */
export function isQStashProvider(): boolean {
  return getBackgroundJobsProviderType() === "qstash";
}

/**
 * Checks if the Trigger.dev provider is the active background jobs provider.
 */
export function isTriggerProvider(): boolean {
  return getBackgroundJobsProviderType() === "trigger";
}

/**
 * Checks whether background jobs are enabled (provider credentials configured).
 *
 * For QStash: requires QSTASH_TOKEN
 * For Trigger.dev: requires TRIGGER_SECRET_KEY
 */
export function isBackgroundJobsEnabled(): boolean {
  const provider = getBackgroundJobsProviderType();

  switch (provider) {
    case "qstash":
      return !!process.env.QSTASH_TOKEN;
    case "trigger":
      return !!process.env.TRIGGER_SECRET_KEY;
    default:
      return false;
  }
}
