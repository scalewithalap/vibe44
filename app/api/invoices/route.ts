/**
 * =============================================================================
 * INVOICES
 * =============================================================================
 *
 * API Route handler.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { getUserInvoices } from "@/lib/invoices";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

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
export async function GET(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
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
      invoiceDate: inv.createdAt,
      paidAt: inv.paidAt,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    log.error("Invoices GET error:", error);
    captureError(error, "get_invoices");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}
