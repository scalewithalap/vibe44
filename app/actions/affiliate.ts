/**
 * =============================================================================
 * AFFILIATE
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

/**
 * =============================================================================
 * AFFILIATE SERVER ACTIONS
 * =============================================================================
 *
 * Server actions for affiliate/referral program management.
 * =============================================================================
 */

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import {
  affiliates,
  referrals,
  affiliatePayouts,
  type AffiliateStatus,
} from "@/lib/db/schema";
import { logActivity } from "@/lib/activity";
import { eq, and, desc, gte } from "drizzle-orm";
import { getEffectiveUserId } from "@/lib/admin/impersonation";
import { captureError } from "@/lib/system/sentry";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/types/action-result";
import { config } from "@/lib/config";
import { isAffiliatesEnabled } from "@/lib/config/app";
import { secureRandomString } from "@/lib/security/crypto";

// -----------------------------------------------------------------------------
// VALIDATION SCHEMAS
// -----------------------------------------------------------------------------

const applyForAffiliateSchema = z.object({
  applicationNote: z.string().max(1000).trim().optional(),
});

const requestPayoutSchema = z.object({
  paymentMethod: z.string().min(1).max(50),
  paymentDetails: z.string().min(1).max(500),
});

// -----------------------------------------------------------------------------
// APPLY FOR AFFILIATE
// -----------------------------------------------------------------------------

/**
 * Submit an affiliate application.
 */
