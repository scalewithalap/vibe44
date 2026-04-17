/**
 * =============================================================================
 * ADMIN LEGAL DOCUMENT PUBLISH API
 * =============================================================================
 *
 * POST - Publish a legal document
 * DELETE - Unpublish a legal document
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin";
import {
  publishLegalDocument,
  unpublishLegalDocument,
} from "@/lib/legal-generator";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

export const dynamic = "force-dynamic";

// POST /api/admin/legal/[id]/publish - Publish a document
/**
 * Handles POST requests for admin legal [id] publish.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = await getTranslations("Common.serverErrors");
  try {
    const { id } = await params;
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: t("forbidden") }, { status: 403 });
    }

    const document = await publishLegalDocument(id);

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

// DELETE /api/admin/legal/[id]/publish - Unpublish a document
/**
 * Handles DELETE requests for admin legal [id] publish.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = await getTranslations("Common.serverErrors");
  try {
    const { id } = await params;
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: t("forbidden") }, { status: 403 });
    }

    const document = await unpublishLegalDocument(id);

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
