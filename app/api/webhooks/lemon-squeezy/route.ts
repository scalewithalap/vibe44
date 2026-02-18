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

import { NextRequest } from "next/server";
import { handleProviderWebhook } from "@/lib/payments/webhook-handler";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return handleProviderWebhook(request, {
    providerType: "lemon-squeezy",
    signatureHeaders: ["x-signature"],
    label: "LemonSqueezy",
  });
}
