/**
 * =============================================================================
 * CREEM WEBHOOK HANDLER
 * =============================================================================
 *
 * API route that receives webhooks from Creem.
 *
 * SECURITY: Uses HMAC SHA256 signature verification.
 * Must receive raw body (not parsed JSON) for signature verification.
 *
 * @see https://docs.creem.io/webhooks
 * =============================================================================
 */

import { NextRequest } from "next/server";
import { handleProviderWebhook } from "@/lib/payments/webhook-handler";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return handleProviderWebhook(request, {
    providerType: "creem",
    signatureHeaders: ["creem-signature", "webhook-signature"],
    label: "Creem",
  });
}
