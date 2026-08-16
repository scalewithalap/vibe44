/**
 * =============================================================================
 * DOWNLOAD ENDPOINT
 * =============================================================================
 *
 * Secure file download via token-based URL.
 * Validates the download token and redirects to a signed storage URL.
 *
 * GET /api/downloads/[token]
 *
 * SECURITY:
 * - Token validated against purchases table
 * - Expiry enforced
 * - Rate-limited to prevent abuse
 * - Signed URLs have their own 1-hour TTL
 *
 * @see lib/downloads/index.ts for token validation logic
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { validateAndResolveDownloadToken } from "@/lib/downloads";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";
import { isDigitalProductsEnabled } from "@/lib/config/app";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { getTranslations } from "next-intl/server";

export const dynamic = "force-dynamic";

/**
 * Handles GET requests for file downloads.
 * Validates the token and redirects to the signed download URL.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Feature flag check
    if (!isDigitalProductsEnabled()) {
      return NextResponse.json(
        { error: t("featureDisabled") },
        { status: 403 },
      );
    }

    // Rate limit to prevent abuse (IP-based, free tier)
    const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const { token } = await params;

    if (!token || token.length < 10) {
      return NextResponse.json(
        { error: t("invalidRequest") },
        { status: 400 },
      );
    }

    // Validate token and get signed download URL
    const resolution = await validateAndResolveDownloadToken(token);

    if (!resolution.success) {
      return NextResponse.json(
        { error: resolution.error },
        { status: resolution.statusCode || 400 },
      );
    }

    // Redirect to the signed download URL (302 temporary redirect)
    // The signed URL handles the actual file delivery
    return NextResponse.redirect(resolution.downloadUrl!, 302);
  } catch (error) {
    log.error("[Downloads] Unexpected error:", error);
    captureError(error, "download_file");
    return NextResponse.json(
      { error: t("downloadFailed") },
      { status: 500 },
    );
  }
}
