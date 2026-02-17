/**
 * =============================================================================
 * LEMON SQUEEZY WEBHOOK HANDLER
 * =============================================================================
 *
 * API route that receives webhooks from Lemon Squeezy.
 * This endpoint is called by Lemon Squeezy when subscription events occur.
 *
 * SETUP:
 * 1. Go to Lemon Squeezy Dashboard > Settings > Webhooks
 * 2. Add endpoint: https://yourdomain.com/api/webhooks/lemon-squeezy
 * 3. Select events: subscription_created, subscription_updated,
 *    subscription_cancelled, subscription_payment_success, etc.
 * 4. Copy the signing secret to LEMON_SQUEEZY_WEBHOOK_SECRET
 *
 * @see https://docs.lemonsqueezy.com/api/webhooks
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { getPaymentProviderByType } from "@/lib/payments";

export const dynamic = "force-dynamic";

/**
 * Handles POST requests for webhooks lemon squeezy.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    // Get the raw body as text (required for signature verification)
    const payload = await request.text();

    // Lemon Squeezy uses X-Signature header
    const signature = request.headers.get("x-signature");

    if (!signature) {
      console.error("[Lemon Squeezy Webhook] Missing X-Signature header");
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }

    // Get Lemon Squeezy provider and handle webhook
    const provider = await getPaymentProviderByType("lemon-squeezy");
    const result = await provider.handleWebhook(payload, signature);

    if (!result.success) {
      console.error("[Lemon Squeezy Webhook] Processing failed:", result.error);
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    console.log(
      `[Lemon Squeezy Webhook] Processed event: ${result.eventType ?? "unknown"}`,
    );

    return NextResponse.json({
      received: true,
      eventType: result.eventType,
    });
  } catch (error) {
    console.error("[Lemon Squeezy Webhook] Unexpected error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}

// Lemon Squeezy sends POST requests only
/**
 * Handles GET requests for webhooks lemon squeezy.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
