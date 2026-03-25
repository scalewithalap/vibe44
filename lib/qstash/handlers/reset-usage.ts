/**
 * =============================================================================
 * RESET USAGE HANDLER
 * =============================================================================
 *
 * Resets usage credits for all users at their billing period start.
 * Should be scheduled to run daily to check and reset users whose period ended.
 *
 * USAGE:
 * ```ts
 * // One-time reset for all users
 * await publishMessage('/api/qstash', { type: 'reset-usage' });
 *
 * // Daily schedule (checks all users)
 * await createSchedule('/api/qstash', '0 0 * * *', { type: 'reset-usage' });
 * ```
 *
 * FLOW:
 * 1. Query all users with active subscriptions whose period started today
 * 2. Reset their credits_used to 0
 * 3. Update last_credits_reset_at timestamp
 *
 * =============================================================================
 */

import { db } from "@/lib/db";
import { profiles, subscriptions } from "@/lib/db/schema";
import { eq, and, lte, isNull, or, inArray } from "drizzle-orm";
import { isUsageBasedBillingEnabled } from "@/lib/billing/usage";
import { log } from "@/lib/system/logger";

// =============================================================================
// TYPES
// =============================================================================

import type { TaskPayload } from "@/lib/qstash";

// =============================================================================
// HANDLER
// =============================================================================

/**
 * Handle usage reset task.
 * - Finds users whose billing period started (current_period_start <= now)
 * - Resets credits_used to 0
 * - Updates last_credits_reset_at timestamp
 */
export async function handleResetUsage(
  payload: TaskPayload,
): Promise<{ success: boolean; message?: string }> {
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
    // We look for subscriptions where:
    // 1. Status is active
    // 2. current_period_start is before now (period has started)
    // 3. User's last_credits_reset_at is either:
    //    - NULL (never reset)
    //    - OR before current_period_start (needs reset for this period)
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
    };
  } catch (error) {
    log.error("[ResetUsage] Reset failed:", error);
    throw error;
  }
}
