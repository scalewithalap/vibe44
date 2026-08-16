"use server";

import { log } from "@/lib/system/logger";

/**
 * Admin — User Management
 * Server actions for managing users from the admin panel.
 */

import { db } from "@/lib/db";
import { profiles, orgMembers, organizations } from "@/lib/db/schema";
import { eq, and, gt, lt, or, desc, inArray, sql } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/types/action-result";
import { requireAdmin } from "./_shared";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { performAccountDeletion } from "@/lib/services/account-deletion";
import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/config/cache";

// =============================================================================
// LIST USERS (ADMIN)
// =============================================================================

export interface AdminUser {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  subscriptionTier: string | null;
  role: string | null;
  orgRole: string | null;
  createdAt: string | null;
}

const userIdSchema = z.uuid();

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
    users: AdminUser[];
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
        role: profiles.role,
        createdAt: profiles.createdAt,
      })
      .from(profiles)
      .where(undefined)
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
            role: profiles.role,
            createdAt: profiles.createdAt,
          })
          .from(profiles)
          .where(
            or(
              lt(profiles.createdAt, cursorUser.createdAt),
              and(
                eq(profiles.createdAt, cursorUser.createdAt),
                gt(profiles.id, cursor),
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

    // Fetch auth metadata to resolve avatar URLs from OAuth providers
    const supabaseAdmin = getSupabaseAdmin();
    const userIds = resultUsers.map((u) => u.id);
    const authAvatarMap = new Map<string, string>();

    // Batch-fetch auth users for avatar fallback
    const authPromises = userIds.map((id) =>
      supabaseAdmin.auth.admin.getUserById(id),
    );
    const authResults = await Promise.allSettled(authPromises);
    authResults.forEach((result) => {
      if (result.status === "fulfilled" && result.value.data.user) {
        const authUser = result.value.data.user;
        const metaAvatar =
          (authUser.user_metadata?.avatar_url as string) ||
          (authUser.user_metadata?.picture as string) ||
          "";
        if (metaAvatar) {
          authAvatarMap.set(authUser.id, metaAvatar);
        }
      }
    });

    return {
      success: true,
      data: {
        users: await enrichUsersWithOrgRoles(
          resultUsers.map((u) => ({
            ...u,
            avatarUrl: u.avatarUrl || authAvatarMap.get(u.id) || null,
            createdAt: u.createdAt?.toISOString() ?? null,
          })),
        ),
        nextCursor,
        hasMore,
      },
    };
  } catch (error) {
    log.error("[getUsers] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchUsersError") };
  }
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Enriches user records with their highest organization role.
 * Priority: owner > admin > member > null (solo user).
 */
export async function enrichUsersWithOrgRoles<
  T extends { id: string; role: string | null },
>(users: T[]): Promise<(T & { orgRole: string | null })[]> {
  const userIds = users.map((u) => u.id);
  if (userIds.length === 0) return users.map((u) => ({ ...u, orgRole: null }));

  // 1. Fetch org memberships for these users
  const memberships = await db
    .select({
      userId: orgMembers.userId,
      role: sql<string>`
        CASE MAX(CASE WHEN ${orgMembers.role} = 'admin' THEN 2 WHEN ${orgMembers.role} = 'member' THEN 1 ELSE 0 END)
          WHEN 2 THEN 'admin'
          WHEN 1 THEN 'member'
          ELSE NULL
        END
      `.as("role"),
    })
    .from(orgMembers)
    .where(inArray(orgMembers.userId, userIds))
    .groupBy(orgMembers.userId);

  // 2. Fetch org ownership for these users
  const ownerships = await db
    .select({ ownerId: organizations.ownerId })
    .from(organizations)
    .where(inArray(organizations.ownerId, userIds));

  const ownerSet = new Set(ownerships.map((o) => o.ownerId));

  // Build highest org role map: owner > admin > member
  const orgRoleMap = new Map<string, string>();

  for (const m of memberships) {
    if (m.role) {
      orgRoleMap.set(m.userId, m.role);
    }
  }

  // Owner overrides any member/admin role
  for (const uid of ownerSet) {
    orgRoleMap.set(uid, "owner");
  }

  return users.map((u) => ({
    ...u,
    orgRole: u.role === "super-admin" ? null : (orgRoleMap.get(u.id) ?? null),
  }));
}

// =============================================================================
// DELETE USER (ADMIN)
// =============================================================================

/**
 * Permanently deletes a user from Supabase Auth and the profiles table.
 * This is irreversible.
 */
export async function deleteUserAction(userId: string): Promise<ActionResult> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    const parsedUserId = userIdSchema.safeParse(userId);
    if (!parsedUserId.success) {
      const t = await getTranslations("SuperAdmin.serverActions");
      return { success: false, error: t("invalidRequest") };
    }

    // Prevent self-deletion
    if (adminCheck.userId === parsedUserId.data) {
      const t = await getTranslations("SuperAdmin.serverActions");
      return { success: false, error: t("cannotDeleteSelf") };
    }

    // Get user profile to get email before deletion (required for deletion service)
    const [userProfile] = await db
      .select({ email: profiles.email })
      .from(profiles)
      .where(eq(profiles.id, parsedUserId.data))
      .limit(1);

    if (!userProfile) {
      const t = await getTranslations("SuperAdmin.serverActions");
      return { success: false, error: t("deleteUserError") };
    }

    // Use the shared deletion service to ensure all related data is cleaned up
    // (subscriptions, avatars, audit logs, waitlist, auth user, profile)
    const result = await performAccountDeletion(
      parsedUserId.data,
      userProfile.email,
    );

    if (!result.success) {
      const t = await getTranslations("SuperAdmin.serverActions");
      return { success: false, error: t("deleteUserError") };
    }

    revalidatePath("/super-admin/users");
    revalidateTag(CACHE_TAGS.user, "max");
    revalidateTag(CACHE_TAGS.dashboard, "max");

    return { success: true };
  } catch (error) {
    log.error("[deleteUserAction] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("deleteUserError") };
  }
}
