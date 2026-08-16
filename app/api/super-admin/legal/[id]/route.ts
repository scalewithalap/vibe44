/**
 * =============================================================================
 * ADMIN LEGAL DOCUMENT BY ID API
 * =============================================================================
 *
 * GET    - Get a specific legal document
 * PUT    - Update a legal document's content
 * PATCH  - Update a legal document's content (delegates to PUT)
 * DELETE - Delete a legal document
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import {
  getLegalDocumentById,
  updateLegalDocument,
  deleteLegalDocument,
} from "@/lib/legal-generator";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const updateLegalSchema = z.object({
  content: z.string().min(1, "Content is required"),
});

const idParamSchema = z.object({
  id: z.uuid(),
});

// GET /api/super-admin/legal/[id] - Get a specific document
/**
 * Handles GET requests for admin legal [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: t("forbidden") }, { status: 403 });
    }

    const parsedParams = idParamSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json({ error: t("invalidRequest") }, { status: 400 });
    }

    const document = await getLegalDocumentById(parsedParams.data.id);

    if (!document) {
      return NextResponse.json(
        { error: t("documentNotFound") },
        { status: 404 },
      );
    }

    return NextResponse.json(document);
  } catch (error) {
    log.error("Legal document GET error:", error);
    captureError(error, "admin_legal_get_failed");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

// PUT /api/super-admin/legal/[id] - Update document content
/**
 * Handles PUT requests for admin legal [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: t("forbidden") }, { status: 403 });
    }

    const parsedParams = idParamSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json({ error: t("invalidRequest") }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updateLegalSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Content is required" },
        { status: 400 },
      );
    }

    const document = await updateLegalDocument(
      parsedParams.data.id,
      parsed.data.content,
    );

    if (!document) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      document,
    });
  } catch (error) {
    log.error("Legal document PUT error:", error);
    captureError(error, "admin_legal_put_failed");
    return NextResponse.json({ error: t("updateFailed") }, { status: 500 });
  }
}

// PATCH /api/super-admin/legal/[id] - Update document content via PATCH
/**
 * Handles PATCH requests for admin legal [id] (delegates to PUT).
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return PUT(request, context);
}

// DELETE /api/super-admin/legal/[id] - Delete a document
/**
 * Handles DELETE requests for admin legal [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: t("forbidden") }, { status: 403 });
    }

    const parsedParams = idParamSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json({ error: t("invalidRequest") }, { status: 400 });
    }

    await deleteLegalDocument(parsedParams.data.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    log.error("Legal document DELETE error:", error);
    captureError(error, "admin_legal_delete_failed");
    return NextResponse.json(
      {
        error: t("deleteFailed"),
      },
      { status: 500 },
    );
  }
}
