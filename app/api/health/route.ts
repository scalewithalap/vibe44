/**
 * =============================================================================
 * HEALTH CHECK API
 * =============================================================================
 *
 * Production-ready health check endpoint for monitoring and debugging.
 * Returns status of all critical dependencies (DB, Redis, Payment, QStash).
 *
 * ENDPOINTS:
 * - GET /api/health - Full health check with dependency status
 *
 * USAGE:
 * - Uptime monitoring (Pingdom, UptimeRobot, etc.)
 * - Kubernetes liveness/readiness probes
 * - CI/CD deployment validation
 *
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

// =============================================================================
// TYPES
// =============================================================================

interface DependencyStatus {
  status: "healthy" | "degraded" | "unhealthy";
  latencyMs?: number;
  message?: string;
}

interface HealthResponse {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  version: string;
  uptime: number;
  dependencies: {
    database: DependencyStatus;
    redis: DependencyStatus;
    paymentProvider: DependencyStatus;
    qstash: DependencyStatus;
  };
}

// =============================================================================
// DEPENDENCY CHECKS
// =============================================================================

/**
 * Check database connectivity.
 */
async function checkDatabase(): Promise<DependencyStatus> {
  const start = Date.now();
  try {
    await db.execute(sql`SELECT 1`);
    return {
      status: "healthy",
      latencyMs: Date.now() - start,
    };
  } catch (error) {
    return {
      status: "unhealthy",
      latencyMs: Date.now() - start,
      message: error instanceof Error ? error.message : "Database unreachable",
    };
  }
}

/**
 * Check Redis connectivity (via Upstash).
 */
async function checkRedis(): Promise<DependencyStatus> {
  const start = Date.now();

  // Check if Redis is configured
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return {
      status: "degraded",
      message: "Redis not configured (rate limiting disabled)",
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
    return {
      status: "degraded",
      latencyMs: Date.now() - start,
      message: error instanceof Error ? error.message : "Redis unreachable",
    };
  }
}

/**
 * Check payment provider configuration.
 * Doesn't make API calls to avoid rate limits.
 */
async function checkPaymentProvider(): Promise<DependencyStatus> {
  const provider = process.env.PAYMENT_PROVIDER || "stripe";

  const requiredEnvVars: Record<string, string[]> = {
    stripe: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"],
    polar: ["POLAR_ACCESS_TOKEN", "POLAR_WEBHOOK_SECRET"],
    "lemon-squeezy": ["LEMON_SQUEEZY_API_KEY", "LEMON_SQUEEZY_WEBHOOK_SECRET"],
  };

  const vars = requiredEnvVars[provider] || requiredEnvVars.stripe;
  const missing = vars.filter((v) => !process.env[v]);

  if (missing.length > 0) {
    return {
      status: "unhealthy",
      message: `Missing env vars: ${missing.join(", ")}`,
    };
  }

  return {
    status: "healthy",
    message: `Provider: ${provider}`,
  };
}

/**
 * Check QStash configuration.
 */
async function checkQStash(): Promise<DependencyStatus> {
  if (!process.env.QSTASH_TOKEN) {
    return {
      status: "degraded",
      message: "QStash not configured (cron jobs disabled)",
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
  };
}

// =============================================================================
// ROUTE HANDLER
// =============================================================================

// Track server start time for uptime calculation
const serverStartTime = Date.now();

/**
 * GET /api/health
 *
 * Returns health status of all dependencies.
 * Returns 200 if all healthy, 503 if any unhealthy.
 */
export async function GET() {
  // Run all checks in parallel
  const [database, redis, paymentProvider, qstash] = await Promise.all([
    checkDatabase(),
    checkRedis(),
    checkPaymentProvider(),
    checkQStash(),
  ]);

  const dependencies = { database, redis, paymentProvider, qstash };

  // Determine overall status
  const statuses = Object.values(dependencies).map((d) => d.status);
  let overallStatus: "healthy" | "degraded" | "unhealthy" = "healthy";

  if (statuses.includes("unhealthy")) {
    overallStatus = "unhealthy";
  } else if (statuses.includes("degraded")) {
    overallStatus = "degraded";
  }

  const response: HealthResponse = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || "1.0.0",
    uptime: Math.floor((Date.now() - serverStartTime) / 1000),
    dependencies,
  };

  // Return 503 if unhealthy (for load balancers)
  const httpStatus = overallStatus === "unhealthy" ? 503 : 200;

  return NextResponse.json(response, { status: httpStatus });
}
