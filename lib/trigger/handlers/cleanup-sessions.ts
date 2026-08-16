/**
 * =============================================================================
 * TRIGGER.DEV WRAPPER — CLEANUP SESSIONS
 * =============================================================================
 *
 * Thin Trigger.dev-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * Schedule: Daily at midnight UTC
 * =============================================================================
 */

import { schedules, logger } from "@trigger.dev/sdk";
import { handleCleanupSessions } from "@/lib/jobs/handlers/cleanup-sessions";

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
    const result = await handleCleanupSessions({ type: "cleanup-sessions" });
    logger.info("Cleanup complete", { message: result.message });
    return result;
  },
});
