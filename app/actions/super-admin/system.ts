"use server";

import { log } from "@/lib/system/logger";

/**
 * Admin — System Health & Usage
 * Server actions for system monitoring and usage management.
 */

import { logActivity } from "@/lib/activity";
import { getTranslations } from "next-intl/server";
import { config } from "@/lib/config";
import type { ActionResult } from "@/lib/types/action-result";
import { requireAdmin } from "./_shared";
import {
  getBackgroundJobsProviderType,
  isBackgroundJobsEnabled,
} from "@/lib/jobs/config";

/** QStash API endpoint for message publishing. */
const QSTASH_PUBLISH_URL = "https://qstash.upstash.io/v2/publish";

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
      backgroundJobs: { status: string; message?: string };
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
    log.error("[getSystemHealthAction] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchHealthError") };
  }
}

// =============================================================================
// TRIGGER USAGE RESET (ADMIN)
// =============================================================================

/**
 * Manually trigger credit usage reset via the active background jobs provider.
 * Supports QStash (HTTP publish) and Trigger.dev (direct handler call).
 * Useful for testing or emergency resets.
 */
export async function triggerUsageResetAction(): Promise<
  ActionResult<{ messageId: string }>
> {
  const t = await getTranslations("SuperAdmin.serverActions");
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    const provider = getBackgroundJobsProviderType();

    // Check if background jobs are configured
    if (!isBackgroundJobsEnabled()) {
      return {
        success: false,
        error: t("qstashNotConfigured"),
      };
    }

    if (provider === "qstash") {
      // Publish message to QStash
      const response = await fetch(QSTASH_PUBLISH_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.QSTASH_TOKEN}`,
          "Content-Type": "application/json",
          "Upstash-Forward-Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: `${config.app.url}/api/qstash`,
          body: JSON.stringify({ type: "reset-usage" }),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        log.error("[triggerUsageResetAction] QStash error:", errorText);
        return {
          success: false,
          error: t("qstashError", { status: response.status }),
        };
      }

      const result = await response.json();

      await logActivity({
        userId: adminCheck.userId,
        action: "usage_reset_triggered",
        description: "Manually triggered credit usage reset via QStash",
        metadata: { messageId: result.messageId, provider },
      });

      return { success: true, data: { messageId: result.messageId } };
    }

    // For Trigger.dev: directly call the shared handler
    const { handleResetUsage } = await import("@/lib/jobs/handlers/reset-usage");
    const result = await handleResetUsage({ type: "reset-usage" });

    await logActivity({
      userId: adminCheck.userId,
      action: "usage_reset_triggered",
      description: "Manually triggered credit usage reset via Trigger.dev",
      metadata: { result: result.message, provider },
    });

    return {
      success: true,
      data: { messageId: `direct-${Date.now()}` },
    };
  } catch (error) {
    log.error("[triggerUsageResetAction] Error:", error);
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
    log.error("[getApiUsageStatsAction] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchApiStatsError") };
  }
}
