/**
 * =============================================================================
 * ONBOARDING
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
import { z } from "zod";
import { logActivity } from "@/lib/activity";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";


import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const updateOnboardingSchema = z.object({
  step: z.number().int().nonnegative().optional(),
  completed: z.boolean().optional(),
});

/**
 * =============================================================================
 * USER ONBOARDING API
 * =============================================================================
 *
 * Manage user onboarding status and progress.
 *
 * GET   - Get current onboarding status (step, completed)
 * PATCH - Update onboarding progress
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
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    const [profile] = await db
      .select({
        onboardingCompleted: profiles.onboardingCompleted,
        onboardingStep: profiles.onboardingStep,
      })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    return NextResponse.json({
      completed: profile?.onboardingCompleted ?? false,
      currentStep: profile?.onboardingStep ?? 0,
    });
  } catch (error) {
    log.error("Onboarding GET error:", error);
    captureError(error, "get_onboarding");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

// PATCH /api/user/onboarding - Update onboarding progress
/**
 * Handles PATCH requests for user onboarding.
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
    const parsed = updateOnboardingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: t("invalidRequest") },
        { status: 400 },
      );
    }

    const { step, completed } = parsed.data;

    const updates: { onboardingStep?: number; onboardingCompleted?: boolean } =
      {};

    if (step !== undefined) {
      updates.onboardingStep = step;
    }
    if (completed !== undefined) {
      updates.onboardingCompleted = completed;
    }

    await db
      .update(profiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(profiles.id, user.id));

    // Log if completed
    if (completed) {
      await logActivity({
        userId: user.id,
        action: "onboarding_preferences_saved",
        description: "User's onboarding preferences have been saved",
      });
      await logActivity({
        userId: user.id,
        action: "onboarding_completed",
        description: "User completed onboarding flow",
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    log.error("Onboarding PATCH error:", error);
    captureError(error, "update_onboarding");
    return NextResponse.json({ error: t("updateFailed") }, { status: 500 });
  }
}
