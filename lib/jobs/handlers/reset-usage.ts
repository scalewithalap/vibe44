/**
 * =============================================================================
 * SHARED HANDLER — RESET USAGE
 * =============================================================================
 *
 * Provider-agnostic business logic for resetting billing credits.
 * Resets usage credits for users whose subscription billing period has renewed.
 *
 * Used by both QStash and Trigger.dev wrappers.
 * =============================================================================
 */

import { db } from "@/lib/db";
import { profiles, subscriptions } from "@/lib/db/schema";
import { eq, and, lte, isNull, or, inArray } from "drizzle-orm";
import { isUsageBasedBillingEnabled } from "@/lib/billing/usage";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import type { TaskPayload, TaskResult } from "@/lib/jobs/types";

/**
 * Handle usage reset task.
 * - Finds users whose billing period started (current_period_start <= now)
 * - Resets credits_used to 0
 * - Updates last_credits_reset_at timestamp
 */
export async function handleResetUsage(
  payload: TaskPayload,
): Promise<TaskResult & { checked?: number; reset?: number; hasMore?: boolean }> {
  // Check if usage-based billing is enabled
  if (!isUsageBasedBillingEnabled()) {
    return {
      success: true,
      message: "Usage-based billing disabled - skipped",
    };
  }

  try {
    const now = new Date();
    const stats = {
      checked: 0,
      reset: 0,
    };

    // Get batch size from payload or default
    const batchSize = (payload.batchSize as number) ?? 100;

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

    // Batch reset credits for all eligible users in a single query
    const userIds = usersToReset.map((u) => u.userId);

    if (userIds.length > 0) {
      await db
        .update(profiles)
        .set({
          creditsUsed: 0,
          lastCreditsResetAt: now,
        })
        .where(inArray(profiles.id, userIds));

      stats.reset = userIds.length;

      for (const user of usersToReset) {
        log.debug(
          `[ResetUsage] Reset credits for user ${user.userId} (tier: ${user.subscriptionTier})`,
        );
      }
    }

    // If we hit the batch limit, there may be more users to process
    const hasMore = usersToReset.length === batchSize;

    log.debug("[ResetUsage] Reset complete:", stats);

    return {
      success: true,
      message: `Reset ${stats.reset}/${stats.checked} users${hasMore ? " (more pending)" : ""}`,
      ...stats,
      hasMore,
    };
  } catch (error) {
    log.error("[ResetUsage] Reset failed:", error);
    captureError(error, "background_jobs_reset_usage_failed");
    throw error;
  }
}
