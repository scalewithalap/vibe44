/**
 * =============================================================================
 * TRIGGER.DEV — RESET USAGE
 * =============================================================================
 *
 * Daily scheduled task that resets billing credits for users whose
 * subscription billing period has renewed.
 *
 * Mirrors: lib/qstash/handlers/reset-usage.ts
 * Schedule: Daily at 1:00 AM UTC
 * =============================================================================
 */

import { schedules, logger } from "@trigger.dev/sdk";
import { db } from "@/lib/db";
import { profiles, subscriptions } from "@/lib/db/schema";
import { eq, and, lte, isNull, or } from "drizzle-orm";
import { isUsageBasedBillingEnabled } from "@/lib/billing/usage";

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
    if (!isUsageBasedBillingEnabled()) {
      logger.info("Usage-based billing disabled — skipped");
      return { skipped: true, reason: "billing_disabled" };
    }

    const now = new Date();
    const batchSize = 100;
    const stats = { checked: 0, reset: 0 };

    // Find users with active subscriptions whose period has renewed
    const usersToReset = await db
      .select({
        userId: profiles.id,
        subscriptionTier: profiles.subscriptionTier,
        lastReset: profiles.lastCreditsResetAt,
        periodStart: subscriptions.currentPeriodStart,
      })
      .from(profiles)
      .innerJoin(subscriptions, eq(profiles.id, subscriptions.userId))
      .where(
        and(
          eq(subscriptions.status, "active"),
          lte(subscriptions.currentPeriodStart, now),
          or(
            isNull(profiles.lastCreditsResetAt),
            lte(profiles.lastCreditsResetAt, subscriptions.currentPeriodStart),
          ),
        ),
      )
      .limit(batchSize);

    stats.checked = usersToReset.length;

    // Reset credits for each user
    for (const user of usersToReset) {
      try {
        await db
          .update(profiles)
          .set({
            creditsUsed: 0,
            lastCreditsResetAt: now,
          })
          .where(eq(profiles.id, user.userId));

        stats.reset++;
        logger.info("Reset credits", {
          userId: user.userId,
          tier: user.subscriptionTier,
        });
      } catch (error) {
        logger.error("Failed to reset user", {
          userId: user.userId,
          error: String(error),
        });
      }
    }

    const hasMore = usersToReset.length === batchSize;

    logger.info("Reset complete", { ...stats, hasMore });

    return { ...stats, hasMore };
  },
});
