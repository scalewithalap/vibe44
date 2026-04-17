/**
 * =============================================================================
 * PUBLIC LEGAL DOCUMENT API
 * =============================================================================
 *
 * Serves published legal documents (Privacy Policy, Terms of Service, etc.)
 * by type and locale. No auth required — legal pages must be publicly
 * accessible for compliance.
 *
 * GET /api/legal?type=privacy_policy&locale=en
 *
 * @module app/api/legal/route
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generatedLegalDocs } from "@/lib/db/schema/legal";
import { eq, and } from "drizzle-orm";
import { edgeRateLimit } from "@/lib/ratelimit";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// -----------------------------------------------------------------------------
// GET — Fetch published legal document
// -----------------------------------------------------------------------------

export async function GET(req: NextRequest) {
  // Rate limit by IP — generous for public legal pages
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";
  const rateLimitResult = await edgeRateLimit(ip);

  if (!rateLimitResult.success) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429 },
    );
  }

  // Extract query params
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const locale = searchParams.get("locale") || "en";

  // Validate type
  const validTypes = [
    "privacy_policy",
    "terms_of_service",
    "cookie_policy",
    "refund_policy",
  ];

  if (!type || !validTypes.includes(type)) {
    return NextResponse.json(
      {
        error: "Invalid or missing 'type' parameter.",
        validTypes,
      },
      { status: 400 },
    );
  }

  try {
    // Fetch the published document
    const [doc] = await db
      .select({
        title: generatedLegalDocs.title,
        content: generatedLegalDocs.content,
        version: generatedLegalDocs.version,
        publishedAt: generatedLegalDocs.publishedAt,
        locale: generatedLegalDocs.locale,
        type: generatedLegalDocs.type,
      })
      .from(generatedLegalDocs)
      .where(
        and(
          eq(generatedLegalDocs.type, type),
          eq(generatedLegalDocs.locale, locale),
          eq(generatedLegalDocs.isPublished, true),
        ),
      )
      .limit(1);

    if (!doc) {
      return NextResponse.json(
        { error: `No published ${type} found for locale '${locale}'.` },
        { status: 404 },
      );
    }

    return NextResponse.json(doc, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    log.error("[GET /api/legal] Error:", error);
    captureError(error, "get_legal_list");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
