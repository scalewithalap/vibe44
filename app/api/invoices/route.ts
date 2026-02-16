/**
 * =============================================================================
 * INVOICES
 * =============================================================================
 *
 * API Route handler.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { getUserInvoices } from "@/lib/invoices";

/**
 * =============================================================================
 * INVOICES API
 * =============================================================================
 *
 * Lists all invoices for the current user.
 *
 * GET /api/invoices
 * =============================================================================
 */
export async function GET() {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const invoices = await getUserInvoices(user.id);

    // Format for frontend
    const formatted = invoices.map((inv) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      amount: inv.amount,
      currency: inv.currency,
      status: inv.status,
      description: inv.description,
      invoiceDate: inv.invoiceDate,
      paidAt: inv.paidAt,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Invoices GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 },
    );
  }
}
