/**
 * =============================================================================
 * oRPC — HEALTH ROUTER
 * =============================================================================
 *
 * Wraps the existing health check logic as an oRPC procedure.
 * =============================================================================
 */

import { z } from "zod";
import { publicProcedure } from "../server";
import { db } from "@/lib/db";
import { sql } from "drizzle-orm";

// -----------------------------------------------------------------------------
// SCHEMAS
// -----------------------------------------------------------------------------

const DependencyStatusSchema = z.object({
  status: z.enum(["healthy", "degraded", "unhealthy"]),
  latencyMs: z.number().optional(),
  message: z.string().optional(),
});

const HealthResponseSchema = z.object({
  status: z.enum(["healthy", "degraded", "unhealthy"]),
  timestamp: z.string(),
  version: z.string(),
  uptime: z.number(),
  dependencies: z.object({
    database: DependencyStatusSchema,
    redis: DependencyStatusSchema,
    paymentProvider: DependencyStatusSchema,
    qstash: DependencyStatusSchema,
  }),
});

type DependencyStatus = z.infer<typeof DependencyStatusSchema>;

// -----------------------------------------------------------------------------
// DEPENDENCY CHECKS (reused from app/api/health/route.ts)
// -----------------------------------------------------------------------------

const serverStartTime = Date.now();

async function checkDatabase(): Promise<DependencyStatus> {
  const start = Date.now();
  try {
    await db.execute(sql`SELECT 1`);
    return { status: "healthy", latencyMs: Date.now() - start };
  } catch (error) {
    return {
      status: "unhealthy",
      latencyMs: Date.now() - start,
      message: error instanceof Error ? error.message : "Database unreachable",
    };
  }
}

async function checkRedis(): Promise<DependencyStatus> {
  const start = Date.now();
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
    const res = await fetch(`${process.env.UPSTASH_REDIS_REST_URL}/ping`, {
      headers: {
        Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
      },
    });
    return res.ok
      ? { status: "healthy", latencyMs: Date.now() - start }
      : {
          status: "degraded",
          latencyMs: Date.now() - start,
          message: `Redis returned ${res.status}`,
        };
  } catch (error) {
    return {
      status: "degraded",
      latencyMs: Date.now() - start,
      message: error instanceof Error ? error.message : "Redis unreachable",
    };
  }
}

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
  return { status: "healthy", message: `Provider: ${provider}` };
}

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
  return { status: "healthy" };
}

// -----------------------------------------------------------------------------
// PROCEDURE
// -----------------------------------------------------------------------------

/**
 * Get.
 */
export const get = publicProcedure
  .output(HealthResponseSchema)
  .handler(async () => {
    const [database, redis, paymentProvider, qstash] = await Promise.all([
      checkDatabase(),
      checkRedis(),
      checkPaymentProvider(),
      checkQStash(),
    ]);

    const dependencies = { database, redis, paymentProvider, qstash };
    const statuses = Object.values(dependencies).map((d) => d.status);
    let overallStatus: "healthy" | "degraded" | "unhealthy" = "healthy";
    if (statuses.includes("unhealthy")) overallStatus = "unhealthy";
    else if (statuses.includes("degraded")) overallStatus = "degraded";

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || "1.0.0",
      uptime: Math.floor((Date.now() - serverStartTime) / 1000),
      dependencies,
    };
  });

// -----------------------------------------------------------------------------
// ROUTER
// -----------------------------------------------------------------------------

/**
 * Health Router.
 */
export const healthRouter = { get };
