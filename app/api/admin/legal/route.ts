/**
 * =============================================================================
 * ADMIN LEGAL DOCUMENTS API
 * =============================================================================
 *
 * GET  - List all legal documents
 * POST - Generate a new legal document
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin";
import {
  generateLegalDocument,
  getAllLegalDocuments,
  getLegalDocumentsByType,
} from "@/lib/legal-generator";
import type { LegalDocType } from "@/lib/db/schema";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const generateLegalSchema = z.object({
  type: z.enum([
    "privacy_policy",
    "terms_of_service",
    "cookie_policy",
    "refund_policy",
  ]),
});

// GET /api/admin/legal - List all legal documents
/**
 * Handles GET requests for admin legal.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tCommon = await getTranslations("serverErrors");

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const typeParam = searchParams.get("type");

    // Validate type against known legal document types
    const VALID_TYPES: LegalDocType[] = [
      "privacy_policy",
      "terms_of_service",
      "cookie_policy",
      "refund_policy",
    ];
    const type: LegalDocType | null =
      typeParam && VALID_TYPES.includes(typeParam as LegalDocType)
        ? (typeParam as LegalDocType)
        : typeParam
          ? null
          : null;

    if (typeParam && !VALID_TYPES.includes(typeParam as LegalDocType)) {
      return NextResponse.json(
        { error: "Invalid document type" },
        { status: 400 },
      );
    }

    let documents;
    if (type) {
      documents = await getLegalDocumentsByType(type);
    } else {
      documents = await getAllLegalDocuments();
    }

    return NextResponse.json(documents);
  } catch (error) {
    log.error("[Admin Legal GET] Error:", error);
    captureError(error, "admin_legal_list_failed");
    return NextResponse.json(
      { error: "Failed to fetch legal documents" }, // Fallback: tAdmin("fetchLegalDocsError")
      { status: 500 },
    );
  }
}

// POST /api/admin/legal - Generate a new legal document
/**
 * Handles POST requests for admin legal.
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

    const tAdmin = await getTranslations("SuperAdmin.serverActions");
    const tCommon = await getTranslations("serverErrors");

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    const body = await request.json();
    const parsed = generateLegalSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: tAdmin("invalidDocType"), details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const document = await generateLegalDocument(
      parsed.data.type as LegalDocType,
    );

    return NextResponse.json({
      success: true,
      document,
    });
  } catch (error) {
    log.error("[Admin Legal POST] Generation error:", error);
    captureError(error, "admin_legal_generate_failed");
    return NextResponse.json(
      {
        error: "Failed to generate document",
      },
      { status: 500 },
    );
  }
}
