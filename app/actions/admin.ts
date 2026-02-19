/**
 * =============================================================================
 * ADMIN
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

/**
 * =============================================================================
 * ADMIN SERVER ACTIONS
 * =============================================================================
 *
 * Server actions for admin operations.
 * All actions require admin role verification.
 *
 * =============================================================================
 */

import { verifyAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import {
  profiles,
  activityLogs,
  affiliates,
  affiliatePayouts,
  organizations,
  orgMembers,
} from "@/lib/db/schema";
import { eq, and, gt, lt, or, desc, count, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/types/action-result";

// =============================================================================
// CONSTANTS
// =============================================================================

/** QStash API endpoint for message publishing */
const QSTASH_PUBLISH_URL = "https://qstash.upstash.io/v2/publish";

/**
 * Thin wrapper that adapts the shared verifyAdmin (returns null)
 * to the ActionResult pattern used by this file's server actions.
 */
async function requireAdmin(): Promise<
  { success: true; userId: string } | { success: false; error: string }
> {
  const t = await getTranslations("Admin.serverActions");
  const admin = await verifyAdmin();
  if (!admin) {
    return { success: false, error: t("adminRequired") };
  }
  return { success: true, userId: admin.userId };
}

// =============================================================================
// LIST USERS (ADMIN)
// =============================================================================

/**
 * List users for admin with cursor-based pagination.
 * @param cursor - Optional cursor (user ID) to start after
 * @param limit - Number of users per page (default 50, max 100)
 */
export async function getUsers(
  cursor?: string,
  limit: number = 50,
): Promise<
  ActionResult<{
    users: Array<{
      id: string;
      email: string;
      fullName: string | null;
      avatarUrl: string | null;
      subscriptionTier: string | null;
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

    // Clamp limit to reasonable bounds
    const pageSize = Math.min(Math.max(1, limit), 100);

    // Build query with optional cursor
    let query = db
      .select({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        avatarUrl: profiles.avatarUrl,
        subscriptionTier: profiles.subscriptionTier,
        createdAt: profiles.createdAt,
      })
      .from(profiles)
      .where(eq(profiles.role, "user"))
      .orderBy(desc(profiles.createdAt), profiles.id)
      .limit(pageSize + 1); // Fetch one extra to check if there's more

    // Apply cursor if provided (cursor is user ID)
    if (cursor) {
      const [cursorUser] = await db
        .select({ createdAt: profiles.createdAt })
        .from(profiles)
        .where(eq(profiles.id, cursor))
        .limit(1);

      if (cursorUser?.createdAt) {
        query = db
          .select({
            id: profiles.id,
            email: profiles.email,
            fullName: profiles.fullName,
            avatarUrl: profiles.avatarUrl,
            subscriptionTier: profiles.subscriptionTier,
            createdAt: profiles.createdAt,
          })
          .from(profiles)
          .where(
            and(
              eq(profiles.role, "user"),
              or(
                lt(profiles.createdAt, cursorUser.createdAt),
                and(
                  eq(profiles.createdAt, cursorUser.createdAt),
                  gt(profiles.id, cursor),
                ),
              ),
            ),
          )
          .orderBy(desc(profiles.createdAt), profiles.id)
          .limit(pageSize + 1);
      }
    }

    const users = await query;

    // Check if there are more results
    const hasMore = users.length > pageSize;
    const resultUsers = hasMore ? users.slice(0, pageSize) : users;
    const nextCursor = hasMore ? resultUsers[resultUsers.length - 1]?.id : null;

    return {
      success: true,
      data: {
        users: resultUsers.map((u) => ({
          ...u,
          createdAt: u.createdAt?.toISOString() ?? null,
        })),
        nextCursor,
        hasMore,
      },
    };
  } catch (error) {
    console.error("[getUsers] Error:", error);
    const t = await getTranslations("Admin.serverActions");
    return { success: false, error: t("fetchUsersError") };
  }
}

// =============================================================================
// LIST ORGANIZATIONS (ADMIN)
// =============================================================================

/**
 * List all organizations for admin with owner info and member counts.
 */
export async function getOrganizations(): Promise<
  ActionResult<{
    organizations: Array<{
      id: string;
      name: string;
      slug: string;
      logoUrl: string | null;
      ownerName: string | null;
      ownerEmail: string | null;
      subscriptionTier: string | null;
      memberCount: number;
      seatCount: number | null;
      createdAt: string | null;
    }>;
  }>
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    // Subquery for member count
    const memberCountSq = db
      .select({
        orgId: orgMembers.orgId,
        memberCount: count().as("member_count"),
      })
      .from(orgMembers)
      .groupBy(orgMembers.orgId)
      .as("member_counts");

    const orgs = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        logoUrl: organizations.logoUrl,
        ownerName: profiles.fullName,
        ownerEmail: profiles.email,
        subscriptionTier: organizations.subscriptionTier,
        memberCount: sql<number>`coalesce(${memberCountSq.memberCount}, 0)`.as(
          "member_count_val",
        ),
        seatCount: organizations.seatCount,
        createdAt: organizations.createdAt,
      })
      .from(organizations)
      .leftJoin(profiles, eq(organizations.ownerId, profiles.id))
      .leftJoin(memberCountSq, eq(organizations.id, memberCountSq.orgId))
      .orderBy(desc(organizations.createdAt));

    return {
      success: true,
      data: {
        organizations: orgs.map((o) => ({
          ...o,
          memberCount: Number(o.memberCount) || 0,
          createdAt: o.createdAt?.toISOString() ?? null,
        })),
      },
    };
  } catch (error) {
    console.error("[getOrganizations] Error:", error);
    const t = await getTranslations("Admin.serverActions");
    return { success: false, error: t("fetchOrgsError") };
  }
}

