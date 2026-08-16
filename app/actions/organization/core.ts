"use server";

/**
 * Organization — Core CRUD & Context
 * Create, update, delete, get, and list organizations + active org context.
 */

import { handleActionError } from "@/lib/actions/error-handler";
import { isOrgAdmin, isOrgMember } from "@/lib/auth/org-auth";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { orgMembers, profiles, organizations } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { logActivity } from "@/lib/activity";
import type { ActionResult } from "@/lib/types/action-result";
import { isOrganizationsEnabled } from "@/lib/config/app";
import { getDefaultTierId, isPaidTier } from "@/lib/config/pricing";
import {
  createOrgSchema,
  updateOrgSchema,
  generateSlug,
  getMaxMembersForTier,
} from "./_shared";

// Re-export OrgRole type from shared
export type { OrgRole } from "./_shared";

// -----------------------------------------------------------------------------
// CREATE ORGANIZATION
// -----------------------------------------------------------------------------

/**
 * Create a new organization and set current user as owner/admin.
 */
export async function createOrganization(
  name: string,
  slug?: string,
  logoUrl?: string,
): Promise<ActionResult<{ orgId: string; slug: string }>> {
  const tCommon = await getTranslations("Common.serverErrors");
  const tOrg = await getTranslations("Organization.errors");

  if (!isOrganizationsEnabled()) {
    return { success: false, error: tOrg("disabled") };
  }

  const parsed = createOrgSchema.safeParse({ name });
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

    const [profile] = await db
      .select({ subscriptionTier: profiles.subscriptionTier })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    const tier = profile?.subscriptionTier || getDefaultTierId();
    const maxMembers = getMaxMembersForTier(tier);

    if (maxMembers <= 1 && !isPaidTier(tier)) {
      return { success: false, error: tOrg("upgradeRequired") };
    }

    const finalSlug = slug?.trim()
      ? slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "")
      : generateSlug(parsed.data.name);

    const [org] = await db
      .insert(organizations)
      .values({
        name: parsed.data.name,
        slug: finalSlug,
        ownerId: effectiveUserId,
        logoUrl: logoUrl || null,
        subscriptionTier: tier,
        maxMembers,
      })
      .returning({ id: organizations.id, name: organizations.name, slug: organizations.slug });

    await db.insert(orgMembers).values({
      orgId: org.id,
      userId: effectiveUserId,
      role: "admin",
    });

    await db
      .update(profiles)
      .set({ activeOrgId: org.id, updatedAt: new Date() })
      .where(eq(profiles.id, effectiveUserId));

    await logActivity({
      userId: user.id,
      action: "organization_created",
      description: `Created organization: ${name}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        orgId: org.id,
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "organization_created",
        description: `Organization created by administrator`,
        metadata: { orgId: org.id },
      });
    }

    revalidatePath("/dashboard");
    return { success: true, data: { orgId: org.id, slug: org.slug } };
  } catch (error) {
    return handleActionError(error, "createOrganization", tCommon("generic"));
  }
}

// -----------------------------------------------------------------------------
// UPDATE ORGANIZATION
// -----------------------------------------------------------------------------

/**
 * Update organization settings (admin only).
 */
export async function updateOrganization(
  orgId: string,
  data: { name?: string; logoUrl?: string; settings?: Record<string, unknown> },
): Promise<ActionResult> {
  // Feature gate — organizations system must be enabled
  if (!isOrganizationsEnabled()) {
    const tOrg = await getTranslations("Organization.errors");
    return { success: false, error: tOrg("disabled") };
  }

  const tCommon = await getTranslations("Common.serverErrors");

  const parsed = updateOrgSchema.safeParse({ orgId, data });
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

    await db
      .update(organizations)
      .set({
        ...(data.name && { name: data.name.trim() }),
        ...(data.logoUrl !== undefined && { logoUrl: data.logoUrl }),
        ...(data.settings && { settings: data.settings }),
        updatedAt: new Date(),
      })
      .where(eq(organizations.id, orgId));

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "updateOrganization", tCommon("generic"));
  }
}

// -----------------------------------------------------------------------------
// DELETE ORGANIZATION
// -----------------------------------------------------------------------------

/**
 * Delete organization (owner only).
 */
export async function deleteOrganization(orgId: string): Promise<ActionResult> {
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
  const tOrg = await getTranslations("Organization.errors");

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [org] = await db
      .select({ ownerId: organizations.ownerId, name: organizations.name })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (!org) {
      return { success: false, error: "Organization not found" };
    }

    if (org.ownerId !== effectiveUserId) {
      return { success: false, error: tOrg("ownerOnly") };
    }

    await db
      .update(profiles)
      .set({ activeOrgId: null, updatedAt: new Date() })
      .where(eq(profiles.id, effectiveUserId));

    await db.delete(organizations).where(eq(organizations.id, orgId));

    await logActivity({
      userId: user.id,
      action: "organization_deleted",
      description: `Deleted organization: ${org.name}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "organization_deleted",
        description: `Organization deleted by administrator`,
      });
    }

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "deleteOrganization", tCommon("generic"));
  }
}

// -----------------------------------------------------------------------------
// GET ORGANIZATION
// -----------------------------------------------------------------------------

/**
 * Get organization by ID (member access).
 */
