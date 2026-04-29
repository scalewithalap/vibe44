/**
 * =============================================================================
 * WEBHOOK LOGS SERVICE
 * =============================================================================
 *
 * Tracks webhook delivery attempts for monitoring and retry functionality.
 *
 * Features:
 * - Log incoming webhooks with payload and headers
 * - Track success/failure status
 * - Retry failed webhooks with exponential backoff
 * - Query logs for admin monitoring
 *
 * =============================================================================
 */

import { db } from "@/lib/db";
import {
  webhookLogs,
  type NewWebhookLog,
  type WebhookLogStatus,
} from "@/lib/db/schema";
import { eq, desc, and, lte, sql, count } from "drizzle-orm";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Webhook Log Params interface definition.
 */
export interface WebhookLogParams {
  provider: string;
  eventType: string;
  eventId?: string;
  payload?: string;
  headers?: Record<string, string>;
}

/**
 * Webhook Log Stats interface definition.
 */
export interface WebhookLogStats {
  totalWebhooks: number;
  successCount: number;
  failedCount: number;
  pendingCount: number;
  successRate: number;
  byProvider: { provider: string; count: number }[];
  byEventType: { eventType: string; count: number }[];
}

const WEBHOOK_LOG_LIST_PROJECTION = {
  id: webhookLogs.id,
  provider: webhookLogs.provider,
  eventType: webhookLogs.eventType,
  eventId: webhookLogs.eventId,
  status: webhookLogs.status,
  httpStatus: webhookLogs.httpStatus,
  errorMessage: webhookLogs.errorMessage,
  attempts: webhookLogs.attempts,
  maxAttempts: webhookLogs.maxAttempts,
  processingTimeMs: webhookLogs.processingTimeMs,
  createdAt: webhookLogs.createdAt,
  lastAttemptAt: webhookLogs.lastAttemptAt,
  nextRetryAt: webhookLogs.nextRetryAt,
};

const WEBHOOK_LOG_RETRY_PROJECTION = {
  ...WEBHOOK_LOG_LIST_PROJECTION,
  payload: webhookLogs.payload,
  headers: webhookLogs.headers,
  metadata: webhookLogs.metadata,
};

function clampWebhookLogLimit(limit: number): number {
  return Math.max(1, Math.min(limit, 100));
}

// =============================================================================
// LOG WEBHOOK DELIVERY
// =============================================================================

/**
 * Create a new webhook log entry when receiving a webhook.
 * Returns the log ID for later status updates.
 */
export async function logWebhookDelivery(
  params: WebhookLogParams,
): Promise<string> {
  const logEntry: NewWebhookLog = {
    provider: params.provider,
    eventType: params.eventType,
    eventId: params.eventId,
    payload: params.payload,
    headers: params.headers ? JSON.stringify(params.headers) : null,
    status: "processing",
    attempts: 1,
  };

  const [result] = await db.insert(webhookLogs).values(logEntry).returning();
  return result.id;
}

/**
 * Mark a webhook as successfully processed.
 */
export async function markWebhookSuccess(
  logId: string,
  processingTimeMs?: number,
): Promise<void> {
  await db
    .update(webhookLogs)
    .set({
      status: "success" as WebhookLogStatus,
      processingTimeMs,
      lastAttemptAt: new Date(),
    })
    .where(eq(webhookLogs.id, logId));
}

/**
 * Mark a webhook as failed with error details.
 * Schedules retry if under max attempts.
 */
export async function markWebhookFailed(
  logId: string,
  errorMessage: string,
  httpStatus?: number,
): Promise<void> {
  const [current] = await db
    .select({
      attempts: webhookLogs.attempts,
      maxAttempts: webhookLogs.maxAttempts,
    })
    .from(webhookLogs)
    .where(eq(webhookLogs.id, logId));

  const newAttempts = (current?.attempts ?? 0) + 1;
  const maxAttempts = current?.maxAttempts || 3;

  // Calculate next retry with exponential backoff (1min, 3min, 9min)
  const backoffMinutes = Math.pow(3, newAttempts - 1);
  const nextRetryAt =
    newAttempts <= maxAttempts
      ? new Date(Date.now() + backoffMinutes * 60 * 1000)
      : null;

  await db
    .update(webhookLogs)
    .set({
      status: "failed" as WebhookLogStatus,
      errorMessage,
      httpStatus,
      attempts: newAttempts,
      lastAttemptAt: new Date(),
      nextRetryAt,
    })
    .where(eq(webhookLogs.id, logId));
}

