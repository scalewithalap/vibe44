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

// =============================================================================
// TYPES
// =============================================================================

import type { TaskPayload } from "@/app/api/qstash/route";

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

    console.log(`[CleanupWebauthn] Task ${payload.type} completed`);

    return {
      success: true,
      message: "Expired WebAuthn challenges cleaned up",
    };
  } catch (error) {
    console.error("[CleanupWebauthn] Cleanup failed:", error);
    throw error;
  }
}
