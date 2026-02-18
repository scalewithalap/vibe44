/**
 * =============================================================================
 * DODO PAYMENTS WEBHOOK HANDLER
 * =============================================================================
 *
 * API route that receives webhooks from Dodo Payments.
 *
 * SECURITY: Uses standardwebhooks HMAC SHA256 verification.
 * Must receive raw body (not parsed JSON) for signature verification.
 *
 * @see https://docs.dodopayments.com/webhooks
 * =============================================================================
 */

import { NextRequest } from "next/server";
import { handleProviderWebhook } from "@/lib/payments/webhook-handler";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return handleProviderWebhook(request, {
    providerType: "dodo",
    signatureHeaders: ["webhook-signature"],
    label: "Dodo",
  });
}
