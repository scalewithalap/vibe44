"use server";

/**
 * Organization — Member Management
 * Get members, update roles, remove members, leave organization.
 */

import { handleActionError } from "@/lib/actions/error-handler";
import { isOrgAdmin, isOrgMember } from "@/lib/auth/org-auth";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { orgMembers, profiles, organizations } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import type { ActionResult } from "@/lib/types/action-result";
import { updateMemberRoleSchema, type OrgRole } from "./_shared";
import { isOrganizationsEnabled } from "@/lib/config/app";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { logActivity } from "@/lib/activity";

// -----------------------------------------------------------------------------
// GET ORG MEMBERS
// -----------------------------------------------------------------------------

/**
 * List members of an organization (member access).
 */
export async function getOrgMembers(orgId: string): Promise<
  ActionResult<
    Array<{
      id: string;
      userId: string;
      email: string;
      fullName: string | null;
      avatarUrl: string | null;
      role: string;
      joinedAt: Date | null;
      isOwner: boolean;
    }>
  >
> {
  // Feature gate — organizations system must be enabled
  if (!isOrganizationsEnabled()) {
    const tOrg = await getTranslations("Organization.errors");
    return { success: false, error: tOrg("disabled") };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const tCommon = await getTranslations("Common.serverErrors");

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    if (!(await isOrgMember(orgId, effectiveUserId))) {
      return { success: false, error: "Not a member of this organization" };
    }

    const [org] = await db
      .select({ ownerId: organizations.ownerId })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    const members = await db
      .select({
        membership: orgMembers,
        profile: profiles,
      })
      .from(orgMembers)
      .innerJoin(profiles, eq(orgMembers.userId, profiles.id))
      .where(eq(orgMembers.orgId, orgId))
      .orderBy(desc(orgMembers.role), orgMembers.joinedAt);

    const result = members.map((m) => ({
      id: m.membership.id,
      userId: m.profile.id,
      email: m.profile.email,
      fullName: m.profile.fullName,
      avatarUrl: m.profile.avatarUrl,
      role: org?.ownerId === m.profile.id ? "owner" : m.membership.role,
      joinedAt: m.membership.joinedAt,
      isOwner: org?.ownerId === m.profile.id,
    }));

    return { success: true, data: result };
  } catch (error) {
    return handleActionError(error, "getOrgMembers", tCommon("generic"));
  }
}

// -----------------------------------------------------------------------------
// UPDATE MEMBER ROLE
// -----------------------------------------------------------------------------

/**
 * Change a member's role (admin only).
 */
export async function updateMemberRole(
  orgId: string,
  memberId: string,
  newRole: OrgRole,
): Promise<ActionResult> {
  // Feature gate — organizations system must be enabled
  if (!isOrganizationsEnabled()) {
    const tOrg = await getTranslations("Organization.errors");
    return { success: false, error: tOrg("disabled") };
  }

  const tCommon = await getTranslations("Common.serverErrors");
  const tOrg = await getTranslations("Organization.errors");

  const parsed = updateMemberRoleSchema.safeParse({ orgId, memberId, newRole });
  if (!parsed.success) {
    return { success: false, error: tCommon("invalidInput") };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    if (!(await isOrgAdmin(orgId, effectiveUserId))) {
      return { success: false, error: "Admin access required" };
    }

    const [member] = await db
      .select({ id: orgMembers.id, userId: orgMembers.userId })
      .from(orgMembers)
      .where(and(eq(orgMembers.id, memberId), eq(orgMembers.orgId, orgId)));

    if (!member) {
      return { success: false, error: "Member not found" };
    }

    const [org] = await db
      .select({ ownerId: organizations.ownerId })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (org?.ownerId === member.userId && newRole !== "admin") {
      return { success: false, error: tOrg("cannotChangeOwner") };
    }

    await db
      .update(orgMembers)
      .set({ role: newRole })
      .where(eq(orgMembers.id, memberId));

    await logActivity({
      userId: user.id,
      action: "profile_update",
      description: `Updated member role to ${newRole}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        orgId,
        memberId,
        newRole,
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "profile_update",
        description: `Member role updated by administrator to ${newRole}`,
        metadata: { orgId, memberId, newRole },
      });
    }

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "updateMemberRole", tCommon("generic"));
  }
}

// -----------------------------------------------------------------------------
// REMOVE MEMBER
// -----------------------------------------------------------------------------

/**
 * Remove a member from organization (admin only).
 */
export async function removeMember(
  orgId: string,
  memberId: string,
): Promise<ActionResult> {
  // Feature gate — organizations system must be enabled
  if (!isOrganizationsEnabled()) {
    const tOrg = await getTranslations("Organization.errors");
    return { success: false, error: tOrg("disabled") };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const tCommon = await getTranslations("Common.serverErrors");
  const tOrg = await getTranslations("Organization.errors");

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    if (!(await isOrgAdmin(orgId, effectiveUserId))) {
      return { success: false, error: "Admin access required" };
    }

    const [member] = await db
      .select({ id: orgMembers.id, userId: orgMembers.userId })
      .from(orgMembers)
      .where(and(eq(orgMembers.id, memberId), eq(orgMembers.orgId, orgId)));

    if (!member) {
      return { success: false, error: "Member not found" };
    }

    const [org] = await db
      .select({ ownerId: organizations.ownerId })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (org?.ownerId === member.userId) {
      return { success: false, error: tOrg("cannotRemoveOwner") };
    }

    await db
      .update(profiles)
      .set({ activeOrgId: null, updatedAt: new Date() })
      .where(
        and(eq(profiles.id, member.userId), eq(profiles.activeOrgId, orgId)),
      );

    await db.delete(orgMembers).where(eq(orgMembers.id, memberId));

    await logActivity({
      userId: user.id,
      action: "profile_update",
      description: `Removed member from organization${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        orgId,
        memberId,
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "profile_update",
        description: `Member removed from organization by administrator`,
        metadata: { orgId, memberId },
      });
    }

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "removeMember", tCommon("generic"));
  }
}

// -----------------------------------------------------------------------------
// LEAVE ORGANIZATION
// -----------------------------------------------------------------------------

/**
 * Self-leave an organization (non-owner only).
 */
export async function leaveOrganization(orgId: string): Promise<ActionResult> {
  // Feature gate — organizations system must be enabled
  if (!isOrganizationsEnabled()) {
    const tOrg = await getTranslations("Organization.errors");
    return { success: false, error: tOrg("disabled") };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const tCommon = await getTranslations("Common.serverErrors");
  const tOrg = await getTranslations("Organization.errors");

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [org] = await db
      .select({ ownerId: organizations.ownerId })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (!org) {
      return { success: false, error: "Organization not found" };
    }

    if (org.ownerId === effectiveUserId) {
      return { success: false, error: tOrg("ownerCannotLeave") };
    }

    await db
      .update(profiles)
      .set({ activeOrgId: null, updatedAt: new Date() })
      .where(
        and(eq(profiles.id, effectiveUserId), eq(profiles.activeOrgId, orgId)),
      );

    await db
      .delete(orgMembers)
      .where(
        and(
          eq(orgMembers.orgId, orgId),
          eq(orgMembers.userId, effectiveUserId),
        ),
      );

    await logActivity({
      userId: user.id,
      action: "profile_update",
      description: `Left organization${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        orgId,
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "profile_update",
        description: `Organization abandoned by administrator`,
        metadata: { orgId },
      });
    }

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "leaveOrganization", tCommon("generic"));
  }
}
