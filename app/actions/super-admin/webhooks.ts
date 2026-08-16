"use server";

import { log } from "@/lib/system/logger";

/**
 * Admin — Webhook Management
 * Server actions for monitoring and retrying webhook deliveries.
 */

import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/types/action-result";
import { requireAdmin } from "./_shared";

// =============================================================================
// CONSTANTS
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

// =============================================================================
// HELPERS
// =============================================================================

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
    log.error("[getWebhookLogsAction] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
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
    log.error("[getWebhookStatsAction] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchWebhookStatsError") };
  }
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
  const t = await getTranslations("SuperAdmin.serverActions");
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
    log.error("[retryWebhookAction] Error:", error);
    return { success: false, error: t("retryWebhookError") };
  }
}
