/**
 * =============================================================================
 * TRIGGER.DEV WRAPPER — RESET USAGE
 * =============================================================================
 *
 * Thin Trigger.dev-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * Schedule: Daily at 1:00 AM UTC
 * =============================================================================
 */

import { schedules, logger } from "@trigger.dev/sdk";
import { handleResetUsage } from "@/lib/jobs/handlers/reset-usage";

/**
 * Reset Usage Task.
 */
export const resetUsageTask = schedules.task({
  id: "reset-usage",
  cron: "0 1 * * *", // Daily at 1:00 AM UTC
  maxDuration: 300, // 5 minutes max (batch processing)
  retry: {
    maxAttempts: 3,
  },
  run: async () => {
    const result = await handleResetUsage({ type: "reset-usage" });
    logger.info("Reset complete", {
      checked: result.checked,
      reset: result.reset,
      hasMore: result.hasMore,
    });
    return result;
  },
});
