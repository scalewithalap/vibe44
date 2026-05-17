/**
 * =============================================================================
 * SHARED HANDLER — CLEANUP SESSIONS
 * =============================================================================
 *
 * Provider-agnostic business logic for cleaning up stale data:
 * - Deletes activity logs older than 90 days
 * - Revokes expired API keys
 *
 * Used by both QStash and Trigger.dev wrappers.
 * =============================================================================
 */

import { db } from "@/lib/db";
import { activityLogs, apiKeys } from "@/lib/db/schema";
import { lt, and, eq } from "drizzle-orm";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import type { TaskPayload, TaskResult } from "@/lib/jobs/types";

/**
 * Handle session cleanup task.
 * - Removes old activity logs
 * - Revokes expired API keys
 */
export async function handleCleanupSessions(
  payload: TaskPayload,
): Promise<TaskResult> {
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
    captureError(error, "background_jobs_cleanup_sessions_failed");
    throw error;
  }
}
