"use server";

import { log } from "@/lib/system/logger";

/**
 * Admin — Affiliate Management
 * Server actions for managing affiliate applications and payouts.
 */

import { db } from "@/lib/db";
import { profiles, affiliates, affiliatePayouts } from "@/lib/db/schema";
import { logActivity } from "@/lib/activity";
import { eq, and, gt, lt, or, desc } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/types/action-result";
import { requireAdmin } from "./_shared";
import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/config/cache";

const approveAffiliateSchema = z.object({
  affiliateId: z.uuid(),
  commissionRate: z.number().min(0).max(100),
});

const rejectAffiliateSchema = z.object({
  affiliateId: z.uuid(),
  reason: z.string().trim().max(500).optional(),
});

const processPayoutSchema = z.object({
  payoutId: z.uuid(),
  transactionId: z.string().trim().max(255).optional(),
});

function revalidateAffiliateAdminViews() {
  revalidatePath("/super-admin/affiliates");
  revalidateTag(CACHE_TAGS.affiliates, "max");
}

// =============================================================================
// GET AFFILIATE APPLICATIONS (ADMIN)
// =============================================================================

/**
 * Get affiliate applications for admin review with cursor-based pagination.
 */
export async function getAffiliateApplications(
  cursor?: string,
  limit: number = 50,
): Promise<
  ActionResult<{
    applications: Array<{
      id: string;
      userId: string;
      email: string | null;
      fullName: string | null;
      code: string;
      status: string | null;
      applicationNote: string | null;
      payoutMethod: string | null;
      payoutEmail: string | null;
      createdAt: string | null;
    }>;
    nextCursor: string | null;
    hasMore: boolean;
  }>
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    const pageSize = Math.min(Math.max(1, limit), 100);

    // Build cursor condition
    const conditions = [];
    if (cursor) {
      const [cursorApp] = await db
        .select({ createdAt: affiliates.createdAt })
        .from(affiliates)
        .where(eq(affiliates.id, cursor))
        .limit(1);

      if (cursorApp?.createdAt) {
        conditions.push(
          or(
            lt(affiliates.createdAt, cursorApp.createdAt),
            and(
              eq(affiliates.createdAt, cursorApp.createdAt),
              gt(affiliates.id, cursor),
            ),
          )!,
        );
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const applications = await db
      .select({
        id: affiliates.id,
        userId: affiliates.userId,
        email: profiles.email,
        fullName: profiles.fullName,
        code: affiliates.code,
        status: affiliates.status,
        applicationNote: affiliates.applicationNote,
        payoutMethod: affiliates.payoutMethod,
        payoutEmail: affiliates.payoutEmail,
        createdAt: affiliates.createdAt,
      })
      .from(affiliates)
      .leftJoin(profiles, eq(affiliates.userId, profiles.id))
      .where(whereClause)
      .orderBy(desc(affiliates.createdAt), affiliates.id)
      .limit(pageSize + 1);

    const hasMore = applications.length > pageSize;
    const resultApps = hasMore ? applications.slice(0, pageSize) : applications;
    const nextCursor = hasMore ? resultApps[resultApps.length - 1]?.id : null;

    return {
      success: true,
      data: {
        applications: resultApps.map((a) => ({
          ...a,
          createdAt: a.createdAt?.toISOString() ?? null,
        })),
        nextCursor,
        hasMore,
      },
    };
  } catch (error) {
    log.error("[getAffiliateApplications] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchAppsError") };
  }
}

// =============================================================================
// APPROVE AFFILIATE (ADMIN)
// =============================================================================

/**
 * Approve an affiliate application.
 */
export async function approveAffiliate(
  affiliateId: string,
  commissionRate: number = 20,
): Promise<ActionResult> {
  const t = await getTranslations("SuperAdmin.serverActions");
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    const parsed = approveAffiliateSchema.safeParse({
      affiliateId,
      commissionRate,
    });
    if (!parsed.success) {
      return { success: false, error: t("invalidRequest") };
    }

    const [affiliate] = await db
      .select({ id: affiliates.id, userId: affiliates.userId })
      .from(affiliates)
      .where(eq(affiliates.id, parsed.data.affiliateId));

    if (!affiliate) {
      return { success: false, error: t("affiliateNotFound") };
    }

    await db
      .update(affiliates)
      .set({
        status: "approved",
        commissionRate: parsed.data.commissionRate,
        approvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(affiliates.id, parsed.data.affiliateId));

    // Log activity
    await logActivity({
      userId: adminCheck.userId,
      action: "affiliate_approved",
      description: `Approved affiliate application for user ${affiliate.userId}`,
    });

    revalidateAffiliateAdminViews();

    return { success: true, data: undefined };
  } catch (error) {
    log.error("[approveAffiliate] Error:", error);
    return { success: false, error: t("approveAffiliateError") };
  }
}