// =============================================================================
// RETRY LOGIC
// =============================================================================

/**
 * Get webhooks that are ready for retry.
 */
export async function getWebhooksToRetry(limit = 10) {
  return db
    .select(WEBHOOK_LOG_RETRY_PROJECTION)
    .from(webhookLogs)
    .where(
      and(
        eq(webhookLogs.status, "failed"),
        lte(webhookLogs.nextRetryAt, new Date()),
        sql`${webhookLogs.attempts} < ${webhookLogs.maxAttempts}`,
      ),
    )
    .orderBy(webhookLogs.nextRetryAt)
    .limit(clampWebhookLogLimit(limit));
}

/**
 * Reset a webhook for retry (marks as processing).
 */
export async function resetWebhookForRetry(logId: string): Promise<void> {
  await db
    .update(webhookLogs)
    .set({
      status: "processing" as WebhookLogStatus,
      lastAttemptAt: new Date(),
      nextRetryAt: null,
    })
    .where(eq(webhookLogs.id, logId));
}

// =============================================================================
// QUERY LOGS
// =============================================================================

/**
 * Get webhook logs with optional filters.
 */
export async function getWebhookLogs(options?: {
  provider?: string;
  status?: WebhookLogStatus;
  limit?: number;
}) {
  const { provider, status, limit = 50 } = options || {};

  const conditions = [];
  if (provider) conditions.push(eq(webhookLogs.provider, provider));
  if (status) conditions.push(eq(webhookLogs.status, status));

  return db
    .select(WEBHOOK_LOG_LIST_PROJECTION)
    .from(webhookLogs)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(webhookLogs.createdAt))
    .limit(clampWebhookLogLimit(limit));
}

/**
 * Get a single webhook log by ID.
 */
export async function getWebhookLogById(logId: string) {
  const [result] = await db
    .select(WEBHOOK_LOG_RETRY_PROJECTION)
    .from(webhookLogs)
    .where(eq(webhookLogs.id, logId));
  return result;
}

/**
 * Get webhook log statistics.
 */
export async function getWebhookStats(): Promise<WebhookLogStats> {
  // Execute independent queries in parallel for reduced latency
  const [totalsResult, byProvider, byEventType] = await Promise.all([
    // Totals and status counts
    db
      .select({
        total: count(),
        successCount: sql<number>`COUNT(*) FILTER (WHERE ${webhookLogs.status} = 'success')`,
        failedCount: sql<number>`COUNT(*) FILTER (WHERE ${webhookLogs.status} = 'failed')`,
        pendingCount: sql<number>`COUNT(*) FILTER (WHERE ${webhookLogs.status} = 'pending' OR ${webhookLogs.status} = 'processing')`,
      })
      .from(webhookLogs),

    // By provider
    db
      .select({
        provider: webhookLogs.provider,
        count: count(),
      })
      .from(webhookLogs)
      .groupBy(webhookLogs.provider)
      .orderBy(desc(count())),

    // By event type
    db
      .select({
        eventType: webhookLogs.eventType,
        count: count(),
      })
      .from(webhookLogs)
      .groupBy(webhookLogs.eventType)
      .orderBy(desc(count()))
      .limit(10),
  ]);

  const [totals] = totalsResult;

  const totalWebhooks = Number(totals?.total) || 0;
  const successCount = Number(totals?.successCount) || 0;

  return {
    totalWebhooks,
    successCount,
    failedCount: Number(totals?.failedCount) || 0,
    pendingCount: Number(totals?.pendingCount) || 0,
    successRate: totalWebhooks > 0 ? (successCount / totalWebhooks) * 100 : 0,
    byProvider: byProvider.map((r) => ({
      provider: r.provider,
      count: Number(r.count),
    })),
    byEventType: byEventType.map((r) => ({
      eventType: r.eventType,
      count: Number(r.count),
    })),
  };
}
