/**
 * =============================================================================
 * ONBOARDING
 * =============================================================================
 *
 * Server Action.
 *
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
import { requireUser, getUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { captureError } from "@/lib/system/sentry";
import { log } from "@/lib/system/logger";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import {
  getOnboardingSchemas,
  type CompleteStepInput,
  type OnboardingPreferencesInput,
} from "@/lib/validations";
import { getTranslations } from "next-intl/server";
import { logActivity } from "@/lib/activity";

// -----------------------------------------------------------------------------
// COMPLETE STEP
// -----------------------------------------------------------------------------

/**
 * Marks an onboarding step as complete.
 */
export async function completeOnboardingStep(input: CompleteStepInput) {
  const t = await getTranslations("Auth.serverActions");

  // Authenticate user
  const user = await requireUser();

  // Validate input
  const parsed = getOnboardingSchemas().completeStep.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: t("invalidInput") };
  }

  const { step } = parsed.data;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Update onboarding step
    await db
      .update(profiles)
      .set({
        onboardingStep: step,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, effectiveUserId));

    revalidatePath("/onboarding");
    revalidatePath("/dashboard");

    return { success: true, step };
  } catch (error) {
    captureError(error, "completeOnboardingStep");
    log.error("[completeOnboardingStep] Error:", error);
    return { success: false, error: t("onboardingUpdateError") };
  }
}

// -----------------------------------------------------------------------------
// COMPLETE ONBOARDING
// -----------------------------------------------------------------------------

/**
 * Marks onboarding as fully complete.
 */
export async function completeOnboarding() {
  const t = await getTranslations("Auth.serverActions");
  // Authenticate user
  const user = await requireUser();

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Mark onboarding complete
    await db
      .update(profiles)
      .set({
        onboardingCompleted: true,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, effectiveUserId));

    // Log activity
    await logActivity({
      userId: user.id,
      action: "onboarding_completed",
      description: "User completed onboarding",
    });

    revalidatePath("/onboarding");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    captureError(error, "completeOnboarding");
    log.error("[completeOnboarding] Error:", error);
    return { success: false, error: t("onboardingCompleteError") };
  }
}

// -----------------------------------------------------------------------------
// SKIP ONBOARDING
// -----------------------------------------------------------------------------

/**
 * Allows user to skip onboarding.
 */
export async function skipOnboarding(reason?: string) {
  const t = await getTranslations("Auth.serverActions");

  // Authenticate user
  const user = await requireUser();

  // Validate optional reason
  const skipSchema = z.object({
    reason: z.string().max(500).trim().optional(),
  });
  const parsed = skipSchema.safeParse({ reason });
  const safeReason = parsed.success ? parsed.data.reason : undefined;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Mark as complete (skipped)
    await db
      .update(profiles)
      .set({
        onboardingCompleted: true,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, effectiveUserId));

    // Log activity
    await logActivity({
      userId: user.id,
      action: "onboarding_skipped",
      description: safeReason || "User skipped onboarding",
    });

    revalidatePath("/onboarding");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    captureError(error, "skipOnboarding");
    log.error("[skipOnboarding] Error:", error);
    return { success: false, error: t("onboardingSkipError") };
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
  const t = await getTranslations("Auth.serverActions");

  // Authenticate user
  const user = await requireUser();

  // Validate input
  const parsed = getOnboardingSchemas().preferences.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: t("invalidInput") };
  }

  try {
    // Store preferences in activity log
    await logActivity({
      userId: user.id,
      action: "onboarding_preferences_saved",
      description: "User saved onboarding preferences",
      metadata: parsed.data as unknown as Record<string, unknown>,
    });

    return { success: true };
  } catch (error) {
    captureError(error, "saveOnboardingPreferences");
    log.error("[saveOnboardingPreferences] Error:", error);
    return { success: false, error: t("preferencesSaveError") };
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
  const user = await getUser();

  if (!user) {
    return null;
  }

  try {
    // Use effective user ID for impersonation support
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [profile] = await db
      .select({
        step: profiles.onboardingStep,
        completed: profiles.onboardingCompleted,
      })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    return profile || { step: 0, completed: false };
  } catch (error) {
    captureError(error, "getOnboardingStatus");
    log.error("[getOnboardingStatus] Error:", error);
    return null;
  }
}