// =============================================================================
// DELETE ORGANIZATION (ADMIN)
// =============================================================================

/**
 * Hard-delete an organization from the admin panel.
 * Cascade handles removal of members and invitations.
 */
export async function adminDeleteOrganization(
  orgId: string,
): Promise<ActionResult> {
  const t = await getTranslations("Admin.serverActions");
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    // Verify org exists
    const [org] = await db
      .select({ id: organizations.id, name: organizations.name })
      .from(organizations)
      .where(eq(organizations.id, orgId))
      .limit(1);

    if (!org) {
      return { success: false, error: t("orgNotFound") };
    }

    // Delete (cascade removes members + invitations)
    await db.delete(organizations).where(eq(organizations.id, orgId));

    // Log activity
    await db.insert(activityLogs).values({
      userId: adminCheck.userId,
      action: "organization_deleted",
      description: `Admin deleted organization "${org.name}" (${orgId})`,
    });

    revalidatePath("/super-admin/organizations");

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[adminDeleteOrganization] Error:", error);
    return { success: false, error: t("deleteOrgError") };
  }
}

// =============================================================================
// GET AFFILIATE APPLICATIONS (ADMIN)
// =============================================================================

/**
 * Get pending affiliate applications for admin review.
 */
export async function getAffiliateApplications(): Promise<
  ActionResult<
    Array<{
      id: string;
      userId: string;
      email: string | null;
      fullName: string | null;
      code: string;
      status: string | null;
      applicationNote: string | null;
      createdAt: string | null;
    }>
  >
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    const applications = await db
      .select({
        id: affiliates.id,
        userId: affiliates.userId,
        email: profiles.email,
        fullName: profiles.fullName,
        code: affiliates.code,
        status: affiliates.status,
        applicationNote: affiliates.applicationNote,
        createdAt: affiliates.createdAt,
      })
      .from(affiliates)
      .leftJoin(profiles, eq(affiliates.userId, profiles.id))
      .orderBy(desc(affiliates.createdAt))
      .limit(100);

    return {
      success: true,
      data: applications.map((a) => ({
        ...a,
        createdAt: a.createdAt?.toISOString() ?? null,
      })),
    };
  } catch (error) {
    console.error("[getAffiliateApplications] Error:", error);
    const t = await getTranslations("Admin.serverActions");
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
  const t = await getTranslations("Admin.serverActions");
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    const [affiliate] = await db
      .select({ id: affiliates.id, userId: affiliates.userId })
      .from(affiliates)
      .where(eq(affiliates.id, affiliateId));

    if (!affiliate) {
      return { success: false, error: t("affiliateNotFound") };
    }

    await db
      .update(affiliates)
      .set({
        status: "approved",
        commissionRate,
        approvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(affiliates.id, affiliateId));

    // Log activity
    await db.insert(activityLogs).values({
      userId: adminCheck.userId,
      action: "affiliate_approved",
      description: `Approved affiliate application for user ${affiliate.userId}`,
    });

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[approveAffiliate] Error:", error);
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

    await db
      .update(affiliates)
      .set({
        status: "rejected",
        rejectionReason: reason,
        updatedAt: new Date(),
      })
      .where(eq(affiliates.id, affiliateId));

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[rejectAffiliate] Error:", error);
    const t = await getTranslations("Admin.serverActions");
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
    console.error("[getAffiliatePendingPayouts] Error:", error);
    const t = await getTranslations("Admin.serverActions");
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

    await db
      .update(affiliatePayouts)
      .set({
        status: "completed",
        processedBy: adminCheck.userId,
        transactionId,
        processedAt: new Date(),
        completedAt: new Date(),
      })
      .where(eq(affiliatePayouts.id, payoutId));

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[processAffiliatePayout] Error:", error);
    const t = await getTranslations("Admin.serverActions");
    return { success: false, error: t("processPayoutError") };
  }
}

