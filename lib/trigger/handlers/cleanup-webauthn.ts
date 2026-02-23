/**
 * =============================================================================
 * TRIGGER.DEV — CLEANUP WEBAUTHN CHALLENGES
 * =============================================================================
 *
 * Hourly scheduled task that cleans up expired WebAuthn challenges.
 * Challenges have a 5-minute TTL and become inert after expiry.
 *
 * Mirrors: lib/qstash/handlers/cleanup-webauthn.ts
 * Schedule: Hourly at minute 0
 * =============================================================================
 */

import { schedules, logger } from "@trigger.dev/sdk";
import { db } from "@/lib/db";
import { sql } from "drizzle-orm";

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
    await db.execute(sql`SELECT cleanup_expired_webauthn_challenges()`);

    logger.info("Expired WebAuthn challenges cleaned up");

    return { success: true };
  },
});
