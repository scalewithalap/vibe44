/**
 * =============================================================================
 * TRIGGER.DEV — CLEANUP SESSIONS
 * =============================================================================
 *
 * Daily scheduled task that cleans up stale data:
 * - Deletes activity logs older than 90 days
 * - Revokes expired API keys
 *
 * Mirrors: lib/qstash/handlers/cleanup-sessions.ts
 * Schedule: Daily at midnight UTC
 * =============================================================================
 */

import { schedules, logger } from "@trigger.dev/sdk";
import { db } from "@/lib/db";
import { activityLogs, apiKeys } from "@/lib/db/schema";
import { lt, and, eq } from "drizzle-orm";

/**
 * Cleanup Sessions Task.
 */
export const cleanupSessionsTask = schedules.task({
  id: "cleanup-sessions",
  cron: "0 0 * * *", // Daily at midnight UTC
  maxDuration: 120, // 2 minutes max
  retry: {
    maxAttempts: 2,
  },
  run: async () => {
    const logRetentionDays = 90;
    const stats = { logsDeleted: 0, keysRevoked: 0 };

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

    logger.info("Cleanup complete", stats);

    return stats;
  },
});
