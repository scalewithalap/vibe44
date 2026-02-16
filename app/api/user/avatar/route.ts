/**
 * =============================================================================
 * AVATAR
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
import { config } from "@/lib/config";

/**
 * =============================================================================
 * USER AVATAR API (Presigned URL Pattern)
 * =============================================================================
 *
 * POST   - Generate a presigned upload URL for the avatars bucket
 * PATCH  - Confirm upload complete → update DB + log activity
 * DELETE - Remove current avatar from storage + DB
 * =============================================================================
 */

// POST /api/user/avatar — Generate presigned URL for avatar upload
/**
 * Handles POST requests for user avatar.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: Request) {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body.contentType !== "string") {
      return NextResponse.json(
        { error: "Invalid request. Required: { contentType }" },
        { status: 400 },
      );
    }

    const { contentType, fileSize } = body as {
      contentType: string;
      fileSize?: number;
    };

    // Validate content type
    if (
      !config.storage.allowedImageTypes.includes(
        contentType as (typeof config.storage.allowedImageTypes)[number],
      )
    ) {
      return NextResponse.json(
        {
          error: `Invalid file type. Allowed: ${config.storage.allowedImageTypes.join(", ")}`,
        },
        { status: 400 },
      );
    }

    // Validate file size if provided
    if (fileSize && fileSize > config.storage.maxAvatarSizeBytes) {
      const maxMB = Math.round(
        config.storage.maxAvatarSizeBytes / (1024 * 1024),
      );
      return NextResponse.json(
        { error: `File too large. Maximum ${maxMB}MB for avatars.` },
        { status: 400 },
      );
    }

    // Generate path and presigned URL
    const fileExt = contentType.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
    const path = `${user.id}/avatar.${fileExt}`;

    const { data, error } = await supabase.storage
      .from("avatars")
      .createSignedUploadUrl(path, { upsert: true });

    if (error || !data) {
      console.error("Avatar presigned URL error:", error);
      return NextResponse.json(
        { error: "Failed to generate upload URL" },
        { status: 500 },
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(path);

    return NextResponse.json({
      signedUrl: data.signedUrl,
      token: data.token,
      path,
      publicUrl,
    });
  } catch (error) {
    console.error("Avatar POST error:", error);
    return NextResponse.json(
      { error: "Failed to process avatar upload" },
      { status: 500 },
    );
  }
}

// PATCH /api/user/avatar — Confirm upload, update DB
/**
 * Handles PATCH requests for user avatar.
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

    const body = await request.json().catch(() => null);
    if (!body || typeof body.publicUrl !== "string") {
      return NextResponse.json(
        { error: "Invalid request. Required: { publicUrl }" },
        { status: 400 },
      );
    }

    const { publicUrl } = body as { publicUrl: string };

    // Update profile with cache-busted URL
    const avatarUrl = `${publicUrl}?t=${Date.now()}`;
    await db
      .update(profiles)
      .set({ avatarUrl, updatedAt: new Date() })
      .where(eq(profiles.id, user.id));

    // Log activity
    await logActivity({
      userId: user.id,
      action: "avatar_upload",
      description: "Profile avatar updated",
    });

    return NextResponse.json({ avatarUrl });
  } catch (error) {
    console.error("Avatar PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update avatar" },
      { status: 500 },
    );
  }
}

// DELETE /api/user/avatar — Remove avatar
/**
 * Handles DELETE requests for user avatar.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function DELETE() {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Remove from storage (ignore errors if file doesn't exist)
    await supabase.storage
      .from("avatars")
      .remove([
        `${user.id}/avatar.jpg`,
        `${user.id}/avatar.png`,
        `${user.id}/avatar.webp`,
      ]);

    // Update profile
    await db
      .update(profiles)
      .set({ avatarUrl: null, updatedAt: new Date() })
      .where(eq(profiles.id, user.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Avatar delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete avatar" },
      { status: 500 },
    );
  }
}
