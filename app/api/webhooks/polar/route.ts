/**
 * =============================================================================
 * POLAR WEBHOOK HANDLER
 * =============================================================================
 *
 * API route that receives webhooks from Polar.
 * This endpoint is called by Polar when subscription events occur.
 *
 * SETUP:
 * 1. Go to Polar Dashboard > Settings > Webhooks
 * 2. Add endpoint: https://yourdomain.com/api/webhooks/polar
 * 3. Select events: subscription.*, checkout.*
 * 4. Copy the webhook secret to POLAR_WEBHOOK_SECRET
 *
 * @see https://docs.polar.sh/api/webhooks
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { getPaymentProviderByType } from "@/lib/payments";

export const dynamic = "force-dynamic";

/**
 * Handles POST requests for webhooks polar.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    // Get the raw body as text (required for signature verification)
    const payload = await request.text();

    // Polar uses webhook-signature header
    const signature =
      request.headers.get("webhook-signature") ||
      request.headers.get("x-polar-signature");

    if (!signature) {
      console.error("[Polar Webhook] Missing signature header");
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }

    // Get Polar provider and handle webhook
    const provider = await getPaymentProviderByType("polar");
    const result = await provider.handleWebhook(payload, signature);

    if (!result.success) {
      console.error("[Polar Webhook] Processing failed:", result.error);
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    console.log(
      `[Polar Webhook] Processed event: ${result.eventType ?? "unknown"}`,
    );

    return NextResponse.json({
      received: true,
      eventType: result.eventType,
    });
  } catch (error) {
    console.error("[Polar Webhook] Unexpected error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}

// Polar sends POST requests only
/**
 * Handles GET requests for webhooks polar.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