export async function getOrganization(
  orgId: string,
): Promise<ActionResult<typeof organizations.$inferSelect>> {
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

    // Verify membership
    const isMember = await isOrgMember(orgId, effectiveUserId);
    if (!isMember) {
      return { success: false, error: "Not a member of this organization" };
    }

    const [org] = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        logoUrl: organizations.logoUrl,
        ownerId: organizations.ownerId,
        subscriptionTier: organizations.subscriptionTier,
        maxMembers: organizations.maxMembers,
        seatCount: organizations.seatCount,
        seatPriceId: organizations.seatPriceId,
        settings: organizations.settings,
        createdAt: organizations.createdAt,
        updatedAt: organizations.updatedAt,
      })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (!org) {
      return { success: false, error: "Organization not found" };
    }

    return { success: true, data: org };
  } catch (error) {
    return handleActionError(error, "getOrganization", tCommon("generic"));
  }
}

// -----------------------------------------------------------------------------
// GET USER ORGANIZATIONS
// -----------------------------------------------------------------------------

/**
 * List all organizations the user belongs to.
 */
export async function getUserOrganizations(): Promise<
  ActionResult<
    Array<{
      org: typeof organizations.$inferSelect;
      role: string;
      isOwner: boolean;
    }>
  >
> {
  // Feature gate — organizations system must be enabled
  if (!isOrganizationsEnabled()) {
    return { success: true, data: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    const memberships = await db
      .select({
        membershipRole: orgMembers.role,
        membershipJoinedAt: orgMembers.joinedAt,
        orgId: organizations.id,
        orgName: organizations.name,
        orgSlug: organizations.slug,
        orgLogoUrl: organizations.logoUrl,
        orgOwnerId: organizations.ownerId,
        orgSubscriptionTier: organizations.subscriptionTier,
        orgMaxMembers: organizations.maxMembers,
        orgSeatCount: organizations.seatCount,
        orgSeatPriceId: organizations.seatPriceId,
        orgCreatedAt: organizations.createdAt,
        orgUpdatedAt: organizations.updatedAt,
        orgSettings: organizations.settings,
      })
      .from(orgMembers)
      .innerJoin(organizations, eq(orgMembers.orgId, organizations.id))
      .where(eq(orgMembers.userId, effectiveUserId))
      .orderBy(desc(orgMembers.joinedAt));

    const orgs = memberships.map((m) => ({
      org: {
        id: m.orgId,
        name: m.orgName,
        slug: m.orgSlug,
        logoUrl: m.orgLogoUrl,
        ownerId: m.orgOwnerId,
        subscriptionTier: m.orgSubscriptionTier,
        maxMembers: m.orgMaxMembers,
        seatCount: m.orgSeatCount,
        seatPriceId: m.orgSeatPriceId,
        createdAt: m.orgCreatedAt,
        updatedAt: m.orgUpdatedAt,
        settings: m.orgSettings,
      },
      role: m.membershipRole,
      isOwner: m.orgOwnerId === effectiveUserId,
    }));

    return { success: true, data: orgs };
  } catch (error) {
    const tCommon = await getTranslations("Common.serverErrors");
    return handleActionError(error, "getUserOrganizations", tCommon("generic"));
  }
}

// -----------------------------------------------------------------------------
// SWITCH ACTIVE ORGANIZATION
// -----------------------------------------------------------------------------

/**
 * Switch user's active organization context.
 */
export async function switchActiveOrganization(
  orgId: string | null,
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

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const tCommon = await getTranslations("Common.serverErrors");
  const tOrg = await getTranslations("Organization.errors");

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    if (orgId && !(await isOrgMember(orgId, effectiveUserId))) {
      return { success: false, error: tOrg("notMember") };
    }

    await db
      .update(profiles)
      .set({ activeOrgId: orgId, updatedAt: new Date() })
      .where(eq(profiles.id, effectiveUserId));

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return handleActionError(
      error,
      "switchActiveOrganization",
      tCommon("generic"),
    );
  }
}

// -----------------------------------------------------------------------------
// GET ACTIVE ORG CONTEXT
// -----------------------------------------------------------------------------

/**
 * Get the user's active organization context (for middleware/layouts).
 */
export async function getActiveOrgContext(): Promise<
  ActionResult<{
    activeOrg: typeof organizations.$inferSelect | null;
    role: string | null;
    isOwner: boolean;
  }>
> {
  // Feature gate — when orgs disabled, return null context (graceful degradation)
  if (!isOrganizationsEnabled()) {
    return {
      success: true,
      data: { activeOrg: null, role: null, isOwner: false },
    };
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
    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [profile] = await db
      .select({ activeOrgId: profiles.activeOrgId })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile?.activeOrgId) {
      return {
        success: true,
        data: { activeOrg: null, role: null, isOwner: false },
      };
    }

    const [membership] = await db
      .select({
        membership: orgMembers,
        org: organizations,
      })
      .from(orgMembers)
      .innerJoin(organizations, eq(orgMembers.orgId, organizations.id))
      .where(
        and(
          eq(orgMembers.orgId, profile.activeOrgId),
          eq(orgMembers.userId, effectiveUserId),
        ),
      );

    if (!membership) {
      await db
        .update(profiles)
        .set({ activeOrgId: null, updatedAt: new Date() })
        .where(eq(profiles.id, effectiveUserId));
      return {
        success: true,
        data: { activeOrg: null, role: null, isOwner: false },
      };
    }

    return {
      success: true,
      data: {
        activeOrg: membership.org,
        role: membership.org.ownerId === effectiveUserId ? "owner" : membership.membership.role,
        isOwner: membership.org.ownerId === effectiveUserId,
      },
    };
  } catch (error) {
    return handleActionError(error, "getActiveOrgContext", tCommon("generic"));
  }
}
