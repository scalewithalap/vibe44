/**
 * =============================================================================
 * TRIGGER.DEV WRAPPER — TRIAL EXPIRING
 * =============================================================================
 *
 * Thin Trigger.dev-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * =============================================================================
 */

import { task, logger } from "@trigger.dev/sdk";
import {
  handleTrialExpiring,
  TrialExpiringPayload,
} from "@/lib/jobs/handlers/trial-expiring";
import type { z } from "zod";

/**
 * Trial Expiring Task.
 */
export const trialExpiringTask = task({
  id: "trial-expiring",
  maxDuration: 30,
  retry: {
    maxAttempts: 3,
  },
  run: async (payload: z.infer<typeof TrialExpiringPayload>) => {
    const result = await handleTrialExpiring(payload);

    if (result.success) {
      logger.info("Trial expiring email sent", {
        email: result.email,
      });
    } else {
      logger.warn("Trial expiring email failed", {
        message: result.message,
      });
    }

    return result;
  },
});
