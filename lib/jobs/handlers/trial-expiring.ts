/**
 * =============================================================================
 * SHARED HANDLER — TRIAL EXPIRING
 * =============================================================================
 *
 * Provider-agnostic business logic for sending trial expiration emails.
 * Triggered when a user's trial is about to expire.
 *
 * Used by both QStash and Trigger.dev wrappers.
 * =============================================================================
 */

import { z } from "zod";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sendTrialExpiringEmail } from "@/lib/email";
import { config } from "@/lib/config";
import { getPricingTier, getDefaultTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import type { TaskResult } from "@/lib/jobs/types";

export const TrialExpiringPayload = z.object({
  userId: z.string().min(1),
  daysLeft: z.number().int().positive().default(3),
});

export type TrialExpiringInput = z.infer<typeof TrialExpiringPayload>;

/**
 * Handle trial expiring task.
 */
export async function handleTrialExpiring(
  payload: TrialExpiringInput,
): Promise<TaskResult & { email?: string }> {
  try {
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
      log.warn("[TrialExpiring] User not found", { userId: parsed.userId });
      return { success: false, message: "user_not_found" };
    }

    if (!user.email) {
      log.warn("[TrialExpiring] User has no email", { userId: parsed.userId });
      return { success: false, message: "no_email" };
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

    log.debug("[TrialExpiring] Trial expiring email sent", {
      userId: parsed.userId,
      email: user.email,
      daysLeft: parsed.daysLeft,
    });

    return { success: true, email: user.email };
  } catch (error) {
    log.error("[TrialExpiring] Failed:", error);
    captureError(error, "background_jobs_trial_expiring_failed");
    throw error;
  }
}
