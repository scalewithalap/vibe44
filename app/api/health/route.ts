/**
 * =============================================================================
 * HEALTH CHECK API
 * =============================================================================
 *
 * Public liveness/readiness endpoint. It intentionally returns only the
 * aggregate status so unauthenticated callers cannot enumerate dependencies,
 * provider names, missing environment variables, or operational error detail.
 *
 * Detailed dependency state is available through authenticated admin surfaces
 * that call `getSystemHealth()` directly.
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { getSystemHealth, type HealthStatus } from "@/lib/system/health";

export const dynamic = "force-dynamic";

interface PublicHealthResponse {
  status: HealthStatus;
  timestamp: string;
  version: string;
  uptime: number;
}

/**
 * GET /api/health
 *
 * Returns 200 for healthy/degraded service and 503 for unhealthy service.
 */
export async function GET() {
  const health = await getSystemHealth();
  const response: PublicHealthResponse = {
    status: health.status,
    timestamp: health.timestamp,
    version: health.version,
    uptime: health.uptime,
  };

  const httpStatus = health.status === "unhealthy" ? 503 : 200;

  return NextResponse.json(response, { status: httpStatus });
}