export async function applyForAffiliate(
  applicationNote?: string,
): Promise<ActionResult<{ affiliateId: string }>> {
  if (!isAffiliatesEnabled()) {
    return { success: false, error: "Feature disabled" };
  }

  const t = await getTranslations("Common.serverErrors");
  const parsed = applyForAffiliateSchema.safeParse({ applicationNote });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? t("invalidInput"),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  try {
    // -------------------------------------------------------------------------
    // Impersonation Support
    // -------------------------------------------------------------------------
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Check if already an affiliate (select only needed fields)
    const [existing] = await db
      .select({ id: affiliates.id, status: affiliates.status })
      .from(affiliates)
      .where(eq(affiliates.userId, effectiveUserId));

    if (existing) {
      if (existing.status === "pending") {
        const tDash = await getTranslations("Dashboard.Affiliate.errors");
        return { success: false, error: tDash("pending") };
      }
      if (existing.status === "approved") {
        const tDash = await getTranslations("Dashboard.Affiliate.errors");
        return { success: false, error: tDash("alreadyApproved") };
      }
      if (existing.status === "rejected") {
        // Allow re-application
        await db
          .update(affiliates)
          .set({
            status: "pending",
            applicationNote: parsed.data.applicationNote,
            rejectionReason: null,
            updatedAt: new Date(),
          })
          .where(eq(affiliates.id, existing.id));

        return { success: true, data: { affiliateId: existing.id } };
      }
    }

    // Generate unique referral code from email
    const emailPrefix = user.email?.split("@")[0] || "user";
    const randomSuffix = secureRandomString(4);
    const code = `${emailPrefix}${randomSuffix}`
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    // Create affiliate application
    const [affiliate] = await db
      .insert(affiliates)
      .values({
        userId: effectiveUserId,
        code,
        status: "pending",
        applicationNote: parsed.data.applicationNote,
      })
      .returning();

    // Log activity
    await logActivity({
      userId: user.id,
      action: "affiliate_application_submitted",
      description: `Submitted affiliate application${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "affiliate_application_submitted",
        description: `Affiliate application submitted by administrator`,
      });
    }

    revalidatePath("/dashboard/affiliate");
    return { success: true, data: { affiliateId: affiliate.id } };
  } catch (error) {
    console.error("[applyForAffiliate] Error:", error);
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// GET AFFILIATE STATUS
// -----------------------------------------------------------------------------

/**
 * Get current user's affiliate status and details.
 */
export async function getAffiliateStatus(): Promise<
  ActionResult<{
    isAffiliate: boolean;
    status: AffiliateStatus | null;
    affiliate: typeof affiliates.$inferSelect | null;
  }>
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const t = await getTranslations("Common.serverErrors");

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  try {
    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [affiliate] = await db
      .select()
      .from(affiliates)
      .where(eq(affiliates.userId, effectiveUserId));

    return {
      success: true,
      data: {
        isAffiliate: !!affiliate && affiliate.status === "approved",
        status: (affiliate?.status as AffiliateStatus) ?? null,
        affiliate: affiliate ?? null,
      },
    };
  } catch (error) {
    console.error("[getAffiliateStatus] Error:", error);
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// GET AFFILIATE STATS
// -----------------------------------------------------------------------------

/**
 * Get affiliate statistics (clicks, conversions, earnings).
 */
export async function getAffiliateStats(): Promise<
  ActionResult<{
    totalClicks: number;
    totalConversions: number;
    totalEarnings: number;
    pendingEarnings: number;
    conversionRate: number;
    recentReferrals: (typeof referrals.$inferSelect)[];
  }>
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const t = await getTranslations("Common.serverErrors");

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  try {
    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [affiliate] = await db
      .select()
      .from(affiliates)
      .where(eq(affiliates.userId, effectiveUserId));

    if (!affiliate || affiliate.status !== "approved") {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      return { success: false, error: tDash("notApproved") };
    }

    // Get recent referrals
    const recentReferrals = await db
      .select()
      .from(referrals)
      .where(eq(referrals.affiliateId, affiliate.id))
      .orderBy(desc(referrals.clickedAt))
      .limit(10);

    const conversionRate =
      affiliate.totalClicks && affiliate.totalClicks > 0
        ? ((affiliate.totalConversions ?? 0) / affiliate.totalClicks) * 100
        : 0;

    return {
      success: true,
      data: {
        totalClicks: affiliate.totalClicks ?? 0,
        totalConversions: affiliate.totalConversions ?? 0,
        totalEarnings: affiliate.totalEarnings ?? 0,
        pendingEarnings: affiliate.pendingEarnings ?? 0,
        conversionRate: Math.round(conversionRate * 100) / 100,
        recentReferrals,
      },
    };
  } catch (error) {
    console.error("[getAffiliateStats] Error:", error);
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// GET AFFILIATE PAYOUTS
// -----------------------------------------------------------------------------

/**
 * Get affiliate payout history.
 */
export async function getAffiliatePayouts(): Promise<
  ActionResult<(typeof affiliatePayouts.$inferSelect)[]>
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const t = await getTranslations("Common.serverErrors");

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  try {
    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [affiliate] = await db
      .select()
      .from(affiliates)
      .where(eq(affiliates.userId, effectiveUserId));

    if (!affiliate) {
      return { success: true, data: [] };
    }

    const payouts = await db
      .select()
      .from(affiliatePayouts)
      .where(eq(affiliatePayouts.affiliateId, affiliate.id))
      .orderBy(desc(affiliatePayouts.requestedAt));

    return { success: true, data: payouts };
  } catch (error) {
    console.error("[getAffiliatePayouts] Error:", error);
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// REQUEST PAYOUT
// -----------------------------------------------------------------------------

/**
 * Request a payout for pending earnings.
 */
export async function requestPayout(
  paymentMethod: string,
  paymentDetails: string,
): Promise<ActionResult<{ payoutId: string }>> {
  const t = await getTranslations("Common.serverErrors");
  const parsed = requestPayoutSchema.safeParse({
    paymentMethod,
    paymentDetails,
  });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? t("invalidInput"),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [affiliate] = await db
      .select()
      .from(affiliates)
      .where(eq(affiliates.userId, effectiveUserId));

    if (!affiliate || affiliate.status !== "approved") {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      return { success: false, error: tDash("notApproved") };
    }

    const pendingAmount = affiliate.pendingEarnings ?? 0;
    if (pendingAmount < 5000) {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      // Minimum $50 payout
      return { success: false, error: tDash("minPayout") };
    }

    // Atomic: deduct pending earnings only if still >= 5000 (prevents double payouts)
    const [deducted] = await db
      .update(affiliates)
      .set({
        pendingEarnings: 0,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(affiliates.id, affiliate.id),
          gte(affiliates.pendingEarnings, 5000),
        ),
      )
      .returning({ amount: affiliates.pendingEarnings });

    // If no row was updated, a concurrent request already claimed the payout
    if (!deducted) {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      return { success: false, error: tDash("minPayout") };
    }

    // Create payout request with the amount that was atomically deducted
    const [payout] = await db
      .insert(affiliatePayouts)
      .values({
        affiliateId: affiliate.id,
        amount: pendingAmount,
        status: "pending",
        paymentMethod: parsed.data.paymentMethod,
        paymentDetails: parsed.data.paymentDetails,
      })
      .returning();

    // Log activity
    await logActivity({
      userId: user.id,
      action: "affiliate_payout_requested",
      description: `Requested payout of $${(pendingAmount / 100).toFixed(2)}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "affiliate_payout_requested",
        description: `Affiliate payout requested by administrator`,
      });
    }

    revalidatePath("/dashboard/affiliate");
    return { success: true, data: { payoutId: payout.id } };
  } catch (error) {
    captureError(error, "requestPayout");
    console.error("[requestPayout] Error:", error);
    return { success: false, error: t("generic") };
  }
}

// -----------------------------------------------------------------------------
// GENERATE AFFILIATE LINK
// -----------------------------------------------------------------------------

/**
 * Get the affiliate's referral link.
 */
export async function getAffiliateLink(): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const t = await getTranslations("Common.serverErrors");

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  try {
    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [affiliate] = await db
      .select()
      .from(affiliates)
      .where(eq(affiliates.userId, effectiveUserId));

    if (!affiliate || affiliate.status !== "approved") {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      return { success: false, error: tDash("notApproved") };
    }

    const baseUrl = config.app.url;
    const link = `${baseUrl}?ref=${affiliate.code}`;

    return { success: true, data: link };
  } catch (error) {
    console.error("[getAffiliateLink] Error:", error);
    return { success: false, error: t("generic") };
  }
}
