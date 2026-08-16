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
import { revalidatePath, revalidateTag } from "next/cache";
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
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/types/action-result";
import { config } from "@/lib/config";
import { CACHE_TAGS } from "@/lib/config/cache";
import { isAffiliatesEnabled } from "@/lib/config/app";
import { secureRandomString } from "@/lib/security/crypto";

// -----------------------------------------------------------------------------
// VALIDATION SCHEMAS
// -----------------------------------------------------------------------------

const affiliatePayoutMethods = config.affiliate.payoutMethods;

export type AffiliatePayoutMethod = (typeof affiliatePayoutMethods)[number];

export type ApplyForAffiliateInput = {
  applicationNote?: string;
  payoutMethod: AffiliatePayoutMethod;
  payoutEmail: string;
};

const applyForAffiliateSchema = z.object({
  applicationNote: z.string().max(1000).trim().optional(),
  payoutMethod: z.enum(affiliatePayoutMethods),
  payoutEmail: z.email().max(255).trim().toLowerCase(),
});

const requestPayoutSchema = z.object({
  paymentMethod: z.enum(affiliatePayoutMethods).optional(),
  paymentDetails: z.email().max(255).trim().toLowerCase().optional(),
});

type AffiliateReferralSummary = {
  id: string;
  affiliateId: string;
  referredUserId: string | null;
  landingPage: string | null;
  status: string | null;
  commissionAmount: number | null;
  clickedAt: Date | null;
  signedUpAt: Date | null;
  convertedAt: Date | null;
  expiresAt: Date | null;
};

function revalidateAffiliateViews(): void {
  revalidatePath("/dashboard/affiliate");
  revalidatePath("/super-admin/affiliates");
  revalidateTag(CACHE_TAGS.affiliates, "max");
}

function normalizeAffiliateApplicationInput(
  input?: ApplyForAffiliateInput | string,
) {
  if (typeof input === "string") {
    return { applicationNote: input };
  }

  return input ?? {};
}

function formatCurrencyFromCents(amountInCents: number): string {
  return `$${(amountInCents / 100).toFixed(0)}`;
}

// -----------------------------------------------------------------------------
// APPLY FOR AFFILIATE
// -----------------------------------------------------------------------------

/**
 * Submit an affiliate application.
 */
