/**
 * =============================================================================
 * DOWNLOAD
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { getInvoiceWithUser, generateInvoicePDF } from "@/lib/invoices";
import type { InvoiceData, InvoiceLineItem } from "@/lib/invoices";
import { getTranslations } from "next-intl/server";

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
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = await getTranslations("Common.serverErrors");
  try {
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

    const { invoice } = result;

    // Parse line items
    let lineItems: InvoiceLineItem[] = [];
    try {
      lineItems = invoice.lineItems ? JSON.parse(invoice.lineItems) : [];
    } catch {
      lineItems = [
        {
          description: invoice.description || "Subscription",
          quantity: 1,
          unitPrice: invoice.amount,
          total: invoice.amount,
        },
      ];
    }

    // Build invoice data for PDF
    const invoiceData: InvoiceData = {
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      amount: invoice.amount,
      currency: invoice.currency || "usd",
      status: (invoice.status as "draft" | "paid" | "void") || "paid",
      description: invoice.description || undefined,
      lineItems,
      billingName: invoice.billingName || result.user?.fullName || undefined,
      billingEmail: invoice.billingEmail || result.user?.email || undefined,
      billingAddress: invoice.billingAddress || undefined,
      companyName: process.env.NEXT_PUBLIC_APP_NAME || "Your Company",
      companyEmail: process.env.EMAIL_FROM || undefined,
      invoiceDate: invoice.invoiceDate || new Date(),
      dueDate: invoice.dueDate || undefined,
      paidAt: invoice.paidAt || undefined,
    };

    // Generate PDF
    const pdfBuffer = await generateInvoicePDF(invoiceData);
    const responseBuffer = Buffer.from(pdfBuffer);

    // Return PDF response
    return new NextResponse(responseBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
        "Content-Length": responseBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Invoice download error:", error);
    return NextResponse.json(
      { error: t("generatePdfFailed") },
      { status: 500 },
    );
  }
}
