/**
 * =============================================================================
 * ONBOARDING
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity";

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
export async function GET() {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
    console.error("Onboarding GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch onboarding status" },
      { status: 500 },
    );
  }
}

// PATCH /api/user/onboarding - Update onboarding progress
/**
 * Handles PATCH requests for user onboarding.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function PATCH(request: Request) {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { step, completed } = await request.json();

    const updates: { onboardingStep?: number; onboardingCompleted?: boolean } =
      {};

    if (typeof step === "number") {
      updates.onboardingStep = step;
    }
    if (typeof completed === "boolean") {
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
        action: "onboarding_completed",
        description: "User completed onboarding flow",
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Onboarding PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update onboarding" },
      { status: 500 },
    );
  }
}
