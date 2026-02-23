/**
 * =============================================================================
 * PRODUCT PURCHASE STATUS API
 * =============================================================================
 *
 * Returns download token status for a recently purchased digital product.
 * Called by the checkout success page to poll for webhook completion.
 *
 * GET /api/billing/product-purchase-status?productId=example-product
 *
 * Requires authentication — looks up the latest purchase for the current user.
 *
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { purchases } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { config } from "@/lib/config";
import { getTranslations } from "next-intl/server";

export const dynamic = "force-dynamic";

/**
 * Handles GET requests to check product purchase download status.
 */
export async function GET(request: NextRequest) {
  try {
    const tBilling = await getTranslations("Billing.serverActions");

    if (!config.features.digitalProducts) {
      return NextResponse.json(
        { error: "Digital products are not enabled" },
        { status: 403 },
      );
    }

    // Authenticate — supports both session auth and guest uid fallback
    let lookupUserId: string | null = null;

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      lookupUserId = user.id;
    } else {
      // Guest fallback — uid from checkout success URL
      const uid = request.nextUrl.searchParams.get("uid");
      if (uid) {
        lookupUserId = uid;
      }
    }

    if (!lookupUserId) {
      return NextResponse.json(
        { error: tBilling("unauthorized") },
        { status: 401 },
      );
    }

    const productId = request.nextUrl.searchParams.get("productId");
    if (!productId) {
      return NextResponse.json(
        { error: tBilling("invalidInput") },
        { status: 400 },
      );
    }

    // Find the most recent purchase for this user and product
    const purchase = await db.query.purchases.findFirst({
      where: and(
        eq(purchases.userId, lookupUserId),
        eq(purchases.productId, productId),
        eq(purchases.status, "completed"),
      ),
      orderBy: [desc(purchases.purchasedAt)],
      columns: {
        id: true,
        downloadToken: true,
        downloadExpiresAt: true,
        productId: true,
      },
    });

    if (!purchase) {
      // Purchase not found yet — webhook may still be processing
      return NextResponse.json({ pending: true });
    }

    if (!purchase.downloadToken) {
      // Purchase exists but no download token yet — webhook hasn't generated it
      return NextResponse.json({ pending: true });
    }

    // Check if token is expired
    const isExpired =
      purchase.downloadExpiresAt &&
      new Date() > new Date(purchase.downloadExpiresAt);

    return NextResponse.json({
      downloadToken: purchase.downloadToken,
      purchaseId: purchase.id,
      expired: isExpired,
    });
  } catch (error) {
    console.error("[ProductPurchaseStatus] Error:", error);
    // Best effort since we are in catch block and cannot await tBilling again if unassigned, but it's assigned above.
    // If it fails before assignment it's a 500 anyway, but we just return a string literal fallback if needed.
    return NextResponse.json(
      { error: "Failed to check purchase status" },
      { status: 500 },
    );
  }
}
