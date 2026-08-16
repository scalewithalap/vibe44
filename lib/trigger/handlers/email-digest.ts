/**
 * =============================================================================
 * TRIGGER.DEV WRAPPER — WEEKLY EMAIL DIGEST
 * =============================================================================
 *
 * Thin Trigger.dev-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * Schedule: Every Sunday at 9:00 AM UTC
 * =============================================================================
 */

import { schedules, logger } from "@trigger.dev/sdk";
import { handleEmailDigest } from "@/lib/jobs/handlers/email-digest";

/**
 * Email Digest Task.
 */
export const emailDigestTask = schedules.task({
  id: "email-digest",
  cron: "0 9 * * 0", // Every Sunday at 9:00 AM UTC
  maxDuration: 600, // 10 minutes max (batch email sending)
  retry: {
    maxAttempts: 2,
  },
  run: async () => {
    const result = await handleEmailDigest();
    logger.info("Email digest complete", {
      checked: result.checked,
      sent: result.sent,
      skipped: result.skipped,
      errors: result.errors,
    });
    return result;
  },
});
