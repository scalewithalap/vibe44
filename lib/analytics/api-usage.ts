/**
 * =============================================================================
 * API USAGE ANALYTICS SERVICE
 * =============================================================================
 *
 * Tracks and queries API usage metrics for the analytics dashboard.
 *
 * Features:
 * - Log API requests with timing and status
 * - Query usage stats by time range, endpoint, user
 * - Aggregate metrics for dashboard charts
 *
 * =============================================================================
 */

import { db } from "@/lib/db";
import { apiUsageLogs, type NewApiUsageLog } from "@/lib/db/schema";
import { log } from "@/lib/system/logger";
import { eq, sql, desc, and, gte, lte, count } from "drizzle-orm";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Api Usage Stats interface definition.
 */
export interface ApiUsageStats {
  totalRequests: number;
  successRate: number;
  avgResponseTime: number;
  errorCount: number;
  requestsByEndpoint: { endpoint: string; count: number }[];
  requestsByMethod: { method: string; count: number }[];
  requestsByDay: { date: string; count: number }[];
  topUsers: { userId: string; count: number }[];
}

/**
 * Usage Log Params interface definition.
 */
export interface UsageLogParams {
  userId?: string;
  apiKeyId?: string;
  endpoint: string;
  method: string;
  statusCode?: number;
  responseTimeMs?: number;
  requestSize?: number;
  responseSize?: number;
  ipAddress?: string;
  userAgent?: string;
  errorMessage?: string;
}

// =============================================================================
// LOG API USAGE
// =============================================================================

/**
 * Log an API request for analytics tracking.
 */
export async function logApiUsage(params: UsageLogParams): Promise<void> {
  try {
    const logEntry: NewApiUsageLog = {
      userId: params.userId || null,
      apiKeyId: params.apiKeyId || null,
      endpoint: params.endpoint,
      method: params.method,
      statusCode: params.statusCode,
      responseTimeMs: params.responseTimeMs,
      requestSize: params.requestSize,
      responseSize: params.responseSize,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      errorMessage: params.errorMessage,
    };

    await db.insert(apiUsageLogs).values(logEntry);
  } catch (error) {
    log.error("[ApiUsage] Failed to log usage:", error);
    // Non-critical - don't throw
  }
}

// =============================================================================
// QUERY USAGE STATS
// =============================================================================

/**
 * Get aggregated API usage statistics.
 */
export async function getApiUsageStats(options?: {
  startDate?: Date;
  endDate?: Date;
  userId?: string;
}): Promise<ApiUsageStats> {
  const { startDate, endDate, userId } = options || {};

  // Build conditions
  const conditions = [];
  if (startDate) {
    conditions.push(gte(apiUsageLogs.createdAt, startDate));
  }
  if (endDate) {
    conditions.push(lte(apiUsageLogs.createdAt, endDate));
  }
  if (userId) {
    conditions.push(eq(apiUsageLogs.userId, userId));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  // Execute all independent aggregation queries in parallel for reduced latency
  const [
    totalsResult,
    requestsByEndpoint,
    requestsByMethod,
    requestsByDay,
    topUsers,
  ] = await Promise.all([
    // Total requests and success rate
    db
      .select({
        total: count(),
        successCount: sql<number>`COUNT(*) FILTER (WHERE ${apiUsageLogs.statusCode} >= 200 AND ${apiUsageLogs.statusCode} < 400)`,
        errorCount: sql<number>`COUNT(*) FILTER (WHERE ${apiUsageLogs.statusCode} >= 400 OR ${apiUsageLogs.statusCode} IS NULL)`,
        avgResponseTime: sql<number>`COALESCE(AVG(${apiUsageLogs.responseTimeMs}), 0)`,
      })
      .from(apiUsageLogs)
      .where(whereClause),

    // Requests by endpoint
    db
      .select({
        endpoint: apiUsageLogs.endpoint,
        count: count(),
      })
      .from(apiUsageLogs)
      .where(whereClause)
      .groupBy(apiUsageLogs.endpoint)
      .orderBy(desc(count()))
      .limit(10),

    // Requests by method
    db
      .select({
        method: apiUsageLogs.method,
        count: count(),
      })
      .from(apiUsageLogs)
      .where(whereClause)
      .groupBy(apiUsageLogs.method)
      .orderBy(desc(count())),

    // Requests by day
    db
      .select({
        date: sql<string>`DATE(${apiUsageLogs.createdAt})::text`,
        count: count(),
      })
      .from(apiUsageLogs)
      .where(whereClause)
      .groupBy(sql`DATE(${apiUsageLogs.createdAt})`)
      .orderBy(sql`DATE(${apiUsageLogs.createdAt})`)
      .limit(30),

    // Top users
    db
      .select({
        userId: apiUsageLogs.userId,
        count: count(),
      })
      .from(apiUsageLogs)
      .where(whereClause)
      .groupBy(apiUsageLogs.userId)
      .orderBy(desc(count()))
      .limit(10),
  ]);

  const [totals] = totalsResult;

  const totalRequests = Number(totals?.total) || 0;
  const successCount = Number(totals?.successCount) || 0;

  return {
    totalRequests,
    successRate: totalRequests > 0 ? (successCount / totalRequests) * 100 : 0,
    avgResponseTime: Math.round(Number(totals?.avgResponseTime) || 0),
    errorCount: Number(totals?.errorCount) || 0,
    requestsByEndpoint: requestsByEndpoint.map((r) => ({
      endpoint: r.endpoint,
      count: Number(r.count),
    })),
    requestsByMethod: requestsByMethod.map((r) => ({
      method: r.method,
      count: Number(r.count),
    })),
    requestsByDay: requestsByDay.map((r) => ({
      date: r.date,
      count: Number(r.count),
    })),
    topUsers: topUsers
      .filter((r) => r.userId)
      .map((r) => ({
        userId: r.userId!,
        count: Number(r.count),
      })),
  };
}

/**
 * Get recent API usage logs for a user or globally.
 *
 * SECURITY: Explicit column selection excludes sensitive fields
 * (ipAddress, userAgent, errorMessage) from user-facing responses.
 */
export async function getRecentApiLogs(options?: {
  userId?: string;
  limit?: number;
}) {
  const { userId, limit = 50 } = options || {};

  const conditions = userId ? eq(apiUsageLogs.userId, userId) : undefined;

  return db
    .select({
      id: apiUsageLogs.id,
      userId: apiUsageLogs.userId,
      apiKeyId: apiUsageLogs.apiKeyId,
      endpoint: apiUsageLogs.endpoint,
      method: apiUsageLogs.method,
      statusCode: apiUsageLogs.statusCode,
      responseTimeMs: apiUsageLogs.responseTimeMs,
      requestSize: apiUsageLogs.requestSize,
      responseSize: apiUsageLogs.responseSize,
      createdAt: apiUsageLogs.createdAt,
    })
    .from(apiUsageLogs)
    .where(conditions)
    .orderBy(desc(apiUsageLogs.createdAt))
    .limit(limit);
}