export async function applyForAffiliate(
  input?: ApplyForAffiliateInput | string,
): Promise<ActionResult<{ affiliateId: string }>> {
  if (!isAffiliatesEnabled()) {
    return { success: false, error: "Feature disabled" };
  }

  const t = await getTranslations("Common.serverErrors");
  const parsed = applyForAffiliateSchema.safeParse(
    normalizeAffiliateApplicationInput(input),
  );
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
            payoutMethod: parsed.data.payoutMethod,
            payoutEmail: parsed.data.payoutEmail,
            rejectionReason: null,
            updatedAt: new Date(),
          })
          .where(eq(affiliates.id, existing.id));

        revalidateAffiliateViews();
        return { success: true, data: { affiliateId: existing.id } };
      }
    }

    // Generate unique referral code from email with collision retry
    const emailPrefix = user.email?.split("@")[0] || "user";
    let affiliate: typeof affiliates.$inferSelect | undefined;
    const MAX_CODE_RETRIES = 3;

    for (let attempt = 0; attempt < MAX_CODE_RETRIES; attempt++) {
      const randomSuffix = secureRandomString(4);
      const code = `${emailPrefix}${randomSuffix}`
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

      try {
        const [result] = await db
          .insert(affiliates)
          .values({
            userId: effectiveUserId,
            code,
            status: "pending",
            applicationNote: parsed.data.applicationNote,
            payoutMethod: parsed.data.payoutMethod,
            payoutEmail: parsed.data.payoutEmail,
          })
          .returning({
            id: affiliates.id,
            userId: affiliates.userId,
            code: affiliates.code,
            status: affiliates.status,
            commissionRate: affiliates.commissionRate,
            totalClicks: affiliates.totalClicks,
            totalConversions: affiliates.totalConversions,
            totalEarnings: affiliates.totalEarnings,
            pendingEarnings: affiliates.pendingEarnings,
            applicationNote: affiliates.applicationNote,
            rejectionReason: affiliates.rejectionReason,
            payoutMethod: affiliates.payoutMethod,
            payoutEmail: affiliates.payoutEmail,
            approvedAt: affiliates.approvedAt,
            createdAt: affiliates.createdAt,
            updatedAt: affiliates.updatedAt,
          });
        affiliate = result;
        break; // Success — exit retry loop
      } catch (insertError: unknown) {
        // Check for unique constraint violation (PostgreSQL error code 23505)
        const isUniqueViolation =
          insertError instanceof Error &&
          "code" in insertError &&
          (insertError as Error & { code: string }).code === "23505";

        if (isUniqueViolation && attempt < MAX_CODE_RETRIES - 1) {
          // Retry with a new random suffix
          continue;
        }
        // Final attempt failed or non-unique error — rethrow
        throw insertError;
      }
    }

    if (!affiliate) {
      return { success: false, error: t("generic") };
    }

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

    revalidateAffiliateViews();
    return { success: true, data: { affiliateId: affiliate.id } };
  } catch (error) {
    log.error("[applyForAffiliate] Error:", error);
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
      .select({
        id: affiliates.id,
        userId: affiliates.userId,
        code: affiliates.code,
        status: affiliates.status,
        commissionRate: affiliates.commissionRate,
        totalClicks: affiliates.totalClicks,
        totalConversions: affiliates.totalConversions,
        totalEarnings: affiliates.totalEarnings,
        pendingEarnings: affiliates.pendingEarnings,
        applicationNote: affiliates.applicationNote,
        rejectionReason: affiliates.rejectionReason,
        payoutMethod: affiliates.payoutMethod,
        payoutEmail: affiliates.payoutEmail,
        approvedAt: affiliates.approvedAt,
        createdAt: affiliates.createdAt,
        updatedAt: affiliates.updatedAt,
      })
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
    log.error("[getAffiliateStatus] Error:", error);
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
    recentReferrals: AffiliateReferralSummary[];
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
      .select({
        id: affiliates.id,
        status: affiliates.status,
        totalClicks: affiliates.totalClicks,
        totalConversions: affiliates.totalConversions,
        totalEarnings: affiliates.totalEarnings,
        pendingEarnings: affiliates.pendingEarnings,
      })
      .from(affiliates)
      .where(eq(affiliates.userId, effectiveUserId));

    if (!affiliate || affiliate.status !== "approved") {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      return { success: false, error: tDash("notApproved") };
    }

    // Get recent referrals
    const recentReferrals = await db
      .select({
        id: referrals.id,
        affiliateId: referrals.affiliateId,
        referredUserId: referrals.referredUserId,
        landingPage: referrals.landingPage,
        status: referrals.status,
        commissionAmount: referrals.commissionAmount,
        clickedAt: referrals.clickedAt,
        signedUpAt: referrals.signedUpAt,
        convertedAt: referrals.convertedAt,
        expiresAt: referrals.expiresAt,
      })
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
    log.error("[getAffiliateStats] Error:", error);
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
      .select({ id: affiliates.id, status: affiliates.status })
      .from(affiliates)
      .where(eq(affiliates.userId, effectiveUserId));

    if (!affiliate) {
      return { success: true, data: [] };
    }

    const payouts = await db
      .select({
        id: affiliatePayouts.id,
        affiliateId: affiliatePayouts.affiliateId,
        amount: affiliatePayouts.amount,
        status: affiliatePayouts.status,
        paymentMethod: affiliatePayouts.paymentMethod,
        paymentDetails: affiliatePayouts.paymentDetails,
        processedBy: affiliatePayouts.processedBy,
        transactionId: affiliatePayouts.transactionId,
        notes: affiliatePayouts.notes,
        requestedAt: affiliatePayouts.requestedAt,
        processedAt: affiliatePayouts.processedAt,
        completedAt: affiliatePayouts.completedAt,
      })
      .from(affiliatePayouts)
      .where(eq(affiliatePayouts.affiliateId, affiliate.id))
      .orderBy(desc(affiliatePayouts.requestedAt));

    return { success: true, data: payouts };
  } catch (error) {
    log.error("[getAffiliatePayouts] Error:", error);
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
  paymentMethod?: AffiliatePayoutMethod,
  paymentDetails?: string,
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
      .select({
        id: affiliates.id,
        status: affiliates.status,
        pendingEarnings: affiliates.pendingEarnings,
        payoutMethod: affiliates.payoutMethod,
        payoutEmail: affiliates.payoutEmail,
      })
      .from(affiliates)
      .where(eq(affiliates.userId, effectiveUserId));

    if (!affiliate || affiliate.status !== "approved") {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      return { success: false, error: tDash("notApproved") };
    }

    // Quick pre-check (non-transactional — avoids opening a transaction for
    // requests that are clearly below the threshold)
    const minimumPayoutThreshold =
      config.affiliate.minimumPayoutThresholdInCents;

    if ((affiliate.pendingEarnings ?? 0) < minimumPayoutThreshold) {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      return {
        success: false,
        error: tDash("minPayout", {
          amount: formatCurrencyFromCents(minimumPayoutThreshold),
        }),
      };
    }

    const payoutMethod = parsed.data.paymentMethod ?? affiliate.payoutMethod;
    const payoutEmail = parsed.data.paymentDetails ?? affiliate.payoutEmail;

    if (!payoutMethod || !payoutEmail) {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      return { success: false, error: tDash("payoutDetailsRequired") };
    }

    // Serializable transaction: atomically read the current balance,
    // zero it out, and record the payout with the exact deducted amount.
    // This eliminates the race window where concurrent webhook conversions
    // could credit earnings between a SELECT and UPDATE.
    const txResult = await db.transaction(
      async (tx) => {
        // Re-read inside transaction to get a consistent snapshot
        const [current] = await tx
          .select({
            id: affiliates.id,
            pendingEarnings: affiliates.pendingEarnings,
          })
          .from(affiliates)
          .where(
            and(
              eq(affiliates.id, affiliate.id),
              gte(affiliates.pendingEarnings, minimumPayoutThreshold),
            ),
          );

        if (!current) {
          // Balance dropped below threshold (concurrent payout or adjustment)
          return { success: false as const };
        }

        const deductedAmount = current.pendingEarnings ?? 0;

        // Zero out pending earnings atomically
        await tx
          .update(affiliates)
          .set({
            pendingEarnings: 0,
            updatedAt: new Date(),
          })
          .where(eq(affiliates.id, affiliate.id));

        // Record the payout with the exact amount that was deducted
        const [payout] = await tx
          .insert(affiliatePayouts)
          .values({
            affiliateId: affiliate.id,
            amount: deductedAmount,
            status: "pending",
            paymentMethod: payoutMethod,
            paymentDetails: payoutEmail,
          })
          .returning({ id: affiliatePayouts.id, amount: affiliatePayouts.amount, status: affiliatePayouts.status, requestedAt: affiliatePayouts.requestedAt });

        return {
          success: true as const,
          payout,
          deductedAmount,
        };
      },
      {
        isolationLevel: "serializable",
        accessMode: "read write",
      },
    );

    if (!txResult.success) {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      return {
        success: false,
        error: tDash("minPayout", {
          amount: formatCurrencyFromCents(minimumPayoutThreshold),
        }),
      };
    }

    const { payout, deductedAmount: pendingAmount } = txResult;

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

    revalidateAffiliateViews();
    return { success: true, data: { payoutId: payout.id } };
  } catch (error) {
    captureError(error, "requestPayout");
    log.error("[requestPayout] Error:", error);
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
      .select({ code: affiliates.code, status: affiliates.status })
      .from(affiliates)
      .where(eq(affiliates.userId, effectiveUserId));

    if (!affiliate || affiliate.status !== "approved") {
      const tDash = await getTranslations("Dashboard.Affiliate.errors");
      return { success: false, error: tDash("notApproved") };
    }

    const baseUrl = config.app.url;
    const link = new URL("/api/affiliate/track", baseUrl);
    link.searchParams.set("ref", affiliate.code);
    link.searchParams.set("redirect", "/");

    return { success: true, data: link.toString() };
  } catch (error) {
    log.error("[getAffiliateLink] Error:", error);
    return { success: false, error: t("generic") };
  }
}
