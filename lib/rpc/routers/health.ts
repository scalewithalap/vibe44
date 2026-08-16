/**
 * =============================================================================
 * oRPC - HEALTH ROUTER
 * =============================================================================
 *
 * Public health output matches /api/health and intentionally hides dependency
 * detail. Full dependency readiness is restricted to super-admin callers.
 * =============================================================================
 */

import { z } from "zod";
import { superAdminProcedure, publicProcedure } from "../server";
import { getSystemHealth } from "@/lib/system/health";

// -----------------------------------------------------------------------------
// SCHEMAS
// -----------------------------------------------------------------------------

const PublicHealthResponseSchema = z.object({
  status: z.enum(["healthy", "degraded", "unhealthy"]),
  timestamp: z.string(),
  version: z.string(),
  uptime: z.number(),
});

const DependencyStatusSchema = z.object({
  status: z.enum(["healthy", "degraded", "unhealthy"]),
  latencyMs: z.number().optional(),
  message: z.string().optional(),
});

const DetailedHealthResponseSchema = PublicHealthResponseSchema.extend({
  dependencies: z.object({
    database: DependencyStatusSchema,
    redis: DependencyStatusSchema,
    paymentProvider: DependencyStatusSchema,
    backgroundJobs: DependencyStatusSchema,
  }),
});

// -----------------------------------------------------------------------------
// PROCEDURES
// -----------------------------------------------------------------------------

export const get = publicProcedure
  .output(PublicHealthResponseSchema)
  .handler(async () => {
    const { dependencies: _dependencies, ...publicHealth } =
      await getSystemHealth();
    void _dependencies;
    return publicHealth;
  });

export const details = superAdminProcedure
  .output(DetailedHealthResponseSchema)
  .handler(async () => getSystemHealth());

// -----------------------------------------------------------------------------
// ROUTER
// -----------------------------------------------------------------------------

export const healthRouter = { get, details };
