/**
 * =============================================================================
 * oRPC — USER ROUTER
 * =============================================================================
 *
 * User profile read/update via oRPC procedures.
 * =============================================================================
 */

import { z } from "zod";
import { protectedProcedure } from "../server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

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
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, context.user.id));

  if (!profile) {
    throw new Error("Profile not found");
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
      .where(eq(profiles.id, context.user.id))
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
