/**
 * =============================================================================
 * PUBLIC LEGAL DOCUMENTS API
 * =============================================================================
 *
 * GET /api/legal/[type] - Get published legal document by type
 *
 * Types: privacy_policy, terms_of_service, cookie_policy, refund_policy
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { getPublishedLegalDocument } from "@/lib/legal-generator";
import type { LegalDocType } from "@/lib/db/schema";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { getTranslations } from "next-intl/server";

export const dynamic = "force-dynamic";

const VALID_TYPES: LegalDocType[] = [
  "privacy_policy",
  "terms_of_service",
  "cookie_policy",
  "refund_policy",
];

// GET /api/legal/[type]?locale=en - Get published legal document
/**
 * Handles GET requests for legal [type].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ type: string }> },
) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const { type } = await params;
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get("locale") || "en";

    if (!VALID_TYPES.includes(type as LegalDocType)) {
      return NextResponse.json(
        { error: t("invalidRequest") },
        { status: 400 },
      );
    }

    const document = await getPublishedLegalDocument(
      type as LegalDocType,
      locale,
    );

    if (!document) {
      return NextResponse.json(
        { error: t("documentNotFound") },
        { status: 404 },
      );
    }

    return NextResponse.json({
      id: document.id,
      type: document.type,
      title: document.title,
      content: document.content,
      version: document.version,
      locale: document.locale,
      publishedAt: document.publishedAt,
    });
  } catch (error) {
    log.error("Legal document GET error:", error);
    captureError(error, "get_legal_document");
    return NextResponse.json(
      { error: t("unexpectedError") },
      { status: 500 },
    );
  }
}
