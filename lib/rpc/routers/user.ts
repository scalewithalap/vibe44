/**
 * =============================================================================
 * oRPC — USER ROUTER
 * =============================================================================
 *
 * User profile read/update via oRPC procedures.
 * =============================================================================
 */

import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { protectedProcedure } from "../server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";

// -----------------------------------------------------------------------------
// SCHEMAS
// -----------------------------------------------------------------------------

const UpdateProfileSchema = z.object({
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

// -----------------------------------------------------------------------------
// PROCEDURES
// -----------------------------------------------------------------------------

/**
 * Get Profile.
 */
export const getProfile = protectedProcedure.handler(async ({ context }) => {
  const t = await getTranslations("Common.serverErrors");
  const [profile] = await db
    .select({
      id: profiles.id,
      email: profiles.email,
      fullName: profiles.fullName,
      avatarUrl: profiles.avatarUrl,
      tagline: profiles.tagline,
      subscriptionTier: profiles.subscriptionTier,
      subscriptionStatus: profiles.subscriptionStatus,
      onboardingCompleted: profiles.onboardingCompleted,
      onboardingStep: profiles.onboardingStep,
      experienceLevel: profiles.experienceLevel,
      goals: profiles.goals,
      productUsage: profiles.productUsage,
      role: profiles.role,
      activeOrgId: profiles.activeOrgId,
      createdAt: profiles.createdAt,
      updatedAt: profiles.updatedAt,
    })
    .from(profiles)
    .where(eq(profiles.id, context.user.effectiveUserId));

  if (!profile) {
    throw new ORPCError("NOT_FOUND", { message: t("profileNotFound") });
  }

  return profile;
});

/**
 * Update Profile.
 */
export const updateProfile = protectedProcedure
  .input(UpdateProfileSchema)
  .handler(async ({ input, context }) => {
    const [updated] = await db
      .update(profiles)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(profiles.id, context.user.effectiveUserId))
      .returning();

    return updated;
  });

// -----------------------------------------------------------------------------
// ROUTER
// -----------------------------------------------------------------------------

/**
 * User Router.
 */
export const userRouter = {
  getProfile,
  updateProfile,
};
