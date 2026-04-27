/**
 * =============================================================================
 * SHARED WEBHOOK HANDLER
 * =============================================================================
 *
 * Unified webhook processing logic used by all payment provider webhook routes.
 * Each provider route delegates to this handler with its specific configuration.
 *
 * This eliminates duplicated signature verification and provider delegation
 * logic across Stripe, Polar, Lemon Squeezy, Dodo, and Creem webhook routes.
 *
 * @module lib/payments/webhook-handler
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { getPaymentProviderByType } from "@/lib/payments";
import type { PaymentProviderType } from "@/lib/payments/types";
import { captureError } from "@/lib/system/sentry";

/**
 * Configuration for a provider-specific webhook route.
 */
interface WebhookConfig {
  /** Payment provider type identifier */
  providerType: PaymentProviderType;
  /** HTTP header names to check for signature, in priority order */
  signatureHeaders: string[];
  /** Human-readable provider label for structured error context */
  label: string;
}

/**
 * Processes an incoming webhook request using the Universal Payment Adapter.
 *
 * Steps:
 * 1. Reads raw body (required for HMAC signature verification)
 * 2. Extracts signature from configured header(s)
 * 3. Delegates to the provider's `handleWebhook` method
 * 4. Returns standardized JSON response
 *
 * IDEMPOTENCY NOTE:
 * Each provider's `handleWebhook` implementation is responsible for calling
 * `isWebhookEventProcessed`, `logWebhookEventStart`, and
 * `logWebhookEventComplete` from `@/lib/payments/db-sync`. All 5 providers
 * (Stripe, Polar, Lemon Squeezy, Dodo, Creem) consistently implement this
 * pattern. A future refactor could centralize the claim/release lifecycle
 * here in the dispatcher to guarantee the pattern for any new provider.
 *
 * All errors are reported via `captureError` (Sentry) — no `console.log`.
 */
export async function handleProviderWebhook(
  request: NextRequest,
  config: WebhookConfig,
): Promise<NextResponse> {
  try {
    const payload = await request.text();

    // Check configured headers in priority order
    let signature: string | null = null;
    for (const header of config.signatureHeaders) {
      signature = request.headers.get(header);
      if (signature) break;
    }

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }

    // Build a flat headers object from the request.
    // Some providers (e.g. Polar) need multiple headers for HMAC verification
    // (webhook-id, webhook-timestamp, webhook-signature), not just the signature.
    const headersRecord: Record<string, string> = {};
    request.headers.forEach((value, key) => {
      headersRecord[key] = value;
    });

    const provider = await getPaymentProviderByType(config.providerType);
    const result = await provider.handleWebhook(payload, headersRecord);

    if (!result.success) {
      captureError(
        new Error(result.error || "Webhook processing failed"),
        `${config.label}Webhook`,
      );
      return NextResponse.json(
        { error: "Webhook processing failed" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      received: true,
      eventType: result.eventType,
    });
  } catch (error) {
    captureError(error, `${config.label}Webhook`);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}
