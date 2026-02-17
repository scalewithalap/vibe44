/**
 * =============================================================================
 * STRIPE WEBHOOK HANDLER
 * =============================================================================
 *
 * API route that receives webhooks from Stripe.
 * This endpoint is called by Stripe when subscription events occur.
 *
 * SETUP:
 * 1. Go to Stripe Dashboard > Developers > Webhooks
 * 2. Add endpoint: https://yourdomain.com/api/webhooks/stripe
 * 3. Select events: checkout.session.completed, customer.subscription.*,
 *    invoice.paid, invoice.payment_failed
 * 4. Copy the signing secret to STRIPE_WEBHOOK_SECRET
 *
 * @see https://stripe.com/docs/webhooks
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { getPaymentProviderByType } from "@/lib/payments";

export const dynamic = "force-dynamic";

/**
 * Handles POST requests for webhooks stripe.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    // Get the raw body as text (required for signature verification)
    const payload = await request.text();

    // Get Stripe signature header
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      console.error("[Stripe Webhook] Missing stripe-signature header");
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }

    // Get Stripe provider and handle webhook
    const provider = await getPaymentProviderByType("stripe");
    const result = await provider.handleWebhook(payload, signature);

    if (!result.success) {
      console.error("[Stripe Webhook] Processing failed:", result.error);
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    console.log(
      `[Stripe Webhook] Processed event: ${result.eventType ?? "unknown"}`,
    );

    return NextResponse.json({
      received: true,
      eventType: result.eventType,
    });
  } catch (error) {
    console.error("[Stripe Webhook] Unexpected error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}

// Stripe sends POST requests only
/**
 * Handles GET requests for webhooks stripe.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
