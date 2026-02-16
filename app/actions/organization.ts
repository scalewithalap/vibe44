/**
 * =============================================================================
 * ORGANIZATION
 * =============================================================================
 *
 * Server Action.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use server";

import { z } from "zod";
import { captureError } from "@/lib/system/sentry";

/**
 * =============================================================================
 * ORGANIZATION SERVER ACTIONS
 * =============================================================================
 *
 * Server actions for multi-tenant organization management with RBAC.
 * Supports team invitations, member management, and org settings.
 * =============================================================================
 */

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import {
  orgMembers,
  orgInvitations,
  profiles,
  organizations,
} from "@/lib/db/schema";
import { eq, and, desc, count } from "drizzle-orm";
import { sendEmail } from "@/lib/email";
import { getPricingTier, config, type PricingTierId } from "@/lib/config";
import { logActivity } from "@/lib/activity";
import crypto from "crypto";

// -----------------------------------------------------------------------------
// VALIDATION SCHEMAS
// -----------------------------------------------------------------------------

const orgIdSchema = z.string().uuid("Invalid organization ID");
const memberIdSchema = z.string().uuid("Invalid member ID");

const createOrgSchema = z.object({
  name: z
    .string()
    .min(2, "Organization name must be at least 2 characters")
    .max(100)
    .trim(),
});

const updateOrgSchema = z.object({
  orgId: orgIdSchema,
  data: z.object({
    name: z.string().min(2).max(100).trim().optional(),
    logoUrl: z.url().max(2048).optional().nullable(),
    settings: z.record(z.string(), z.unknown()).optional(),
  }),
});

const createInvitationSchema = z.object({
  orgId: orgIdSchema,
  email: z.email("Invalid email address").max(255),
  role: z.enum(["admin", "member"]).default("member"),
});

const updateMemberRoleSchema = z.object({
  orgId: orgIdSchema,
  memberId: memberIdSchema,
  newRole: z.enum(["admin", "member"]),
});

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Standard response format for server actions.
 */
export interface ActionResult<T = void> {
  success: boolean;
  error?: string;
  data?: T;
}

/**
 * User role within an organization.
 */
export type OrgRole = "admin" | "member";

// -----------------------------------------------------------------------------
// HELPERS
// -----------------------------------------------------------------------------

/**
 * Generate a secure random token for invitations.
 */
function generateInviteToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Generate a URL-friendly slug from org name.
 */
function generateSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const suffix = crypto.randomBytes(4).toString("hex");
  return `${base}-${suffix}`;
}

/**
 * Get max team members for a subscription tier.
 */
function getMaxMembersForTier(tier: string): number {
  const pricingTier = getPricingTier(tier as PricingTierId);
  return pricingTier?.limits?.teamMembers ?? 1;
}

/**
 * Check if user is an org admin.
 */
async function isOrgAdmin(orgId: string, userId: string): Promise<boolean> {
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
async function isOrgMember(orgId: string, userId: string): Promise<boolean> {
  const [membership] = await db
    .select({ id: orgMembers.id })
    .from(orgMembers)
    .where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.userId, userId)))
    .limit(1);
  return !!membership;
}

// -----------------------------------------------------------------------------
// CREATE ORGANIZATION
// -----------------------------------------------------------------------------

/**
 * Create a new organization and set current user as owner/admin.
 */
