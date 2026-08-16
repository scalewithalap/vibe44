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
import { z } from "zod";
import { db } from "@/lib/db";
import { generatedLegalDocs } from "@/lib/db/schema/legal";
import { eq, and } from "drizzle-orm";
import { edgeRateLimit } from "@/lib/ratelimit";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { getClientIp } from "@/lib/utils";
import { getTranslations } from "next-intl/server";

export const dynamic = "force-dynamic";

// Zod schema for query param validation — never reflect these values in errors
const legalQuerySchema = z.object({
  type: z.enum([
    "privacy_policy",
    "terms_of_service",
    "cookie_policy",
    "refund_policy",
  ]),
  locale: z.string().min(2).max(5).default("en"),
});

// -----------------------------------------------------------------------------
// GET — Fetch published legal document
// -----------------------------------------------------------------------------

export async function GET(req: NextRequest) {
  const t = await getTranslations("Common.serverErrors");

  // Rate limit by IP — generous for public legal pages
  const ip = getClientIp(req);
  const rateLimitResult = await edgeRateLimit(ip);

  if (!rateLimitResult.success) {
    return NextResponse.json(
      { error: t("tooManyRequests") },
      { status: 429 },
    );
  }

  // Extract and validate query params with Zod — never reflect user input
  const { searchParams } = new URL(req.url);
  const parsed = legalQuerySchema.safeParse({
    type: searchParams.get("type"),
    locale: searchParams.get("locale") || "en",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: t("invalidRequest") },
      { status: 400 },
    );
  }

  const { type, locale } = parsed.data;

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
      // SECURITY: Do not reflect type or locale values in error response
      return NextResponse.json(
        { error: t("documentNotFound") },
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
      { error: t("unexpectedError") },
      { status: 500 },
    );
  }
}
