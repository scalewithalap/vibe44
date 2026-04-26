/**
 * =============================================================================
 * AVATAR
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { config } from "@/lib/config";
import { isStorageEnabled } from "@/lib/config/app";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { z } from "zod";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const avatarUploadSchema = z.object({
  contentType: z.string().min(1),
  fileSize: z.number().int().nonnegative().optional(),
});

const avatarConfirmSchema = z.object({
  publicUrl: z.url(),
});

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
export async function POST(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    // Feature gate: uploads
    if (!isStorageEnabled()) {
      return NextResponse.json(
        { error: "File uploads are not enabled" },
        { status: 403 },
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = avatarUploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: t("invalidRequest") + ". Required: { contentType }" },
        { status: 400 },
      );
    }

    const { contentType, fileSize } = parsed.data;

    // Validate content type
    if (
      !config.storage.allowedImageTypes.includes(
        contentType as (typeof config.storage.allowedImageTypes)[number],
      )
    ) {
      return NextResponse.json(
        {
          error: t("invalidFile", {
            types: config.storage.allowedImageTypes.join(", "),
          }),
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
        { error: t("fileTooLarge", { max: maxMB }) },
        { status: 400 },
      );
    }

    // Generate path and presigned URL
    const fileExt = contentType.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
    const path = `${user.id}/avatar.${fileExt}`;

    // Use service role client for storage operations to bypass RLS.
    // Auth is already validated above via the anon-key client.
    // createSignedUploadUrl triggers an internal INSERT on storage.objects
    // that fails RLS with the anon-key client because the owner column
    // isn't set during presigned URL generation.
    const adminClient = createServiceRoleClient();
    const { data, error } = await adminClient.storage
      .from("avatars")
      .createSignedUploadUrl(path, { upsert: true });

    if (error || !data) {
      log.error("Avatar presigned URL error:", error);
      captureError(error, "avatar_presigned_url");
      return NextResponse.json(
        { error: t("generateUrlFailed") },
        { status: 500 },
      );
    }

    const {
      data: { publicUrl },
    } = adminClient.storage.from("avatars").getPublicUrl(path);

    return NextResponse.json({
      signedUrl: data.signedUrl,
      token: data.token,
      path,
      publicUrl,
    });
  } catch (error) {
    log.error("Avatar POST error:", error);
    captureError(error, "avatar_upload_init");
    return NextResponse.json({ error: t("uploadFailed") }, { status: 500 });
  }
}

// PATCH /api/user/avatar — Confirm upload, update DB
/**
 * Handles PATCH requests for user avatar.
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

    const body = await request.json().catch(() => null);
    const parsed = avatarConfirmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: t("invalidRequest") + ". Required: { publicUrl }" },
        { status: 400 },
      );
    }

    const { publicUrl } = parsed.data;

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

    const { revalidatePath, revalidateTag } = await import("next/cache");
    const { CACHE_TAGS } = await import("@/lib/config/cache");

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    revalidateTag(CACHE_TAGS.user, "max");

    return NextResponse.json({ avatarUrl });
  } catch (error) {
    log.error("Avatar PATCH error:", error);
    captureError(error, "avatar_upload_confirm");
    return NextResponse.json({ error: t("updateFailed") }, { status: 500 });
  }
}

// DELETE /api/user/avatar — Remove avatar
/**
 * Handles DELETE requests for user avatar.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function DELETE(request: NextRequest) {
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

    // Remove from storage (ignore errors if file doesn't exist)
    // Use service role client to bypass RLS for deletion
    const adminClient = createServiceRoleClient();
    await adminClient.storage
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

    const { revalidatePath, revalidateTag } = await import("next/cache");
    const { CACHE_TAGS } = await import("@/lib/config/cache");

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    revalidateTag(CACHE_TAGS.user, "max");

    return NextResponse.json({ success: true });
  } catch (error) {
    log.error("Avatar delete error:", error);
    captureError(error, "avatar_delete");
    return NextResponse.json({ error: t("deleteFailed") }, { status: 500 });
  }
}
