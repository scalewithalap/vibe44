/**
 * =============================================================================
 * UPLOAD
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { config } from "@/lib/config";
import { isStorageEnabled } from "@/lib/config/app";
import { secureRandomString } from "@/lib/security/crypto";
import { getPricingTier, getDefaultTierId } from "@/lib/config/pricing";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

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
export async function POST(request: NextRequest) {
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

    // ── Auth ──────────────────────────────────────────────────────────────
    const supabase = await createClient();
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
        { error: "Invalid storage bucket" },
        { status: 400 },
      );
    }

    // ── Storage Quota Enforcement ────────────────────────────────────────
    // Enforce the storageMB limit from the user's pricing tier.
    // -1 means unlimited; 0 means no storage allowed.
    try {
      const [profile] = await db
        .select({ subscriptionTier: profiles.subscriptionTier })
        .from(profiles)
        .where(eq(profiles.id, user.id));

      const tierId = profile?.subscriptionTier || getDefaultTierId();
      const tierData = getPricingTier(tierId);
      const storageLimitMB = tierData?.limits?.storageMB ?? 1024;

      // Only enforce if limit is not unlimited (-1)
      if (storageLimitMB !== -1) {
        const fileSizeMB = fileSize / (1024 * 1024);

        // Quick reject: single file exceeds remaining quota entirely
        if (fileSizeMB > storageLimitMB) {
          return NextResponse.json(
            {
              error: `File exceeds storage limit. Your plan allows ${storageLimitMB} MB.`,
            },
            { status: 403 },
          );
        }

        // Estimate current storage usage from the user's folders across ALL allowed buckets
        const bucketUsages = await Promise.all(
          config.storage.allowedBuckets.map(async (b) => {
            const { data: files } = await supabase.storage
              .from(b)
              .list(user.id, { limit: 1000 });

            if (!files) return 0;
            return files.reduce(
              (sum, f) => sum + (f.metadata?.size ?? 0) / (1024 * 1024),
              0,
            );
          }),
        );

        const currentUsageMB = bucketUsages.reduce(
          (total, usage) => total + usage,
          0,
        );

        if (currentUsageMB + fileSizeMB > storageLimitMB) {
          return NextResponse.json(
            {
              error: `Storage limit exceeded. Used: ${Math.round(currentUsageMB)} MB / ${storageLimitMB} MB.`,
            },
            { status: 403 },
          );
        }
      }
    } catch (quotaError) {
      // Non-blocking: log but don't reject the upload on quota-check failure
      log.error("[upload] Storage quota check failed:", quotaError);
      captureError(quotaError, "upload_quota_check");
    }

    // Validate content type
    const allowedTypes =
      bucket === "avatars"
        ? config.storage.allowedImageTypes
        : config.storage.allowedFileTypes;

    if (!(allowedTypes as ReadonlyArray<string>).includes(contentType)) {
      return NextResponse.json(
        { error: "Unsupported file type" },
        { status: 400 },
      );
    }

    // Validate file size
    // SECURITY: fileSize is client-reported and CANNOT be trusted for enforcement.
    // The actual file travels directly from the browser to Supabase Storage via the
    // presigned URL — it never passes through this server. Supabase Storage bucket-level
    // file size limits are the true server-side enforcement. This check provides:
    //   1. Fast client feedback (reject obviously oversized uploads before signing)
    //   2. An absolute ceiling to prevent abuse of the presigned URL signing endpoint
    const ABSOLUTE_MAX_BYTES = 50 * 1024 * 1024; // 50MB hard ceiling
    const maxSize =
      bucket === "avatars"
        ? config.storage.maxAvatarSizeBytes
        : config.storage.maxFileSizeBytes;

    if (!Number.isInteger(fileSize) || fileSize <= 0) {
      return NextResponse.json({ error: "Invalid file size" }, { status: 400 });
    }

    if (fileSize > ABSOLUTE_MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds absolute maximum of 50MB" },
        { status: 400 },
      );
    }

    if (fileSize > maxSize) {
      const maxMB = Math.round(maxSize / (1024 * 1024));
      return NextResponse.json(
        { error: `File too large. Maximum ${maxMB}MB allowed.` },
        { status: 400 },
      );
    }

    // ── Generate Presigned URL ───────────────────────────────────────────
    const fileExt = filename.split(".").pop() || "bin";
    const path = `${user.id}/${Date.now()}-${secureRandomString(7)}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUploadUrl(path);

    if (error || !data) {
      log.error("Presigned URL error:", error);
      captureError(error, "upload_presigned_url");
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
    log.error("Upload API error:", error);
    captureError(error, "upload_api");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