export async function createOrganization(
  name: string,
): Promise<ActionResult<{ orgId: string; slug: string }>> {
  const tCommon = await getTranslations("Common.serverErrors");
  const tOrg = await getTranslations("Organization.errors");

  if (!config.features.organizations) {
    return { success: false, error: tOrg("disabled") };
  }

  const parsed = createOrgSchema.safeParse({ name });
  if (!parsed.success) {
    return {
      success: false,
      error: tCommon("invalidInput"),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Get user's subscription tier for max members (select only needed field)
    const [profile] = await db
      .select({ subscriptionTier: profiles.subscriptionTier })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    const tier = profile?.subscriptionTier || "free";
    const maxMembers = getMaxMembersForTier(tier);

    // Check if tier allows team members
    if (maxMembers <= 1 && tier !== "pro") {
      return {
        success: false,
        error: tOrg("upgradeRequired"),
      };
    }

    const slug = generateSlug(parsed.data.name);

    // Create organization
    const [org] = await db
      .insert(organizations)
      .values({
        name: parsed.data.name,
        slug,
        ownerId: user.id,
        subscriptionTier: tier,
        maxMembers,
      })
      .returning();

    // Add owner as admin member
    await db.insert(orgMembers).values({
      orgId: org.id,
      userId: user.id,
      role: "admin",
    });

    // Set as active org
    await db
      .update(profiles)
      .set({ activeOrgId: org.id, updatedAt: new Date() })
      .where(eq(profiles.id, user.id));

    // Log activity
    await logActivity({
      userId: user.id,
      action: "organization_created",
      description: `Created organization: ${name}`,
      metadata: { orgId: org.id },
    });

    revalidatePath("/dashboard");
    return { success: true, data: { orgId: org.id, slug: org.slug } };
  } catch (error) {
    captureError(error, "createOrganization");
    console.error("[createOrganization] Error:", error);
    return { success: false, error: tCommon("generic") };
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
  const tCommon = await getTranslations("Common.serverErrors");

  const parsed = updateOrgSchema.safeParse({ orgId, data });
  if (!parsed.success) {
    return {
      success: false,
      error: tCommon("invalidInput"),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    if (!(await isOrgAdmin(orgId, user.id))) {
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
    captureError(error, "updateOrganization");
    console.error("[updateOrganization] Error:", error);
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// DELETE ORGANIZATION
// -----------------------------------------------------------------------------

/**
 * Delete organization (owner only).
 */
export async function deleteOrganization(orgId: string): Promise<ActionResult> {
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
    const [org] = await db
      .select({ ownerId: organizations.ownerId, name: organizations.name })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (!org) {
      return { success: false, error: "Organization not found" };
    }

    if (org.ownerId !== user.id) {
      return {
        success: false,
        error: tOrg("ownerOnly"),
      };
    }

    // Clear active org for all members
    await db
      .update(profiles)
      .set({ activeOrgId: null, updatedAt: new Date() })
      .where(eq(profiles.activeOrgId, orgId));

    // Delete org (cascades to members and invitations)
    await db.delete(organizations).where(eq(organizations.id, orgId));

    // Log activity
    await logActivity({
      userId: user.id,
      action: "organization_deleted",
      description: `Deleted organization: ${org.name}`,
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    captureError(error, "deleteOrganization");
    console.error("[deleteOrganization] Error:", error);
    return { success: false, error: tCommon("generic") };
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
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const tCommon = await getTranslations("Common.serverErrors");

  try {
    if (!(await isOrgMember(orgId, user.id))) {
      return { success: false, error: "Not a member of this organization" };
    }

    const [org] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (!org) {
      return { success: false, error: "Organization not found" };
    }

    return { success: true, data: org };
  } catch (error) {
    captureError(error, "getOrganization");
    console.error("[getOrganization] Error:", error);
    return { success: false, error: tCommon("generic") };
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
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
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
      .where(eq(orgMembers.userId, user.id))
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
      isOwner: m.orgOwnerId === user.id,
    }));

    return { success: true, data: orgs };
  } catch (error) {
    captureError(error, "getUserOrganizations");
    console.error("[getUserOrganizations] Error:", error);
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("generic") };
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
    if (orgId && !(await isOrgMember(orgId, user.id))) {
      return { success: false, error: tOrg("notMember") };
    }

    await db
      .update(profiles)
      .set({ activeOrgId: orgId, updatedAt: new Date() })
      .where(eq(profiles.id, user.id));

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    captureError(error, "switchActiveOrganization");
    console.error("[switchActiveOrganization] Error:", error);
    return { success: false, error: tCommon("generic") };
  }
}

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
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const tCommon = await getTranslations("Common.serverErrors");

  try {
    if (!(await isOrgMember(orgId, user.id))) {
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
      role: m.membership.role,
      joinedAt: m.membership.joinedAt,
      isOwner: org?.ownerId === m.profile.id,
    }));

    return { success: true, data: result };
  } catch (error) {
    captureError(error, "getOrgMembers");
    console.error("[getOrgMembers] Error:", error);
    return { success: false, error: tCommon("generic") };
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
  const tCommon = await getTranslations("Common.serverErrors");
  const tOrg = await getTranslations("Organization.errors");

  const parsed = updateMemberRoleSchema.safeParse({ orgId, memberId, newRole });
  if (!parsed.success) {
    return {
      success: false,
      error: tCommon("invalidInput"),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    if (!(await isOrgAdmin(orgId, user.id))) {
      return { success: false, error: "Admin access required" };
    }

    const [member] = await db
      .select({ id: orgMembers.id, userId: orgMembers.userId })
      .from(orgMembers)
      .where(and(eq(orgMembers.id, memberId), eq(orgMembers.orgId, orgId)));

    if (!member) {
      return { success: false, error: "Member not found" };
    }

    // Prevent demoting org owner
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

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    captureError(error, "updateMemberRole");
    console.error("[updateMemberRole] Error:", error);
    return { success: false, error: tCommon("generic") };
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
    if (!(await isOrgAdmin(orgId, user.id))) {
      return { success: false, error: "Admin access required" };
    }

    const [member] = await db
      .select({ id: orgMembers.id, userId: orgMembers.userId })
      .from(orgMembers)
      .where(and(eq(orgMembers.id, memberId), eq(orgMembers.orgId, orgId)));

    if (!member) {
      return { success: false, error: "Member not found" };
    }

    // Prevent removing org owner
    const [org] = await db
      .select({ ownerId: organizations.ownerId })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (org?.ownerId === member.userId) {
      return { success: false, error: tOrg("cannotRemoveOwner") };
    }

    // Clear active org if this was their active org
    await db
      .update(profiles)
      .set({ activeOrgId: null, updatedAt: new Date() })
      .where(
        and(eq(profiles.id, member.userId), eq(profiles.activeOrgId, orgId)),
      );

    await db.delete(orgMembers).where(eq(orgMembers.id, memberId));

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    captureError(error, "removeMember");
    console.error("[removeMember] Error:", error);
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// LEAVE ORGANIZATION
// -----------------------------------------------------------------------------

/**
 * Self-leave an organization (non-owner only).
 */
export async function leaveOrganization(orgId: string): Promise<ActionResult> {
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
    const [org] = await db
      .select({ ownerId: organizations.ownerId })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (!org) {
      return { success: false, error: "Organization not found" };
    }

    if (org.ownerId === user.id) {
      return {
        success: false,
        error: tOrg("ownerCannotLeave"),
      };
    }

    // Clear active org
    await db
      .update(profiles)
      .set({ activeOrgId: null, updatedAt: new Date() })
      .where(and(eq(profiles.id, user.id), eq(profiles.activeOrgId, orgId)));

    await db
      .delete(orgMembers)
      .where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.userId, user.id)));

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    captureError(error, "leaveOrganization");
    console.error("[leaveOrganization] Error:", error);
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// CREATE INVITATION
// -----------------------------------------------------------------------------

/**
 * Create and send an invitation (admin only).
 */
export async function createInvitation(
  orgId: string,
  email: string,
  role: OrgRole = "member",
): Promise<ActionResult<{ invitationId: string }>> {
  const tCommon = await getTranslations("Common.serverErrors");
  const tOrg = await getTranslations("Organization.errors");
  const tInvite = await getTranslations("Organization"); // Keep for invite emails

  const parsed = createInvitationSchema.safeParse({ orgId, email, role });
  if (!parsed.success) {
    return {
      success: false,
      error: tCommon("invalidInput"),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    if (!(await isOrgAdmin(orgId, user.id))) {
      return { success: false, error: "Admin access required" };
    }

    const [org] = await db
      .select({
        name: organizations.name,
        maxMembers: organizations.maxMembers,
        seatCount: organizations.seatCount,
      })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (!org) {
      return { success: false, error: "Organization not found" };
    }

    // Effective limit: seatCount (purchased seats) takes precedence when active
    const effectiveLimit =
      org.seatCount && org.seatCount > 0
        ? org.seatCount
        : (org.maxMembers ?? 1);

    // Check member limit using COUNT() for efficiency
    const [memberCount] = await db
      .select({ count: count() })
      .from(orgMembers)
      .where(eq(orgMembers.orgId, orgId));

    if ((memberCount?.count ?? 0) >= effectiveLimit) {
      return {
        success: false,
        error: tOrg("memberLimitReached", { limit: effectiveLimit }),
      };
    }

    // Check if already a member
    const [existingMember] = await db
      .select({ profile: profiles, membership: orgMembers })
      .from(profiles)
      .innerJoin(orgMembers, eq(profiles.id, orgMembers.userId))
      .where(
        and(
          eq(profiles.email, email.toLowerCase()),
          eq(orgMembers.orgId, orgId),
        ),
      );

    if (existingMember) {
      return { success: false, error: tOrg("alreadyMember") };
    }

    // Check for pending invitation (select only needed fields)
    const [existingInvite] = await db
      .select({ id: orgInvitations.id })
      .from(orgInvitations)
      .where(
        and(
          eq(orgInvitations.orgId, orgId),
          eq(orgInvitations.email, email.toLowerCase()),
          eq(orgInvitations.status, "pending"),
        ),
      );

    if (existingInvite) {
      return {
        success: false,
        error: tOrg("invitePending"),
      };
    }

    const token = generateInviteToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7-day expiry

    // Create invitation
    const [invitation] = await db
      .insert(orgInvitations)
      .values({
        orgId,
        email: email.toLowerCase(),
        role,
        token,
        invitedBy: user.id,
        expiresAt,
      })
      .returning();

    // Get inviter profile for email
    const [inviter] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, user.id));

    // Get translations for emails (already fetched as tInvite)

    // Send invitation email
    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${token}`;

    await sendEmail({
      to: email,
      subject: tInvite("inviteSubject", { orgName: org.name }),
      html: `
        <h2>${tInvite("inviteTitle")}</h2>
        <p>${tInvite.markup("inviteBody", {
          inviterName:
            inviter?.fullName || inviter?.email || tInvite("defaultInviter"),
          orgName: org.name,
          strong: (chunks: string) => `<strong>${chunks}</strong>`,
        })}</p>
        <p>${tInvite("inviteClick")}</p>
        <p><a href="${inviteUrl}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:white;text-decoration:none;border-radius:6px;">${tInvite(
          "acceptInvite",
        )}</a></p>
        <p>${tInvite("inviteExpiry")}</p>
        <p>${tInvite("createAccountHint")}</p>
      `,
    });

    // Log activity
    await logActivity({
      userId: user.id,
      action: "invitation_sent",
      description: `Invited ${email} to ${org.name}`,
      metadata: { orgId, email, role },
    });

    revalidatePath("/dashboard");
    return { success: true, data: { invitationId: invitation.id } };
  } catch (error) {
    captureError(error, "createInvitation");
    console.error("[createInvitation] Error:", error);
    return { success: false, error: tInvite("invite.inviteFailed") };
  }
}

// -----------------------------------------------------------------------------
// GET ORG INVITATIONS
// -----------------------------------------------------------------------------

/**
 * List pending invitations (admin only).
 * NOTE: Returns dates as ISO strings to avoid serialization issues.
 */
export async function getOrgInvitations(orgId: string): Promise<
  ActionResult<
    Array<{
      id: string;
      email: string;
      role: string;
      status: string;
      expiresAt: string;
      createdAt: string | null;
    }>
  >
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const tCommon = await getTranslations("Common.serverErrors");

  try {
    if (!(await isOrgAdmin(orgId, user.id))) {
      return { success: false, error: "Admin access required" };
    }

    const invitations = await db
      .select({
        id: orgInvitations.id,
        email: orgInvitations.email,
        role: orgInvitations.role,
        status: orgInvitations.status,
        expiresAt: orgInvitations.expiresAt,
        createdAt: orgInvitations.createdAt,
      })
      .from(orgInvitations)
      .where(eq(orgInvitations.orgId, orgId))
      .orderBy(desc(orgInvitations.createdAt));

    const result = invitations.map((inv) => ({
      id: inv.id,
      email: inv.email,
      role: inv.role,
      status: inv.status,
      expiresAt: inv.expiresAt.toISOString(),
      createdAt: inv.createdAt?.toISOString() ?? null,
    }));

    return { success: true, data: result };
  } catch (error) {
    captureError(error, "getOrgInvitations");
    console.error("[getOrgInvitations] Error:", error);
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// REVOKE INVITATION
// -----------------------------------------------------------------------------

/**
 * Revoke a pending invitation (admin only).
 */
export async function revokeInvitation(
  orgId: string,
  invitationId: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const tCommon = await getTranslations("Common.serverErrors");

  try {
    if (!(await isOrgAdmin(orgId, user.id))) {
      return { success: false, error: "Admin access required" };
    }

    await db
      .update(orgInvitations)
      .set({ status: "revoked" })
      .where(
        and(
          eq(orgInvitations.id, invitationId),
          eq(orgInvitations.orgId, orgId),
        ),
      );

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    captureError(error, "revokeInvitation");
    console.error("[revokeInvitation] Error:", error);
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// GET INVITATION BY TOKEN (PUBLIC)
// -----------------------------------------------------------------------------

/**
 * Get invitation details by token (for accept page).
 * NOTE: Returns expiresAt as ISO string to avoid Date serialization issues.
 */
export async function getInvitationByToken(token: string): Promise<
  ActionResult<{
    id: string;
    orgName: string;
    orgLogo: string | null;
    email: string;
    role: string;
    expiresAt: string;
    isExpired: boolean;
    inviterName: string | null;
  }>
> {
  const tCommon = await getTranslations("Common.serverErrors");

  try {
    const [invitation] = await db
      .select({
        invitation: orgInvitations,
        org: organizations,
        inviter: profiles,
      })
      .from(orgInvitations)
      .innerJoin(organizations, eq(orgInvitations.orgId, organizations.id))
      .innerJoin(profiles, eq(orgInvitations.invitedBy, profiles.id))
      .where(eq(orgInvitations.token, token));

    if (!invitation) {
      return { success: false, error: "Invitation not found" };
    }

    if (invitation.invitation.status !== "pending") {
      return {
        success: false,
        error: `Invitation has been ${invitation.invitation.status}`,
      };
    }

    const expiresAt = invitation.invitation.expiresAt;
    const isExpired = new Date() > expiresAt;

    return {
      success: true,
      data: {
        id: invitation.invitation.id,
        orgName: invitation.org.name,
        orgLogo: invitation.org.logoUrl,
        email: invitation.invitation.email,
        role: invitation.invitation.role,
        expiresAt: expiresAt.toISOString(),
        isExpired,
        inviterName: invitation.inviter.fullName,
      },
    };
  } catch (error) {
    captureError(error, "getInvitationByToken");
    console.error("[getInvitationByToken] Error:", error);
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// ACCEPT INVITATION
// -----------------------------------------------------------------------------

/**
 * Accept an invitation via token.
 */
export async function acceptInvitation(token: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const tOrg = await getTranslations("Organization.errors");

  if (!user) {
    return {
      success: false,
      error: tOrg("signInRequired"),
    };
  }

  const tCommon = await getTranslations("Common.serverErrors");

  try {
    const [invitation] = await db
      .select({
        invitation: orgInvitations,
        org: organizations,
      })
      .from(orgInvitations)
      .innerJoin(organizations, eq(orgInvitations.orgId, organizations.id))
      .where(eq(orgInvitations.token, token));

    if (!invitation) {
      return { success: false, error: "Invitation not found" };
    }

    if (invitation.invitation.status !== "pending") {
      return {
        success: false,
        error: `Invitation has been ${invitation.invitation.status}`,
      };
    }

    if (new Date() > invitation.invitation.expiresAt) {
      await db
        .update(orgInvitations)
        .set({ status: "expired" })
        .where(eq(orgInvitations.id, invitation.invitation.id));
      return { success: false, error: tOrg("inviteExpired") };
    }

    // Check if user email matches invitation
    if (
      user.email?.toLowerCase() !== invitation.invitation.email.toLowerCase()
    ) {
      return {
        success: false,
        error: tOrg("inviteEmailMismatch", {
          email: invitation.invitation.email,
        }),
      };
    }

    // Check member limit using COUNT() for efficiency
    const [memberCount] = await db
      .select({ count: count() })
      .from(orgMembers)
      .where(eq(orgMembers.orgId, invitation.org.id));

    // Effective limit: seatCount (purchased seats) takes precedence when active
    const effectiveLimit =
      invitation.org.seatCount && invitation.org.seatCount > 0
        ? invitation.org.seatCount
        : (invitation.org.maxMembers ?? 1);

    if ((memberCount?.count ?? 0) >= effectiveLimit) {
      return { success: false, error: tOrg("memberCapacityReached") };
    }

    // Check if already a member (select only id for existence check)
    const [existingMember] = await db
      .select({ id: orgMembers.id })
      .from(orgMembers)
      .where(
        and(
          eq(orgMembers.orgId, invitation.org.id),
          eq(orgMembers.userId, user.id),
        ),
      );

    if (existingMember) {
      // Mark as accepted if they are already a member (idempotency)
      await db
        .update(orgInvitations)
        .set({ status: "accepted", acceptedAt: new Date() })
        .where(eq(orgInvitations.id, invitation.invitation.id));

      return {
        success: false,
        error: tOrg("alreadyMember"),
      };
    }

    // Add as member
    await db.insert(orgMembers).values({
      orgId: invitation.org.id,
      userId: user.id,
      role: invitation.invitation.role,
      invitedBy: invitation.invitation.invitedBy,
    });

    // Set as active org
    await db
      .update(profiles)
      .set({ activeOrgId: invitation.org.id, updatedAt: new Date() })
      .where(eq(profiles.id, user.id));

    // Mark invitation as accepted
    await db
      .update(orgInvitations)
      .set({ status: "accepted", acceptedAt: new Date() })
      .where(eq(orgInvitations.id, invitation.invitation.id));

    // Log activity
    await logActivity({
      userId: user.id,
      action: "signup",
      description: `Joined organization: ${invitation.org.name}`,
      metadata: { orgId: invitation.org.id },
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    captureError(error, "acceptInvitation");
    console.error("[acceptInvitation] Error:", error);
    return { success: false, error: tCommon("generic") };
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
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const tCommon = await getTranslations("Common.serverErrors");

  try {
    const [profile] = await db
      .select({ activeOrgId: profiles.activeOrgId })
      .from(profiles)
      .where(eq(profiles.id, user.id));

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
          eq(orgMembers.userId, user.id),
        ),
      );

    if (!membership) {
      // Clear stale active org
      await db
        .update(profiles)
        .set({ activeOrgId: null, updatedAt: new Date() })
        .where(eq(profiles.id, user.id));
      return {
        success: true,
        data: { activeOrg: null, role: null, isOwner: false },
      };
    }

    return {
      success: true,
      data: {
        activeOrg: membership.org,
        role: membership.membership.role,
        isOwner: membership.org.ownerId === user.id,
      },
    };
  } catch (error) {
    captureError(error, "getActiveOrgContext");
    console.error("[getActiveOrgContext] Error:", error);
    return { success: false, error: tCommon("generic") };
  }
}
