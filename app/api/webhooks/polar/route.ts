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

import { NextRequest } from "next/server";
import { handleProviderWebhook } from "@/lib/payments/webhook-handler";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return handleProviderWebhook(request, {
    providerType: "polar",
    signatureHeaders: ["webhook-signature", "x-polar-signature"],
    label: "Polar",
  });
}