// =============================================================================
// REJECT AFFILIATE (ADMIN)
// =============================================================================

/**
 * Reject an affiliate application.
 */
export async function rejectAffiliate(
  affiliateId: string,
  reason?: string,
): Promise<ActionResult> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    const t = await getTranslations("SuperAdmin.serverActions");
    const parsed = rejectAffiliateSchema.safeParse({ affiliateId, reason });
    if (!parsed.success) {
      return { success: false, error: t("invalidRequest") };
    }

    await db
      .update(affiliates)
      .set({
        status: "rejected",
        rejectionReason: parsed.data.reason,
        updatedAt: new Date(),
      })
      .where(eq(affiliates.id, parsed.data.affiliateId));

    revalidateAffiliateAdminViews();

    return { success: true, data: undefined };
  } catch (error) {
    log.error("[rejectAffiliate] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("rejectAffiliateError") };
  }
}

// =============================================================================
// GET AFFILIATE PAYOUTS (ADMIN)
// =============================================================================

/**
 * Get all pending affiliate payouts for processing.
 */
export async function getAffiliatePendingPayouts(): Promise<
  ActionResult<
    Array<{
      id: string;
      affiliateEmail: string | null;
      amount: number;
      status: string | null;
      paymentMethod: string | null;
      paymentDetails: string | null;
      requestedAt: string | null;
    }>
  >
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    const payouts = await db
      .select({
        id: affiliatePayouts.id,
        affiliateEmail: profiles.email,
        amount: affiliatePayouts.amount,
        status: affiliatePayouts.status,
        paymentMethod: affiliatePayouts.paymentMethod,
        paymentDetails: affiliatePayouts.paymentDetails,
        requestedAt: affiliatePayouts.requestedAt,
      })
      .from(affiliatePayouts)
      .leftJoin(affiliates, eq(affiliatePayouts.affiliateId, affiliates.id))
      .leftJoin(profiles, eq(affiliates.userId, profiles.id))
      .where(eq(affiliatePayouts.status, "pending"))
      .orderBy(desc(affiliatePayouts.requestedAt));

    return {
      success: true,
      data: payouts.map((p) => ({
        ...p,
        requestedAt: p.requestedAt?.toISOString() ?? null,
      })),
    };
  } catch (error) {
    log.error("[getAffiliatePendingPayouts] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchPayoutsError") };
  }
}

// =============================================================================
// PROCESS AFFILIATE PAYOUT (ADMIN)
// =============================================================================

/**
 * Mark a payout as processed/completed.
 */
export async function processAffiliatePayout(
  payoutId: string,
  transactionId?: string,
): Promise<ActionResult> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    const t = await getTranslations("SuperAdmin.serverActions");
    const parsed = processPayoutSchema.safeParse({ payoutId, transactionId });
    if (!parsed.success) {
      return { success: false, error: t("invalidRequest") };
    }

    const [payout] = await db
      .update(affiliatePayouts)
      .set({
        status: "completed",
        processedBy: adminCheck.userId,
        transactionId: parsed.data.transactionId,
        processedAt: new Date(),
        completedAt: new Date(),
      })
      .where(
        and(
          eq(affiliatePayouts.id, parsed.data.payoutId),
          eq(affiliatePayouts.status, "pending"),
        ),
      )
      .returning({
        id: affiliatePayouts.id,
        affiliateId: affiliatePayouts.affiliateId,
      });

    if (!payout) {
      return { success: false, error: t("payoutNotProcessable") };
    }

    revalidateAffiliateAdminViews();
    revalidatePath("/dashboard/affiliate");

    return { success: true, data: undefined };
  } catch (error) {
    log.error("[processAffiliatePayout] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("processPayoutError") };
  }
}
