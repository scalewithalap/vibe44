/**
 * =============================================================================
 * PROFILE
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
      .select()
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Get auth provider - check identities first (for OAuth), then app_metadata
    const authProvider =
      user.identities?.[0]?.provider || user.app_metadata?.provider || "email";

    return NextResponse.json({
      ...profile,
      authProvider,
    });
  } catch (error) {
    console.error("Profile GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 },
    );
  }
}

// PATCH /api/user/profile - Update user profile
/**
 * Handles PATCH requests for user profile.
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
    const parsed = updateProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile data", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const updates = parsed.data;

    const [updated] = await db
      .update(profiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(profiles.id, user.id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Profile PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 },
    );
  }
}
