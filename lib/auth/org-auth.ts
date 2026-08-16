/**
 * =============================================================================
 * ORG AUTH HELPERS
 * =============================================================================
 *
 * Shared organization membership/role checks.
 * Extracted from app/actions/organization.ts for reuse.
 * =============================================================================
 */

import { db } from "@/lib/db";
import { orgMembers } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";

/**
 * Check if user is an org admin.
 */
export async function isOrgAdmin(
  orgId: string,
  userId: string,
): Promise<boolean> {
  const [membership] = await db
    .select({ id: orgMembers.id })
    .from(orgMembers)
    .where(
      and(
        eq(orgMembers.orgId, orgId),
        eq(orgMembers.userId, userId),
        eq(orgMembers.role, "admin"),
      ),
    )
    .limit(1);
  return !!membership;
}

/**
 * Check if user is an org member (any role).
 */
export async function isOrgMember(
  orgId: string,
  userId: string,
): Promise<boolean> {
  const [membership] = await db
    .select({ id: orgMembers.id })
    .from(orgMembers)
    .where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.userId, userId)))
    .limit(1);
  return !!membership;
}
