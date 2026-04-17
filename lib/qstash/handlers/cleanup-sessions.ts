/**
 * =============================================================================
 * CLEANUP SESSIONS HANDLER
 * =============================================================================
 *
 * Cleans up expired sessions and stale data.
 * Should be scheduled to run periodically (e.g., daily at midnight).
 *
 * USAGE:
 * ```ts
 * // One-time cleanup
 * await publishMessage('/api/qstash', { type: 'cleanup-sessions' });
 *
 * // Daily schedule
 * await createSchedule('/api/qstash', '0 0 * * *', { type: 'cleanup-sessions' });
 * ```
 * =============================================================================
 */

import { db } from "@/lib/db";
import { activityLogs, apiKeys } from "@/lib/db/schema";
import { lt, and, eq } from "drizzle-orm";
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
 * Handle session cleanup task.
 * - Removes old activity logs
 * - Revokes expired API keys
 */
export async function handleCleanupSessions(
  payload: TaskPayload,
): Promise<{ success: boolean; message?: string }> {
  const logRetentionDays = (payload.logRetentionDays as number) ?? 90;

  try {
    const stats = {
      logsDeleted: 0,
      keysRevoked: 0,
    };

    // Calculate cutoff dates
    const logCutoff = new Date();
    logCutoff.setDate(logCutoff.getDate() - logRetentionDays);

    const now = new Date();

    // Delete old activity logs
    const deletedLogs = await db
      .delete(activityLogs)
      .where(lt(activityLogs.createdAt, logCutoff))
      .returning({ id: activityLogs.id });

    stats.logsDeleted = deletedLogs.length;

    // Revoke expired API keys
    const revokedKeys = await db
      .update(apiKeys)
      .set({ isActive: false })
      .where(and(eq(apiKeys.isActive, true), lt(apiKeys.expiresAt, now)))
      .returning({ id: apiKeys.id });

    stats.keysRevoked = revokedKeys.length;

    log.debug("[CleanupSessions] Cleanup complete:", stats);

    return {
      success: true,
      message: `Deleted ${stats.logsDeleted} logs, revoked ${stats.keysRevoked} expired keys`,
    };
  } catch (error) {
    log.error("[CleanupSessions] Cleanup failed:", error);
    captureError(error, "qstash_cleanup_sessions_failed");
    throw error;
  }
}
