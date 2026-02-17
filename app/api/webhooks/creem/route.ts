/**
 * Creem Webhook Handler
 *
 * POST /api/webhooks/creem
 *
 * Receives webhook events from Creem, verifies the signature,
 * and delegates processing to the CreemProvider.
 *
 * SECURITY: Uses HMAC SHA256 signature verification.
 * Must receive raw body (not parsed JSON) for signature verification.
 *
 * @see https://docs.creem.io/webhooks
 */

import { NextRequest, NextResponse } from "next/server";
import { getPaymentProviderByType } from "@/lib/payments";

export const dynamic = "force-dynamic";

/**
 * Handles POST requests for webhooks creem.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    // Extract raw body for signature verification
    const payload = await request.text();

    // Creem uses creem-signature header
    const signature =
      request.headers.get("creem-signature") ||
      request.headers.get("webhook-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing creem-signature header" },
        { status: 400 },
      );
    }

    // Get the Creem provider (always use type-specific loader for webhooks)
    const provider = await getPaymentProviderByType("creem");
    const result = await provider.handleWebhook(payload, signature);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      received: true,
      eventType: result.eventType,
    });
  } catch (error) {
    console.error("[Creem Webhook] Handler failed:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}
