/**
 * =============================================================================
 * IMPERSONATION
 * =============================================================================
 *
 * Server Action.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use server";

/**
 * =============================================================================
 * IMPERSONATION SERVER ACTIONS
 * =============================================================================
 *
 * Server actions for starting, stopping, and managing impersonation sessions.
 * All actions require super-admin role verification.
 *
 * Phase 1: Read-only view (admin sees dashboard as target user)
 * Phase 2: Write-mode (server actions execute in context of target user)
 *
 * @module app/actions/impersonation
 * =============================================================================
 */

import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles, activityLogs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import {
  setImpersonationCookie,
  clearImpersonationCookie,
  getImpersonationContext,
  type ImpersonationContext,
} from "@/lib/admin/impersonation";
import { getTranslations } from "next-intl/server";
import { createServiceRoleClient } from "@/lib/supabase/server";

// =============================================================================
// TYPES
// =============================================================================

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

interface ImpersonatedUserProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  subscriptionTier: string | null;
  subscriptionStatus: string | null;
  role: string | null;
  onboardingCompleted: boolean | null;
  createdAt: Date | null;
}

// =============================================================================
// HELPER: VERIFY SUPER-ADMIN
// =============================================================================

async function verifySuperAdmin(): Promise<
  | { success: true; userId: string; email: string }
  | { success: false; error: string }
> {
  const t = await getTranslations("Admin");
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: t("serverActions.authRequired") };
  }

  const [profile] = await db
    .select({ role: profiles.role })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  if (profile?.role !== "super-admin") {
    return { success: false, error: t("Impersonation.superAdminRequired") };
  }

  return { success: true, userId: user.id, email: user.email ?? "" };
}

// =============================================================================
// START IMPERSONATION
// =============================================================================

/**
 * Start impersonating a target user.
 *
 * Security checks:
 * 1. Caller must be super-admin
 * 2. Target user must exist
 * 3. Target user must NOT be a super-admin
 * 4. No existing impersonation session (must stop first)
 *
 * @param targetUserId - UUID of the user to impersonate
 */
export async function startImpersonationAction(
  targetUserId: string,
): Promise<ActionResult<{ targetEmail: string }>> {
  const t = await getTranslations("Admin.Impersonation");
  try {
    // 1. Verify super-admin
    const adminCheck = await verifySuperAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    // 2. Check no existing impersonation session
    const existingContext = await getImpersonationContext();
    if (existingContext.isImpersonating) {
      return {
        success: false,
        error: t("alreadyImpersonating"),
      };
    }

    // 3. Prevent self-impersonation
    if (targetUserId === adminCheck.userId) {
      return { success: false, error: t("errorSelf") };
    }

    // 4. Fetch target user profile
    const [targetProfile] = await db
      .select({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        role: profiles.role,
      })
      .from(profiles)
      .where(eq(profiles.id, targetUserId))
      .limit(1);

    if (!targetProfile) {
      return { success: false, error: t("targetUserNotFound") };
    }

    // 5. Block impersonation of other super-admins
    if (targetProfile.role === "super-admin") {
      return {
        success: false,
        error: t("errorAdmin"),
      };
    }

    // 6. Get request metadata for audit
    const headersList = await headers();
    const ipAddress =
      headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      headersList.get("x-real-ip") ??
      "unknown";
    const userAgent = headersList.get("user-agent") ?? "unknown";

    // 7. Set impersonation cookie
    await setImpersonationCookie({
      targetUserId: targetProfile.id,
      targetEmail: targetProfile.email,
      adminUserId: adminCheck.userId,
      adminEmail: adminCheck.email,
      startedAt: new Date().toISOString(),
    });

    // 8. Log to activity_logs
    await db.insert(activityLogs).values({
      userId: adminCheck.userId,
      action: "impersonation_start",
      description: `Admin started impersonating user "${targetProfile.fullName ?? targetProfile.email}" (${targetProfile.id})`,
      metadata: JSON.stringify({
        targetUserId: targetProfile.id,
        targetEmail: targetProfile.email,
        adminUserId: adminCheck.userId,
        adminEmail: adminCheck.email,
      }),
      ipAddress,
      userAgent,
    });

    // 9. Revalidate and redirect
    revalidatePath("/", "layout");

    return {
      success: true,
      data: { targetEmail: targetProfile.email },
    };
  } catch (error) {
    console.error("[startImpersonationAction] Error:", error);
    return { success: false, error: t("startError") };
  }
}

// =============================================================================
// STOP IMPERSONATION
// =============================================================================

/**
 * Stop the current impersonation session.
 * Clears the cookie, logs the event, and redirects to admin panel.
 */
