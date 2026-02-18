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

import { NextRequest } from "next/server";
import { handleProviderWebhook } from "@/lib/payments/webhook-handler";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return handleProviderWebhook(request, {
    providerType: "stripe",
    signatureHeaders: ["stripe-signature"],
    label: "Stripe",
  });
}
