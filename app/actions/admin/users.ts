"use server";

/**
 * Admin — User Management
 * Server actions for managing users from the admin panel.
 */

import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq, and, gt, lt, or, desc } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/types/action-result";
import { requireAdmin } from "./_shared";

// =============================================================================
// LIST USERS (ADMIN)
// =============================================================================

/**
 * List users for admin with cursor-based pagination.
 * @param cursor - Optional cursor (user ID) to start after
 * @param limit - Number of users per page (default 50, max 100)
 */
export async function getUsers(
  cursor?: string,
  limit: number = 50,
): Promise<
  ActionResult<{
    users: Array<{
      id: string;
      email: string;
      fullName: string | null;
      avatarUrl: string | null;
      subscriptionTier: string | null;
      createdAt: string | null;
    }>;
    nextCursor: string | null;
    hasMore: boolean;
  }>
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    // Clamp limit to reasonable bounds
    const pageSize = Math.min(Math.max(1, limit), 100);

    // Build query with optional cursor
    let query = db
      .select({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        avatarUrl: profiles.avatarUrl,
        subscriptionTier: profiles.subscriptionTier,
        createdAt: profiles.createdAt,
      })
      .from(profiles)
      .where(eq(profiles.role, "user"))
      .orderBy(desc(profiles.createdAt), profiles.id)
      .limit(pageSize + 1); // Fetch one extra to check if there's more

    // Apply cursor if provided (cursor is user ID)
    if (cursor) {
      const [cursorUser] = await db
        .select({ createdAt: profiles.createdAt })
        .from(profiles)
        .where(eq(profiles.id, cursor))
        .limit(1);

      if (cursorUser?.createdAt) {
        query = db
          .select({
            id: profiles.id,
            email: profiles.email,
            fullName: profiles.fullName,
            avatarUrl: profiles.avatarUrl,
            subscriptionTier: profiles.subscriptionTier,
            createdAt: profiles.createdAt,
          })
          .from(profiles)
          .where(
            and(
              eq(profiles.role, "user"),
              or(
                lt(profiles.createdAt, cursorUser.createdAt),
                and(
                  eq(profiles.createdAt, cursorUser.createdAt),
                  gt(profiles.id, cursor),
                ),
              ),
            ),
          )
          .orderBy(desc(profiles.createdAt), profiles.id)
          .limit(pageSize + 1);
      }
    }

    const users = await query;

    // Check if there are more results
    const hasMore = users.length > pageSize;
    const resultUsers = hasMore ? users.slice(0, pageSize) : users;
    const nextCursor = hasMore ? resultUsers[resultUsers.length - 1]?.id : null;

    return {
      success: true,
      data: {
        users: resultUsers.map((u) => ({
          ...u,
          createdAt: u.createdAt?.toISOString() ?? null,
        })),
        nextCursor,
        hasMore,
      },
    };
  } catch (error) {
    console.error("[getUsers] Error:", error);
    const t = await getTranslations("Admin.serverActions");
    return { success: false, error: t("fetchUsersError") };
  }
}
