/**
 * =============================================================================
 * ONBOARDING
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
 * ONBOARDING SERVER ACTIONS
 * =============================================================================
 *
 * Server actions for user onboarding flow management.
 * =============================================================================
 */

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles, activityLogs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  onboardingSchemas,
  type CompleteStepInput,
  type OnboardingPreferencesInput,
} from "@/lib/validations";

// -----------------------------------------------------------------------------
// COMPLETE STEP
// -----------------------------------------------------------------------------

/**
 * Marks an onboarding step as complete.
 */
export async function completeOnboardingStep(input: CompleteStepInput) {
  // Validate input
  const parsed = onboardingSchemas.completeStep.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const { step } = parsed.data;

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Update onboarding step
    await db
      .update(profiles)
      .set({
        onboardingStep: step,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, user.id));

    revalidatePath("/onboarding");
    revalidatePath("/dashboard");

    return { success: true, step };
  } catch (error) {
    console.error("[completeOnboardingStep] Error:", error);
    return { success: false, error: "Failed to update onboarding step" };
  }
}

// -----------------------------------------------------------------------------
// COMPLETE ONBOARDING
// -----------------------------------------------------------------------------

/**
 * Marks onboarding as fully complete.
 */
export async function completeOnboarding() {
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Mark onboarding complete
    await db
      .update(profiles)
      .set({
        onboardingCompleted: true,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, user.id));

    // Log activity
    await db.insert(activityLogs).values({
      userId: user.id,
      action: "onboarding_completed",
      description: "User completed onboarding",
    });

    revalidatePath("/onboarding");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    console.error("[completeOnboarding] Error:", error);
    return { success: false, error: "Failed to complete onboarding" };
  }
}

// -----------------------------------------------------------------------------
// SKIP ONBOARDING
// -----------------------------------------------------------------------------

/**
 * Allows user to skip onboarding.
 */
export async function skipOnboarding(reason?: string) {
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Mark as complete (skipped)
    await db
      .update(profiles)
      .set({
        onboardingCompleted: true,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, user.id));

    // Log activity
    await db.insert(activityLogs).values({
      userId: user.id,
      action: "onboarding_skipped",
      description: reason || "User skipped onboarding",
    });

    revalidatePath("/onboarding");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    console.error("[skipOnboarding] Error:", error);
    return { success: false, error: "Failed to skip onboarding" };
  }
}

// -----------------------------------------------------------------------------
// SAVE PREFERENCES
// -----------------------------------------------------------------------------

/**
 * Saves user preferences during onboarding.
 */
export async function saveOnboardingPreferences(
  input: OnboardingPreferencesInput,
) {
  // Validate input
  const parsed = onboardingSchemas.preferences.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Store preferences in activity log (could be a dedicated preferences table)
    await db.insert(activityLogs).values({
      userId: user.id,
      action: "onboarding_preferences_saved",
      description: "User saved onboarding preferences",
      metadata: JSON.stringify(parsed.data),
    });

    return { success: true };
  } catch (error) {
    console.error("[saveOnboardingPreferences] Error:", error);
    return { success: false, error: "Failed to save preferences" };
  }
}

// -----------------------------------------------------------------------------
// GET ONBOARDING STATUS
// -----------------------------------------------------------------------------

/**
 * Gets the current user's onboarding status.
 */
export async function getOnboardingStatus() {
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  try {
    const [profile] = await db
      .select({
        step: profiles.onboardingStep,
        completed: profiles.onboardingCompleted,
      })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    return profile || { step: 0, completed: false };
  } catch (error) {
    console.error("[getOnboardingStatus] Error:", error);
    return null;
  }
}
