"use server";

/**
 * Organization — Invitation Management
 * Create, list, revoke, get-by-token, and accept invitations.
 */

import { handleActionError } from "@/lib/actions/error-handler";
import { isOrgAdmin } from "@/lib/auth/org-auth";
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
import { config } from "@/lib/config";
import { logActivity } from "@/lib/activity";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import type { ActionResult } from "@/lib/types/action-result";
import {
  createInvitationSchema,
  generateInviteToken,
  getMaxMembersForTier,
  type OrgRole,
} from "./_shared";
import { isOrganizationsEnabled } from "@/lib/config/app";
import { getDefaultTierId } from "@/lib/config/pricing";

type AcceptInvitationTxResult =
  | { success: true; data: { orgId: string; orgName: string } }
  | { success: false; error: string };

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
  // Feature gate — organizations system must be enabled
  if (!isOrganizationsEnabled()) {
    const tOrg = await getTranslations("Organization.errors");
    return { success: false, error: tOrg("disabled") };
  }

  const tCommon = await getTranslations("Common.serverErrors");
  const tOrg = await getTranslations("Organization.errors");
  const tInvite = await getTranslations("Organization");

  const parsed = createInvitationSchema.safeParse({ orgId, email, role });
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

    const [org] = await db
      .select({
        name: organizations.name,
        maxMembers: organizations.maxMembers,
        seatCount: organizations.seatCount,
        ownerId: organizations.ownerId,
      })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    if (!org) {
      return { success: false, error: "Organization not found" };
    }

    // Derive the limit from the owner's CURRENT subscription tier,
    // not the stale max_members column (which is only set at org creation).
    const [ownerProfile] = await db
      .select({ subscriptionTier: profiles.subscriptionTier })
      .from(profiles)
      .where(eq(profiles.id, org.ownerId));

    const ownerTier = ownerProfile?.subscriptionTier || getDefaultTierId();
    const tierLimit = getMaxMembersForTier(ownerTier);

    // Seat-based billing overrides tier limit if purchased seats are higher
    const effectiveLimit =
      org.seatCount && org.seatCount > tierLimit
        ? org.seatCount
        : tierLimit;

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
      return { success: false, error: tOrg("invitePending") };
    }

    const token = generateInviteToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const [invitation] = await db
      .insert(orgInvitations)
      .values({
        orgId,
        email: email.toLowerCase(),
        role,
        token,
        invitedBy: effectiveUserId,
        expiresAt,
      })
      .returning({ id: orgInvitations.id, token: orgInvitations.token, email: orgInvitations.email });

    const [inviter] = await db
      .select({ fullName: profiles.fullName, email: profiles.email })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    const inviteUrl = `${config.app.url}/invite/${token}`;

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

    await logActivity({
      userId: user.id,
      action: "invitation_sent",
      description: `Invited ${email} to ${org.name}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        orgId,
        email,
        role,
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "invitation_sent",
        description: `Invitation sent by administrator`,
        metadata: { orgId, email, role },
      });
    }

    revalidatePath("/dashboard");
    return { success: true, data: { invitationId: invitation.id } };
  } catch (error) {
    return handleActionError(
      error,
      "createInvitation",
      tInvite("invite.inviteFailed"),
    );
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

    if (!(await isOrgAdmin(orgId, effectiveUserId))) {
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
      .where(
        and(
          eq(orgInvitations.orgId, orgId),
          eq(orgInvitations.status, "pending"),
        ),
      )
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
    return handleActionError(error, "getOrgInvitations", tCommon("generic"));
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

    if (!(await isOrgAdmin(orgId, effectiveUserId))) {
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
    return handleActionError(error, "revokeInvitation", tCommon("generic"));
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
  // Feature gate — organizations system must be enabled
  if (!isOrganizationsEnabled()) {
    const tOrg = await getTranslations("Organization.errors");
    return { success: false, error: tOrg("disabled") };
  }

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
    return handleActionError(error, "getInvitationByToken", tCommon("generic"));
  }
}

// -----------------------------------------------------------------------------
// ACCEPT INVITATION
// -----------------------------------------------------------------------------

/**
 * Accept an invitation via token.
 */
export async function acceptInvitation(token: string): Promise<ActionResult> {
  // Feature gate — organizations system must be enabled
  if (!isOrganizationsEnabled()) {
    const tOrg = await getTranslations("Organization.errors");
    return { success: false, error: tOrg("disabled") };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const tOrg = await getTranslations("Organization.errors");

  if (!user) {
    return { success: false, error: tOrg("signInRequired") };
  }

  const tCommon = await getTranslations("Common.serverErrors");

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    const txResult = await db.transaction(
      async (tx): Promise<AcceptInvitationTxResult> => {
        const [invitation] = await tx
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
          await tx
            .update(orgInvitations)
            .set({ status: "expired" })
            .where(eq(orgInvitations.id, invitation.invitation.id));
          return { success: false, error: tOrg("inviteExpired") };
        }

        const [inviteeProfile] = await tx
          .select({ email: profiles.email })
          .from(profiles)
          .where(eq(profiles.id, effectiveUserId))
          .limit(1);

        if (
          invitation.invitation.email.toLowerCase() !==
          inviteeProfile?.email?.toLowerCase()
        ) {
          return {
            success: false,
            error: tOrg("inviteEmailMismatch", {
              email: invitation.invitation.email,
            }),
          };
        }

        const [memberCount] = await tx
          .select({ count: count() })
          .from(orgMembers)
          .where(eq(orgMembers.orgId, invitation.org.id));

        const [ownerProfile] = await tx
          .select({ subscriptionTier: profiles.subscriptionTier })
          .from(profiles)
          .where(eq(profiles.id, invitation.org.ownerId));

        const ownerTier = ownerProfile?.subscriptionTier || getDefaultTierId();
        const tierLimit = getMaxMembersForTier(ownerTier);
        const effectiveLimit =
          invitation.org.seatCount && invitation.org.seatCount > tierLimit
            ? invitation.org.seatCount
            : tierLimit;

        if ((memberCount?.count ?? 0) >= effectiveLimit) {
          return { success: false, error: tOrg("memberCapacityReached") };
        }

        const [existingMember] = await tx
          .select({ id: orgMembers.id })
          .from(orgMembers)
          .where(
            and(
              eq(orgMembers.orgId, invitation.org.id),
              eq(orgMembers.userId, effectiveUserId),
            ),
          );

        if (existingMember) {
          await tx
            .update(orgInvitations)
            .set({ status: "accepted", acceptedAt: new Date() })
            .where(eq(orgInvitations.id, invitation.invitation.id));

          return { success: false, error: tOrg("alreadyMember") };
        }

        await tx.insert(orgMembers).values({
          orgId: invitation.org.id,
          userId: effectiveUserId,
          role: invitation.invitation.role,
          invitedBy: invitation.invitation.invitedBy,
        });

        await tx
          .update(profiles)
          .set({ activeOrgId: invitation.org.id, updatedAt: new Date() })
          .where(eq(profiles.id, effectiveUserId));

        await tx
          .update(orgInvitations)
          .set({ status: "accepted", acceptedAt: new Date() })
          .where(eq(orgInvitations.id, invitation.invitation.id));

        return {
          success: true,
          data: { orgId: invitation.org.id, orgName: invitation.org.name },
        };
      },
      { isolationLevel: "serializable" },
    );

    if (!txResult.success) {
      return txResult;
    }

    const { orgId, orgName } = txResult.data;

    await logActivity({
      userId: user.id,
      action: "signup",
      description: `Joined organization: ${orgName}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        orgId,
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "signup",
        description: `Joined organization: ${orgName} (via administrator)`,
        metadata: { orgId },
      });
    }

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "acceptInvitation", tCommon("generic"));
  }
}
