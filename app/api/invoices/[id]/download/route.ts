/**
 * =============================================================================
 * DOWNLOAD
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { getInvoiceWithUser, generateInvoicePDF } from "@/lib/invoices";
import type { InvoiceData, InvoiceLineItem } from "@/lib/invoices";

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
  try {
    const { id } = await params;
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get invoice with user data
    const result = await getInvoiceWithUser(id);

    if (!result || !result.invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    // Verify ownership
    if (result.invoice.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
      { error: "Failed to generate invoice PDF" },
      { status: 500 },
    );
  }
}
