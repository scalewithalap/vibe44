/**
 * Dodo Payments Webhook Handler
 *
 * POST /api/webhooks/dodo
 *
 * Receives webhook events from Dodo Payments, verifies the signature,
 * and delegates processing to the DodoProvider.
 *
 * SECURITY: Uses standardwebhooks HMAC SHA256 verification.
 * Must receive raw body (not parsed JSON) for signature verification.
 */

import { NextRequest, NextResponse } from "next/server";
import { getPaymentProviderByType } from "@/lib/payments";

export const dynamic = "force-dynamic";

/**
 * Handles POST requests for webhooks dodo.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    // Extract raw body for signature verification
    const payload = await request.text();

    // Dodo uses webhook-signature header (standardwebhooks format)
    const signature = request.headers.get("webhook-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing webhook-signature header" },
        { status: 400 },
      );
    }

    // Get the Dodo provider (always use type-specific loader for webhooks)
    const provider = await getPaymentProviderByType("dodo");
    const result = await provider.handleWebhook(payload, signature);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      received: true,
      eventType: result.eventType,
    });
  } catch (error) {
    console.error("[Dodo Webhook] Handler failed:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}
