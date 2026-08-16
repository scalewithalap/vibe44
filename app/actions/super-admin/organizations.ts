"use server";

import { log } from "@/lib/system/logger";

/**
 * Admin — Organization Management
 * Server actions for managing organizations from the admin panel.
 */

import { db } from "@/lib/db";
import { profiles, organizations, orgMembers } from "@/lib/db/schema";
import { logActivity } from "@/lib/activity";
import { eq, and, gt, lt, or, desc, count, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/types/action-result";
import { requireAdmin } from "./_shared";

// =============================================================================
// LIST ORGANIZATIONS (ADMIN)
// =============================================================================

/**
 * List organizations for admin with owner info and member counts.
 * @param cursor - Optional cursor (org ID) to start after
 * @param limit - Number of orgs per page (default 50, max 100)
 */
export async function getOrganizations(
  cursor?: string,
  limit: number = 50,
): Promise<
  ActionResult<{
    organizations: Array<{
      id: string;
      name: string;
      slug: string;
      logoUrl: string | null;
      ownerName: string | null;
      ownerEmail: string | null;
      subscriptionTier: string | null;
      memberCount: number;
      seatCount: number | null;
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

    const pageSize = Math.min(Math.max(1, limit), 100);

    // Subquery for member count
    const memberCountSq = db
      .select({
        orgId: orgMembers.orgId,
        memberCount: count().as("member_count"),
      })
      .from(orgMembers)
      .groupBy(orgMembers.orgId)
      .as("member_counts");

    // Build cursor condition
    const cursorConditions = [];
    if (cursor) {
      const [cursorOrg] = await db
        .select({ createdAt: organizations.createdAt })
        .from(organizations)
        .where(eq(organizations.id, cursor))
        .limit(1);

      if (cursorOrg?.createdAt) {
        cursorConditions.push(
          or(
            lt(organizations.createdAt, cursorOrg.createdAt),
            and(
              eq(organizations.createdAt, cursorOrg.createdAt),
              gt(organizations.id, cursor),
            ),
          )!,
        );
      }
    }

    const whereClause =
      cursorConditions.length > 0 ? and(...cursorConditions) : undefined;

    const orgs = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        logoUrl: organizations.logoUrl,
        ownerName: profiles.fullName,
        ownerEmail: profiles.email,
        subscriptionTier: organizations.subscriptionTier,
        memberCount: sql<number>`coalesce(${memberCountSq.memberCount}, 0)`.as(
          "member_count_val",
        ),
        seatCount: organizations.seatCount,
        createdAt: organizations.createdAt,
      })
      .from(organizations)
      .leftJoin(profiles, eq(organizations.ownerId, profiles.id))
      .leftJoin(memberCountSq, eq(organizations.id, memberCountSq.orgId))
      .where(whereClause)
      .orderBy(desc(organizations.createdAt), organizations.id)
      .limit(pageSize + 1);

    const hasMore = orgs.length > pageSize;
    const resultOrgs = hasMore ? orgs.slice(0, pageSize) : orgs;
    const nextCursor = hasMore ? resultOrgs[resultOrgs.length - 1]?.id : null;

    return {
      success: true,
      data: {
        organizations: resultOrgs.map((o) => ({
          ...o,
          memberCount: Number(o.memberCount) || 0,
          createdAt: o.createdAt?.toISOString() ?? null,
        })),
        nextCursor,
        hasMore,
      },
    };
  } catch (error) {
    log.error("[getOrganizations] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchOrgsError") };
  }
}

// =============================================================================
// DELETE ORGANIZATION (ADMIN)
// =============================================================================

/**
 * Hard-delete an organization from the admin panel.
 * Cascade handles removal of members and invitations.
 */
export async function adminDeleteOrganization(
  orgId: string,
): Promise<ActionResult> {
  const t = await getTranslations("SuperAdmin.serverActions");
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    // Verify org exists
    const [org] = await db
      .select({ id: organizations.id, name: organizations.name })
      .from(organizations)
      .where(eq(organizations.id, orgId))
      .limit(1);

    if (!org) {
      return { success: false, error: t("orgNotFound") };
    }

    // Delete (cascade removes members + invitations)
    await db.delete(organizations).where(eq(organizations.id, orgId));

    // Log activity
    await logActivity({
      userId: adminCheck.userId,
      action: "organization_deleted",
      description: `Admin deleted organization "${org.name}" (${orgId})`,
    });

    revalidatePath("/super-admin/organizations");

    return { success: true, data: undefined };
  } catch (error) {
    log.error("[adminDeleteOrganization] Error:", error);
    return { success: false, error: t("deleteOrgError") };
  }
}
