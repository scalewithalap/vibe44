/**
 * =============================================================================
 * TRIGGER.DEV WRAPPER — SUBSCRIPTION REMINDER
 * =============================================================================
 *
 * Thin Trigger.dev-specific wrapper. Business logic lives in lib/jobs/handlers/.
 * =============================================================================
 */

import { task, logger } from "@trigger.dev/sdk";
import {
  handleSubscriptionReminder,
  SubscriptionReminderPayload,
} from "@/lib/jobs/handlers/subscription-reminder";
import type { z } from "zod";

/**
 * Subscription Reminder Task.
 */
export const subscriptionReminderTask = task({
  id: "subscription-reminder",
  maxDuration: 30,
  retry: {
    maxAttempts: 3,
  },
  run: async (payload: z.infer<typeof SubscriptionReminderPayload>) => {
    const result = await handleSubscriptionReminder(payload);

    if (result.success) {
      logger.info("Subscription reminder sent", {
        email: result.email,
        action: result.action,
      });
    } else {
      logger.warn("Subscription reminder failed", {
        message: result.message,
      });
    }

    return result;
  },
});