// =============================================================================
// SYSTEM HEALTH (ADMIN)
// =============================================================================

/**
 * Get system health status for admin dashboard.
 */
export async function getSystemHealthAction(): Promise<
  ActionResult<{
    status: "healthy" | "degraded" | "unhealthy";
    timestamp: string;
    version: string;
    uptime: number;
    dependencies: {
      database: { status: string; latencyMs?: number; message?: string };
      redis: { status: string; latencyMs?: number; message?: string };
      paymentProvider: { status: string; message?: string };
      qstash: { status: string; message?: string };
    };
  }>
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    // Import dynamically to avoid circular dependencies
    const { getSystemHealth } = await import("@/lib/system/health");
    const health = await getSystemHealth();

    return { success: true, data: health };
  } catch (error) {
    console.error("[getSystemHealthAction] Error:", error);
    const t = await getTranslations("Admin.serverActions");
    return { success: false, error: t("fetchHealthError") };
  }
}

// =============================================================================
// TRIGGER USAGE RESET (ADMIN)
// =============================================================================

/**
 * Manually trigger credit usage reset via QStash.
 * Useful for testing or emergency resets.
 */
export async function triggerUsageResetAction(): Promise<
  ActionResult<{ messageId: string }>
> {
  const t = await getTranslations("Admin.serverActions");
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    // Check if QStash is configured
    if (!process.env.QSTASH_TOKEN || !process.env.NEXT_PUBLIC_APP_URL) {
      return {
        success: false,
        error: t("qstashNotConfigured"),
      };
    }

    // Publish message to QStash
    const response = await fetch(QSTASH_PUBLISH_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.QSTASH_TOKEN}`,
        "Content-Type": "application/json",
        "Upstash-Forward-Content-Type": "application/json",
      },
      body: JSON.stringify({
        url: `${process.env.NEXT_PUBLIC_APP_URL}/api/qstash`,
        body: JSON.stringify({ type: "reset-usage" }),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[triggerUsageResetAction] QStash error:", errorText);
      return {
        success: false,
        error: t("qstashError", { status: response.status }),
      };
    }

    const result = await response.json();

    // Log activity
    await db.insert(activityLogs).values({
      userId: adminCheck.userId,
      action: "usage_reset_triggered",
      description: "Manually triggered credit usage reset",
      metadata: JSON.stringify({ messageId: result.messageId }),
    });

    return { success: true, data: { messageId: result.messageId } };
  } catch (error) {
    console.error("[triggerUsageResetAction] Error:", error);
    return { success: false, error: t("resetUsageError") };
  }
}

// =============================================================================
// GET API USAGE STATS (ADMIN)
// =============================================================================

/**
 * Get API usage statistics for the analytics dashboard.
 */
export async function getApiUsageStatsAction(options?: {
  startDate?: string;
  endDate?: string;
  userId?: string;
}): Promise<
  ActionResult<{
    totalRequests: number;
    successRate: number;
    avgResponseTime: number;
    errorCount: number;
    requestsByEndpoint: { endpoint: string; count: number }[];
    requestsByMethod: { method: string; count: number }[];
    requestsByDay: { date: string; count: number }[];
    topUsers: { userId: string; count: number }[];
  }>
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return { success: false, error: adminCheck.error };
    }

    const { getApiUsageStats } = await import("@/lib/analytics/api-usage");

    const stats = await getApiUsageStats({
      startDate: options?.startDate ? new Date(options.startDate) : undefined,
      endDate: options?.endDate ? new Date(options.endDate) : undefined,
      userId: options?.userId,
    });

    return { success: true, data: stats };
  } catch (error) {
    console.error("[getApiUsageStatsAction] Error:", error);
    const t = await getTranslations("Admin.serverActions");
    return { success: false, error: t("fetchApiStatsError") };
  }
}

// =============================================================================
// GET WEBHOOK LOGS (ADMIN)
// =============================================================================

/**
 * Get webhook delivery logs for admin monitoring.
 */
export async function getWebhookLogsAction(options?: {
  provider?: string;
  status?: "pending" | "processing" | "success" | "failed";
  limit?: number;
}): Promise<
  ActionResult<
    Array<{
      id: string;
      provider: string;
      eventType: string;
      eventId: string | null;
      status: string;
      httpStatus: number | null;
      errorMessage: string | null;
      attempts: number | null;
      maxAttempts: number | null;
      processingTimeMs: number | null;
      createdAt: Date | null;
      lastAttemptAt: Date | null;
      nextRetryAt: Date | null;
    }>
  >
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return { success: false, error: adminCheck.error };
    }

    const { getWebhookLogs } = await import("@/lib/webhooks/logs");

    const logs = await getWebhookLogs({
      provider: options?.provider,
      status: options?.status,
      limit: options?.limit,
    });

    return { success: true, data: logs };
  } catch (error) {
    console.error("[getWebhookLogsAction] Error:", error);
    const t = await getTranslations("Admin.serverActions");
    return { success: false, error: t("fetchWebhookLogsError") };
  }
}

// =============================================================================
// GET WEBHOOK STATS (ADMIN)
// =============================================================================

/**
 * Get webhook delivery statistics for admin dashboard.
 */
export async function getWebhookStatsAction(): Promise<
  ActionResult<{
    totalWebhooks: number;
    successCount: number;
    failedCount: number;
    pendingCount: number;
    successRate: number;
    byProvider: { provider: string; count: number }[];
    byEventType: { eventType: string; count: number }[];
  }>
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return { success: false, error: adminCheck.error };
    }

    const { getWebhookStats } = await import("@/lib/webhooks/logs");

    const stats = await getWebhookStats();

    return { success: true, data: stats };
  } catch (error) {
    console.error("[getWebhookStatsAction] Error:", error);
    const t = await getTranslations("Admin.serverActions");
    return { success: false, error: t("fetchWebhookStatsError") };
  }
}

// =============================================================================
// WEBHOOK RETRY HELPERS
// =============================================================================

/**
 * Signature header names per provider, mirroring the webhook route configs.
 * Used by retryWebhookAction to extract the correct signature from stored headers.
 */
const WEBHOOK_SIGNATURE_HEADERS: Record<string, readonly string[]> = {
  stripe: ["stripe-signature"],
  polar: ["webhook-signature", "x-polar-signature"],
  "lemon-squeezy": ["x-signature"],
  lemonsqueezy: ["x-signature"],
  dodo: ["webhook-signature"],
  creem: ["creem-signature", "webhook-signature"],
};

/**
 * Normalizes stored provider name to canonical PaymentProviderType.
 * Returns null for unknown providers.
 */
function normalizeProviderType(
  raw: string,
): "stripe" | "polar" | "lemon-squeezy" | "dodo" | "creem" | null {
  const map: Record<
    string,
    "stripe" | "polar" | "lemon-squeezy" | "dodo" | "creem"
  > = {
    stripe: "stripe",
    polar: "polar",
    lemonsqueezy: "lemon-squeezy",
    "lemon-squeezy": "lemon-squeezy",
    dodo: "dodo",
    creem: "creem",
  };
  return map[raw] ?? null;
}

/**
 * Extracts the first matching signature from stored webhook headers.
 */
function extractSignature(
  storedHeaders: string | null,
  provider: string,
): string {
  if (!storedHeaders) return "";
  const headers = JSON.parse(storedHeaders) as Record<string, string>;
  const candidates =
    WEBHOOK_SIGNATURE_HEADERS[provider] ??
    WEBHOOK_SIGNATURE_HEADERS[normalizeProviderType(provider) ?? ""] ??
    [];
  for (const key of candidates) {
    if (headers[key]) return headers[key];
  }
  return "";
}

// =============================================================================
// RETRY WEBHOOK (ADMIN)
// =============================================================================

/**
 * Retry a failed webhook delivery.
 */
export async function retryWebhookAction(
  webhookLogId: string,
): Promise<ActionResult<{ newStatus: string }>> {
  const t = await getTranslations("Admin.serverActions");
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return { success: false, error: adminCheck.error };
    }

    const {
      getWebhookLogById,
      resetWebhookForRetry,
      markWebhookSuccess,
      markWebhookFailed,
    } = await import("@/lib/webhooks/logs");

    const webhookLog = await getWebhookLogById(webhookLogId);
    if (!webhookLog) {
      return { success: false, error: t("webhookNotFound") };
    }

    if (webhookLog.status !== "failed") {
      return { success: false, error: t("retryFailedOnly") };
    }

    const providerType = normalizeProviderType(webhookLog.provider);
    if (!providerType) {
      await markWebhookFailed(
        webhookLogId,
        t("unknownProvider", { provider: webhookLog.provider }),
      );
      return { success: true, data: { newStatus: "failed" } };
    }

    await resetWebhookForRetry(webhookLogId);

    const startTime = Date.now();
    const { getPaymentProviderByType } = await import("@/lib/payments");
    const provider = await getPaymentProviderByType(providerType);
    const signature = extractSignature(webhookLog.headers, webhookLog.provider);

    const result = await provider.handleWebhook(
      webhookLog.payload || "{}",
      signature,
    );

    if (result.success) {
      await markWebhookSuccess(webhookLogId, Date.now() - startTime);
      return { success: true, data: { newStatus: "success" } };
    }

    await markWebhookFailed(webhookLogId, result.error || t("retryError"));
    return { success: true, data: { newStatus: "failed" } };
  } catch (error) {
    console.error("[retryWebhookAction] Error:", error);
    return { success: false, error: t("retryWebhookError") };
  }
}
