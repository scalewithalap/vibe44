/**
 * =============================================================================
 * BACKGROUND JOBS — SHARED TYPES
 * =============================================================================
 *
 * Canonical type definitions for the Universal Background Jobs Adapter.
 * All modules under lib/jobs/, lib/qstash/, and lib/trigger/ import from here.
 *
 * =============================================================================
 */

// =============================================================================
// PROVIDER TYPES
// =============================================================================

export type BackgroundJobsProviderType = "qstash" | "trigger";

export const DEFAULT_BACKGROUND_JOBS_PROVIDER: BackgroundJobsProviderType =
  "qstash";

// =============================================================================
// TASK TYPES
// =============================================================================

/**
 * Common task result returned by all shared handlers.
 */
export interface TaskResult {
  success: boolean;
  message?: string;
}

/**
 * Loose task payload with a required `type` discriminator.
 * Handler-specific fields are carried as additional properties.
 */
export interface TaskPayload {
  type: string;
  [key: string]: unknown;
}

/**
 * All known task type identifiers.
 */
export type TaskType =
  | "cleanup-sessions"
  | "cleanup-webauthn"
  | "email-digest"
  | "reset-usage"
  | "subscription-reminder"
  | "trial-expiring";