export async function stopImpersonationAction(): Promise<ActionResult> {
  const t = await getTranslations("Admin.Impersonation");
  try {
    // 1. Verify the caller is still authenticated
    const adminCheck = await verifySuperAdmin();
    if (!adminCheck.success) {
      // Even if auth fails, clear the cookie for safety
      await clearImpersonationCookie();
      return adminCheck;
    }

    // 2. Read current impersonation context
    const context = await getImpersonationContext();
    if (!context.isImpersonating) {
      return { success: false, error: t("noActiveSession") };
    }

    // 3. Get request metadata for audit
    const headersList = await headers();
    const ipAddress =
      headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      headersList.get("x-real-ip") ??
      "unknown";
    const userAgent = headersList.get("user-agent") ?? "unknown";

    // 4. Calculate session duration
    const durationMs = context.startedAt
      ? Date.now() - new Date(context.startedAt).getTime()
      : 0;
    const durationMinutes = Math.round(durationMs / 60000);

    // 5. Clear cookie
    await clearImpersonationCookie();

    // 6. Log to activity_logs
    await db.insert(activityLogs).values({
      userId: adminCheck.userId,
      action: "impersonation_stop",
      description: `Admin stopped impersonating user "${context.targetEmail}" (${context.targetUserId}) after ${durationMinutes} minute(s)`,
      metadata: JSON.stringify({
        targetUserId: context.targetUserId,
        targetEmail: context.targetEmail,
        adminUserId: context.adminUserId,
        durationMinutes,
      }),
      ipAddress,
      userAgent,
    });

    // 7. Revalidate
    revalidatePath("/", "layout");

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[stopImpersonationAction] Error:", error);
    // Always try to clear cookie on error
    await clearImpersonationCookie();
    return { success: false, error: t("stopError") };
  }
}

// =============================================================================
// GET IMPERSONATED USER PROFILE
// =============================================================================

/**
 * Fetch the full profile of the currently impersonated user.
 * Uses the service role client to bypass RLS.
 *
 * @returns The impersonated user's profile data
 */
export async function getImpersonatedUserProfile(): Promise<
  ActionResult<ImpersonatedUserProfile>
> {
  const t = await getTranslations("Admin.Impersonation");
  try {
    // 1. Verify super-admin
    const adminCheck = await verifySuperAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    // 2. Get impersonation context
    const context = await getImpersonationContext();
    if (!context.isImpersonating || !context.targetUserId) {
      return { success: false, error: t("noActiveSession") };
    }

    // 3. Fetch profile via service role (bypasses RLS)
    const [targetProfile] = await db
      .select({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        avatarUrl: profiles.avatarUrl,
        subscriptionTier: profiles.subscriptionTier,
        subscriptionStatus: profiles.subscriptionStatus,
        role: profiles.role,
        onboardingCompleted: profiles.onboardingCompleted,
        createdAt: profiles.createdAt,
      })
      .from(profiles)
      .where(eq(profiles.id, context.targetUserId))
      .limit(1);

    if (!targetProfile) {
      // User was deleted during impersonation — clean up
      await clearImpersonationCookie();
      return { success: false, error: t("userNoLongerExists") };
    }

    return { success: true, data: targetProfile };
  } catch (error) {
    console.error("[getImpersonatedUserProfile] Error:", error);
    return {
      success: false,
      error: t("fetchProfileError"),
    };
  }
}

// =============================================================================
// GET IMPERSONATION STATUS
// =============================================================================

/**
 * Get the current impersonation status.
 * Safe to call from any server component or action.
 *
 * @returns Current impersonation context
 */
export async function getImpersonationStatusAction(): Promise<
  ActionResult<ImpersonationContext>
> {
  try {
    const context = await getImpersonationContext();
    return { success: true, data: context };
  } catch (error) {
    console.error("[getImpersonationStatusAction] Error:", error);
    return {
      success: true,
      data: { isImpersonating: false },
    };
  }
}

// =============================================================================
// IMPERSONATED DATA FETCHER
// =============================================================================

/**
 * Fetch the Supabase auth user data for the impersonated user.
 * Uses the admin API for full access to auth metadata.
 *
 * @returns Target user's auth data from Supabase
 */
export async function getImpersonatedAuthUser(): Promise<
  ActionResult<{
    id: string;
    email: string | undefined;
    phone: string | undefined;
    createdAt: string;
    lastSignInAt: string | undefined;
    emailConfirmedAt: string | undefined;
    appMetadata: Record<string, unknown>;
    userMetadata: Record<string, unknown>;
  }>
> {
  const t = await getTranslations("Admin.Impersonation");
  try {
    // 1. Verify super-admin
    const adminCheck = await verifySuperAdmin();
    if (!adminCheck.success) {
      return adminCheck;
    }

    // 2. Get impersonation context
    const context = await getImpersonationContext();
    if (!context.isImpersonating || !context.targetUserId) {
      return { success: false, error: t("noActiveSession") };
    }

    // 3. Fetch via Supabase admin API
    const supabase = await createServiceRoleClient();
    const { data, error } = await supabase.auth.admin.getUserById(
      context.targetUserId,
    );

    if (error || !data.user) {
      return {
        success: false,
        error: t("fetchAuthUserError"),
      };
    }

    const user = data.user;
    return {
      success: true,
      data: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at ?? undefined,
        emailConfirmedAt: user.email_confirmed_at ?? undefined,
        appMetadata: user.app_metadata ?? {},
        userMetadata: user.user_metadata ?? {},
      },
    };
  } catch (error) {
    console.error("[getImpersonatedAuthUser] Error:", error);
    return { success: false, error: t("fetchAuthUserError") };
  }
}
