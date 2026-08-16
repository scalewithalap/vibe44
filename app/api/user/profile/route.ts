/**
 * =============================================================================
 * PROFILE
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const updateProfileSchema = z.object({
  fullName: z.string().min(1).max(100).optional(),
  avatarUrl: z.url().optional().nullable(),
  tagline: z.string().max(200).optional().nullable(),
  experienceLevel: z
    .enum(["beginner", "intermediate", "expert"])
    .optional()
    .nullable(),
  goals: z.array(z.string()).optional().nullable(),
  productUsage: z
    .enum(["personal", "freelance", "startup", "enterprise"])
    .optional()
    .nullable(),
});

/**
 * =============================================================================
 * USER PROFILE API
 * =============================================================================
 *
 * Manage user profile information.
 *
 * GET   - Get current user profile
 * PATCH - Update profile details (name, avatar)
 * =============================================================================
 */
export async function GET(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [profile] = await db
      .select({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        avatarUrl: profiles.avatarUrl,
        tagline: profiles.tagline,
        role: profiles.role,
        subscriptionTier: profiles.subscriptionTier,
        onboardingCompleted: profiles.onboardingCompleted,
        onboardingStep: profiles.onboardingStep,
        experienceLevel: profiles.experienceLevel,
        goals: profiles.goals,
        productUsage: profiles.productUsage,
        createdAt: profiles.createdAt,
        updatedAt: profiles.updatedAt,
      })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile) {
      return NextResponse.json({ error: t("userNotFound") }, { status: 404 });
    }

    // Get auth provider — use real user metadata only when not impersonating
    const isImpersonating = effectiveUserId !== user.id;
    const authProvider = isImpersonating
      ? "unknown"
      : user.app_metadata?.provider ||
        user.identities?.[0]?.provider ||
        "email";

    const enrichedProfile = {
      ...profile,
      fullName: profile.fullName,
      avatarUrl: profile.avatarUrl,
      email: profile.email,
      authProvider,
      isImpersonating,
    };

    return NextResponse.json(enrichedProfile);
  } catch (error) {
    log.error("Profile GET error:", error);
    captureError(error, "get_profile");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

// PATCH /api/user/profile - Update user profile
/**
 * Handles PATCH requests for user profile.
 * Supports impersonation — updates the effective user's profile when
 * a super-admin has an active impersonation session.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function PATCH(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: t("invalidInput") },
        { status: 400 },
      );
    }

    const updates = parsed.data;

    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [updated] = await db
      .update(profiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(profiles.id, effectiveUserId))
      .returning({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        avatarUrl: profiles.avatarUrl,
        onboardingCompleted: profiles.onboardingCompleted,
        updatedAt: profiles.updatedAt,
      });

    // Log activity for profile updates
    const { logActivity } = await import("@/lib/activity");
    const changedFields = Object.keys(updates);
    await logActivity({
      userId: user.id,
      action: "profile_update",
      description: `Updated profile fields: ${changedFields.join(", ")}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        changedFields,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    log.error("Profile PATCH error:", error);
    captureError(error, "update_profile");
    return NextResponse.json({ error: t("updateFailed") }, { status: 500 });
  }
}
