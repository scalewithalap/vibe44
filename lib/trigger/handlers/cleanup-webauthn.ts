/**
 * =============================================================================
 * TRIGGER.DEV WRAPPER — CLEANUP WEBAUTHN CHALLENGES
 * =============================================================================
 *
 * Thin Trigger.dev-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * Schedule: Hourly at minute 0
 * =============================================================================
 */

import { schedules, logger } from "@trigger.dev/sdk";
import { handleCleanupWebauthn } from "@/lib/jobs/handlers/cleanup-webauthn";

/**
 * Cleanup WebAuthn Challenges Task.
 */
export const cleanupWebauthnTask = schedules.task({
  id: "cleanup-webauthn",
  cron: "0 * * * *", // Hourly at minute 0
  maxDuration: 30, // 30 seconds max
  retry: {
    maxAttempts: 2,
  },
  run: async () => {
    const result = await handleCleanupWebauthn();
    logger.info("Expired WebAuthn challenges cleaned up");
    return result;
  },
});
