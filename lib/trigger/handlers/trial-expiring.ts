/**
 * =============================================================================
 * TRIGGER.DEV — TRIAL EXPIRING
 * =============================================================================
 *
 * On-demand task triggered when a user's trial is about to expire.
 * Sends an email notification with upgrade link.
 *
 * Mirrors: lib/qstash/handlers/trial-expiring.ts
 *
 * USAGE (from Server Action or API Route):
 * ```ts
 * import type { trialExpiringTask } from "@/trigger/trial-expiring";
 * import { tasks } from "@trigger.dev/sdk";
 *
 * await tasks.trigger<typeof trialExpiringTask>("trial-expiring", {
 *   userId: "user_123",
 *   daysLeft: 3,
 * });
 * ```
 * =============================================================================
 */

import { task, logger } from "@trigger.dev/sdk";
import { z } from "zod";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sendTrialExpiringEmail } from "@/lib/email";
import { config } from "@/lib/config";
import { getPricingTier, getDefaultTierId } from "@/lib/config/pricing";

const TrialExpiringPayload = z.object({
  userId: z.string().min(1),
  daysLeft: z.number().int().positive().default(3),
});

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
    const parsed = TrialExpiringPayload.parse(payload);

    const [user] = await db
      .select({
        email: profiles.email,
        fullName: profiles.fullName,
        subscriptionTier: profiles.subscriptionTier,
      })
      .from(profiles)
      .where(eq(profiles.id, parsed.userId))
      .limit(1);

    if (!user) {
      logger.warn("User not found", { userId: parsed.userId });
      return { success: false, reason: "user_not_found" };
    }

    if (!user.email) {
      logger.warn("User has no email", { userId: parsed.userId });
      return { success: false, reason: "no_email" };
    }

    const baseUrl = config.app.url;

    // Resolve tier config from PRICING_TIERS (single source of truth)
    const tierId = user.subscriptionTier ?? getDefaultTierId();
    const tierConfig = getPricingTier(tierId);
    const planName = tierConfig?.name ?? tierId;
    const features = tierConfig?.features ?? [];

    await sendTrialExpiringEmail({
      to: user.email,
      name: user.fullName || "buddy",
      daysRemaining: parsed.daysLeft,
      planName,
      upgradeUrl: `${baseUrl}/pricing`,
      features,
    });

    logger.info("Trial expiring email sent", {
      userId: parsed.userId,
      email: user.email,
      daysLeft: parsed.daysLeft,
    });

    return { success: true, email: user.email };
  },
});
