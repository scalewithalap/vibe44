/**
 * =============================================================================
 * ADMIN LEGAL DOCUMENT PUBLISH API
 * =============================================================================
 *
 * POST - Publish a legal document
 * DELETE - Unpublish a legal document
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/super-admin";
import {
  publishLegalDocument,
  unpublishLegalDocument,
} from "@/lib/legal-generator";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const idParamSchema = z.object({
  id: z.uuid(),
});

// POST /api/super-admin/legal/[id]/publish - Publish a document
/**
 * Handles POST requests for admin legal [id] publish.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(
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

    const document = await publishLegalDocument(parsedParams.data.id);

    return NextResponse.json({
      success: true,
      document,
    });
  } catch (error) {
    log.error("Legal document publish error:", error);
    captureError(error, "admin_legal_publish_failed");
    return NextResponse.json(
      {
        error: t("publishFailed"),
      },
      { status: 500 },
    );
  }
}

// DELETE /api/super-admin/legal/[id]/publish - Unpublish a document
/**
 * Handles DELETE requests for admin legal [id] publish.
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

    const document = await unpublishLegalDocument(parsedParams.data.id);

    return NextResponse.json({
      success: true,
      document,
    });
  } catch (error) {
    log.error("Legal document unpublish error:", error);
    captureError(error, "admin_legal_unpublish_failed");
    return NextResponse.json({ error: t("unpublishFailed") }, { status: 500 });
  }
}
