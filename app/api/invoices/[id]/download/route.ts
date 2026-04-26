/**
 * =============================================================================
 * DOWNLOAD
 * =============================================================================
 *
 * API Route handler.
 * Delegates line-item parsing and data construction to
 * `lib/invoices/service.ts#buildInvoiceData` for thin route handling.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import {
  getInvoiceWithUser,
  generateInvoicePDF,
  buildInvoiceData,
} from "@/lib/invoices";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/**
 * =============================================================================
 * INVOICE DOWNLOAD API
 * =============================================================================
 *
 * Generates and downloads a PDF version of a specific invoice.
 *
 * GET /api/invoices/[id]/download
 * =============================================================================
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

    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    // Get invoice with user data
    const result = await getInvoiceWithUser(id);

    if (!result || !result.invoice) {
      return NextResponse.json(
        { error: t("invoiceNotFound") },
        { status: 404 },
      );
    }

    // Verify ownership
    if (result.invoice.userId !== user.id) {
      return NextResponse.json({ error: t("forbidden") }, { status: 403 });
    }

    // Build invoice data via domain service (handles line-item parsing + fallbacks)
    const invoiceData = buildInvoiceData(result.invoice, result.user);

    // Generate PDF
    const pdfBuffer = await generateInvoicePDF(invoiceData);
    const responseBuffer = Buffer.from(pdfBuffer);

    // Return PDF response
    return new NextResponse(responseBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${result.invoice.invoiceNumber}.pdf"`,
        "Content-Length": responseBuffer.length.toString(),
      },
    });
  } catch (error) {
    log.error("Invoice download error:", error);
    captureError(error, "download_invoice");
    return NextResponse.json(
      { error: t("generatePdfFailed") },
      { status: 500 },
    );
  }
}
