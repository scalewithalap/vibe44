/**
 * =============================================================================
 * oRPC — SUPER-ADMIN ROUTER
 * =============================================================================
 *
 * Super-Admin-only procedures (user listing, etc).
 * =============================================================================
 */

import { z } from "zod";
import { superAdminProcedure } from "../server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { desc, count } from "drizzle-orm";

// -----------------------------------------------------------------------------
// SCHEMAS
// -----------------------------------------------------------------------------

const ListUsersInputSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

// -----------------------------------------------------------------------------
// PROCEDURES
// -----------------------------------------------------------------------------

/**
 * List Users.
 */
export const listUsers = superAdminProcedure
  .input(ListUsersInputSchema)
  .handler(async ({ input }) => {
    const { page, limit } = input;
    const offset = (page - 1) * limit;

    const [users, [totalRow]] = await Promise.all([
      db
        .select({
          id: profiles.id,
          email: profiles.email,
          fullName: profiles.fullName,
          avatarUrl: profiles.avatarUrl,
          subscriptionTier: profiles.subscriptionTier,
          role: profiles.role,
          createdAt: profiles.createdAt,
        })
        .from(profiles)
        .orderBy(desc(profiles.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ count: count() }).from(profiles),
    ]);

    return {
      users,
      total: totalRow?.count ?? 0,
      page,
      limit,
    };
  });

// -----------------------------------------------------------------------------
// ROUTER
// -----------------------------------------------------------------------------

/**
 * Admin Router.
 */
export const superAdminRouter = {
  listUsers,
};
