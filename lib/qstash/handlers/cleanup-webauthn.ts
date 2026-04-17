/**
 * =============================================================================
 * CLEANUP WEBAUTHN CHALLENGES HANDLER
 * =============================================================================
 *
 * Cleans up expired WebAuthn challenges (5-minute TTL).
 * Should be scheduled to run periodically (e.g., hourly).
 *
 * USAGE:
 * ```ts
 * // One-time cleanup
 * await publishMessage('/api/qstash', { type: 'cleanup-webauthn' });
 *
 * // Hourly schedule
 * await createSchedule('/api/qstash', '0 * * * *', { type: 'cleanup-webauthn' });
 * ```
 * =============================================================================
 */

import { db } from "@/lib/db";
import { sql } from "drizzle-orm";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// TYPES
// =============================================================================

import type { TaskPayload } from "@/lib/qstash";

// =============================================================================
// HANDLER
// =============================================================================

/**
 * Handle WebAuthn challenge cleanup task.
 * - Calls the cleanup_expired_webauthn_challenges() SQL function
 * - Removes all challenges where expires_at < now()
 */
export async function handleCleanupWebauthn(
  payload: TaskPayload,
): Promise<{ success: boolean; message?: string }> {
  try {
    await db.execute(sql`SELECT cleanup_expired_webauthn_challenges()`);

    log.debug(`[CleanupWebauthn] Task ${payload.type} completed`);

    return {
      success: true,
      message: "Expired WebAuthn challenges cleaned up",
    };
  } catch (error) {
    log.error("[CleanupWebauthn] Cleanup failed:", error);
    captureError(error, "qstash_cleanup_webauthn_failed");
    throw error;
  }
}
