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

// Re-export types for convenience
export type { BackgroundJobsProviderType, TaskResult, TaskPayload, TaskType } from "./types";
export { DEFAULT_BACKGROUND_JOBS_PROVIDER } from "./types";
export {
  getBackgroundJobsProviderType,
  isBackgroundJobsEnabled,
  isQStashProvider,
  isTriggerProvider,
} from "./config";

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
