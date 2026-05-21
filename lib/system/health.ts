/**
 * =============================================================================
 * SYSTEM HEALTH CHECK LIBRARY
 * =============================================================================
 *
 * Shared health check utilities for monitoring system dependencies.
 * Used by both the /api/health endpoint and Admin Dashboard UI.
 *
 * USAGE:
 * ```ts
 * import { getSystemHealth } from "@/lib/system/health";
 * const health = await getSystemHealth();
 * ```
 *
 * =============================================================================
 */

import { db } from "@/lib/db";
import { sql } from "drizzle-orm";
import { getPaymentProviderReadiness } from "@/lib/payments/readiness";
import { getBackgroundJobsProviderType } from "@/lib/jobs/config";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Health Status type definition.
 */
export type HealthStatus = "healthy" | "degraded" | "unhealthy";

/**
 * Dependency Status interface definition.
 */
export interface DependencyStatus {
  status: HealthStatus;
  latencyMs?: number;
  message?: string;
}

/**
 * System Health interface definition.
 */
export interface SystemHealth {
  status: HealthStatus;
  timestamp: string;
  version: string;
  uptime: number;
  dependencies: {
    database: DependencyStatus;
    redis: DependencyStatus;
    paymentProvider: DependencyStatus;
    backgroundJobs: DependencyStatus;
  };
}

// Track server start time for uptime calculation
const serverStartTime = Date.now();

// In-memory cache for health check results (prevents DoS via repeated calls)
let cachedHealth: { data: SystemHealth; expiresAt: number } | null = null;
const HEALTH_CACHE_TTL_MS = 30_000; // 30 seconds

// =============================================================================
// DEPENDENCY CHECKS
// =============================================================================

/**
 * Check database connectivity.
 */
export async function checkDatabase(): Promise<DependencyStatus> {
  const start = Date.now();
  try {
    await db.execute(sql`SELECT 1`);
    return {
      status: "healthy",
      latencyMs: Date.now() - start,
    };
  } catch (error) {
    void error;
    return {
      status: "unhealthy",
      latencyMs: Date.now() - start,
      message: "Database unreachable",
    };
  }
}

/**
 * Check Redis connectivity (via Upstash).
 */
export async function checkRedis(): Promise<DependencyStatus> {
  const start = Date.now();

  // Check if Redis is configured
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return {
      status: "unhealthy",
      message: "Redis not configured",
    };
  }

  try {
    const response = await fetch(`${process.env.UPSTASH_REDIS_REST_URL}/ping`, {
      headers: {
        Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
      },
    });

    if (response.ok) {
      return {
        status: "healthy",
        latencyMs: Date.now() - start,
      };
    }

    return {
      status: "degraded",
      latencyMs: Date.now() - start,
      message: `Redis returned ${response.status}`,
    };
  } catch (error) {
    void error;
    return {
      status: "degraded",
      latencyMs: Date.now() - start,
      message: "Redis unreachable",
    };
  }
}

/**
 * Check payment provider configuration.
 * Doesn't make API calls to avoid rate limits.
 */
export async function checkPaymentProvider(): Promise<DependencyStatus> {
  const readiness = getPaymentProviderReadiness();

  if (readiness.missingEnvVars.length > 0) {
    return {
      status: "unhealthy",
      message: `Missing env vars: ${readiness.missingEnvVars.join(", ")}`,
    };
  }

  return {
    status: "healthy",
    message: `Provider: ${readiness.provider}`,
  };
}

/**
 * Check background jobs provider configuration.
 * Checks the active provider (QStash or Trigger.dev) based on BACKGROUND_JOBS_PROVIDER.
 */
export async function checkBackgroundJobs(): Promise<DependencyStatus> {
  const provider = getBackgroundJobsProviderType();

  if (provider === "qstash") {
    if (!process.env.QSTASH_TOKEN) {
      return {
        status: "degraded",
        message: "QStash not configured (background jobs disabled)",
      };
    }

    if (
      !process.env.QSTASH_CURRENT_SIGNING_KEY ||
      !process.env.QSTASH_NEXT_SIGNING_KEY
    ) {
      return {
        status: "degraded",
        message: "QStash signing keys not configured",
      };
    }

    return {
      status: "healthy",
      message: "Provider: QStash",
    };
  }

  if (provider === "trigger") {
    if (!process.env.TRIGGER_SECRET_KEY) {
      return {
        status: "degraded",
        message: "Trigger.dev not configured (background jobs disabled)",
      };
    }

    return {
      status: "healthy",
      message: "Provider: Trigger.dev",
    };
  }

  return {
    status: "degraded",
    message: `Unknown background jobs provider: ${provider}`,
  };
}

// =============================================================================
// MAIN FUNCTION
// =============================================================================

/**
 * Get complete system health status.
 * Runs all dependency checks in parallel for performance.
 * Results are cached for 30s to prevent resource exhaustion.
 */
export async function getSystemHealth(): Promise<SystemHealth> {
  // Return cached result if still valid
  if (cachedHealth && Date.now() < cachedHealth.expiresAt) {
    return cachedHealth.data;
  }

  // Run all checks in parallel
  const [database, redis, paymentProvider, backgroundJobs] = await Promise.all([
    checkDatabase(),
    checkRedis(),
    checkPaymentProvider(),
    checkBackgroundJobs(),
  ]);

  const dependencies = { database, redis, paymentProvider, backgroundJobs };

  // Determine overall status
  const statuses = Object.values(dependencies).map((d) => d.status);
  let overallStatus: HealthStatus = "healthy";

  if (statuses.includes("unhealthy")) {
    overallStatus = "unhealthy";
  } else if (statuses.includes("degraded")) {
    overallStatus = "degraded";
  }

  const result: SystemHealth = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || "1.0.0",
    uptime: Math.floor((Date.now() - serverStartTime) / 1000),
    dependencies,
  };

  // Cache the result
  cachedHealth = { data: result, expiresAt: Date.now() + HEALTH_CACHE_TTL_MS };

  return result;
}

/**
 * Get uptime in human-readable format.
 */
export function getUptimeFormatted(): string {
  const seconds = Math.floor((Date.now() - serverStartTime) / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  parts.push(`${secs}s`);

  return parts.join(" ");
}
