/**
 * =============================================================================
 * AFFILIATE INTERNAL FUNCTIONS
 * =============================================================================
 *
 * Internal affiliate tracking and conversion logic.
 * NOT a "use server" module — these functions are called from
 * API routes and webhook handlers, never directly from the client.
 *
 * @see app/api/affiliate/track/route.ts
 * @see lib/payments/db-sync.ts
 * =============================================================================
 */

import { db } from "@/lib/db";
import { affiliates, referrals } from "@/lib/db/schema";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { eq, and, sql } from "drizzle-orm";
import { createHash } from "crypto";

/**
 * Hash raw tracking identifiers before storage.
 * This keeps deduplication useful without storing browser-fingerprint inputs.
 */
function anonymizeTrackingValue(value: string): string {
  return createHash("sha256").update(value).digest("hex").substring(0, 16);
}

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

interface ActionResult<T = void> {
  success: boolean;
  error?: string;
  data?: T;
}

// -----------------------------------------------------------------------------
// TRACK REFERRAL CLICK
// -----------------------------------------------------------------------------

/**
 * Track a referral click.
 * Called from the affiliate tracking API route.
 */
export async function trackReferralClick(
  code: string,
  ipAddress?: string,
  userAgent?: string,
  landingPage?: string,
): Promise<ActionResult<{ referralId: string }>> {
  try {
    // Find affiliate by code
    const [affiliate] = await db
      .select({
        id: affiliates.id,
        userId: affiliates.userId,
        commissionRate: affiliates.commissionRate,
      })
      .from(affiliates)
      .where(and(eq(affiliates.code, code), eq(affiliates.status, "approved")));

    if (!affiliate) {
      return { success: false, error: "Invalid affiliate code" };
    }

    // Create referral record
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30-day cookie

    const [referral] = await db
      .insert(referrals)
      .values({
        affiliateId: affiliate.id,
        ipAddress: ipAddress ? anonymizeTrackingValue(ipAddress) : undefined,
        userAgent: userAgent ? anonymizeTrackingValue(userAgent) : undefined,
        landingPage,
        status: "clicked",
        expiresAt,
      })
      .returning();

    // Update affiliate stats
    await db
      .update(affiliates)
      .set({
        totalClicks: sql`${affiliates.totalClicks} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(affiliates.id, affiliate.id));

    return { success: true, data: { referralId: referral.id } };
  } catch (error) {
    log.error("[trackReferralClick] Error:", error);
    captureError(error, "track_referral_click");
    return { success: false, error: "Failed to track click" };
  }
}

// -----------------------------------------------------------------------------
// CONVERT REFERRAL
// -----------------------------------------------------------------------------

/**
 * Mark a referral as converted and credit commission.
 * Called from payment webhook handlers via db-sync.
 */
export async function convertReferral(
  referralId: string,
  paymentAmount: number,
  referredUserId?: string,
): Promise<ActionResult> {
  try {
    return await db.transaction(async (tx) => {
      const [referral] = await tx
        .select({
          id: referrals.id,
          affiliateId: referrals.affiliateId,
          referredUserId: referrals.referredUserId,
          status: referrals.status,
          expiresAt: referrals.expiresAt,
        })
        .from(referrals)
        .where(eq(referrals.id, referralId));

      if (!referral) {
        return { success: false, error: "Referral not found" };
      }

      if (referral.status === "converted") {
        return { success: false, error: "Already converted" };
      }

      if (referral.status === "expired") {
        return { success: false, error: "Referral expired" };
      }

      if (referral.expiresAt && referral.expiresAt < new Date()) {
        await tx
          .update(referrals)
          .set({
            status: "expired",
          })
          .where(eq(referrals.id, referralId));

        return { success: false, error: "Referral expired" };
      }

      // Get affiliate for commission rate
      const [affiliate] = await tx
        .select({
          id: affiliates.id,
          userId: affiliates.userId,
          commissionRate: affiliates.commissionRate,
        })
        .from(affiliates)
        .where(eq(affiliates.id, referral.affiliateId));

      if (!affiliate) {
        return { success: false, error: "Affiliate not found" };
      }

      if (referredUserId && affiliate.userId === referredUserId) {
        log.warn("[convertReferral] Blocked self-referral conversion", {
          referralId,
          affiliateId: affiliate.id,
          userId: referredUserId,
        });
        return {
          success: false,
          error: "Self-referrals are not commissionable",
        };
      }

      if (paymentAmount <= 0) {
        return { success: false, error: "Payment amount must be positive" };
      }

      // Calculate commission
      const commissionRate = affiliate.commissionRate ?? 20;
      const commissionAmount = Math.floor(
        (paymentAmount * commissionRate) / 100,
      );

      // Update referral
      await tx
        .update(referrals)
        .set({
          status: "converted",
          referredUserId: referredUserId ?? referral.referredUserId,
          commissionAmount,
          convertedAt: new Date(),
        })
        .where(eq(referrals.id, referralId));

      // Update affiliate stats
      await tx
        .update(affiliates)
        .set({
          totalConversions: sql`${affiliates.totalConversions} + 1`,
          totalEarnings: sql`${affiliates.totalEarnings} + ${commissionAmount}`,
          pendingEarnings: sql`${affiliates.pendingEarnings} + ${commissionAmount}`,
          updatedAt: new Date(),
        })
        .where(eq(affiliates.id, affiliate.id));

      return { success: true };
    });
  } catch (error) {
    log.error("[convertReferral] Error:", error);
    captureError(error, "convert_referral");
    return { success: false, error: "Failed to convert referral" };
  }
}
