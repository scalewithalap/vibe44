/**
 * =============================================================================
 * ONBOARDING
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { logActivity } from "@/lib/activity";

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
export async function GET() {
  try {
    const supabase = await createClient();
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
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = updateOnboardingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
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
