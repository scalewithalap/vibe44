/**
 * =============================================================================
 * UPLOAD
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { config } from "@/lib/config";

/**
 * =============================================================================
 * FILE UPLOAD API — Presigned URL Generator
 * =============================================================================
 *
 * Generates presigned upload URLs for direct client-to-Supabase uploads.
 * The file never passes through the server — only metadata is validated here.
 *
 * POST /api/upload
 * Body: { bucket, filename, contentType, fileSize }
 * Returns: { signedUrl, token, path, publicUrl }
 * =============================================================================
 */

type AllowedBucket = (typeof config.storage.allowedBuckets)[number];

/**
 * Handles POST requests for upload.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: Request) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ── Parse & Validate ─────────────────────────────────────────────────
    const body = await request.json().catch(() => null);
    if (
      !body ||
      typeof body.bucket !== "string" ||
      typeof body.filename !== "string" ||
      typeof body.contentType !== "string" ||
      typeof body.fileSize !== "number"
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid request. Required: { bucket, filename, contentType, fileSize }",
        },
        { status: 400 },
      );
    }

    const { bucket, filename, contentType, fileSize } = body as {
      bucket: string;
      filename: string;
      contentType: string;
      fileSize: number;
    };

    // Validate bucket
    if (!config.storage.allowedBuckets.includes(bucket as AllowedBucket)) {
      return NextResponse.json(
        {
          error: `Invalid bucket "${bucket}". Allowed: ${config.storage.allowedBuckets.join(", ")}`,
        },
        { status: 400 },
      );
    }

    // Validate content type
    const allowedTypes =
      bucket === "avatars"
        ? config.storage.allowedImageTypes
        : config.storage.allowedFileTypes;

    if (!(allowedTypes as ReadonlyArray<string>).includes(contentType)) {
      return NextResponse.json(
        {
          error: `Invalid file type "${contentType}". Allowed: ${allowedTypes.join(", ")}`,
        },
        { status: 400 },
      );
    }

    // Validate file size
    const maxSize =
      bucket === "avatars"
        ? config.storage.maxAvatarSizeBytes
        : config.storage.maxFileSizeBytes;

    if (fileSize > maxSize) {
      const maxMB = Math.round(maxSize / (1024 * 1024));
      return NextResponse.json(
        { error: `File too large. Maximum ${maxMB}MB allowed.` },
        { status: 400 },
      );
    }

    // ── Generate Presigned URL ───────────────────────────────────────────
    const fileExt = filename.split(".").pop() || "bin";
    const path = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUploadUrl(path);

    if (error || !data) {
      console.error("Presigned URL error:", error);
      return NextResponse.json(
        { error: "Failed to generate upload URL" },
        { status: 500 },
      );
    }

    // Build public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(path);

    return NextResponse.json({
      signedUrl: data.signedUrl,
      token: data.token,
      path,
      publicUrl,
    });
  } catch (error) {
    console.error("Upload API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
