/**
 * =============================================================================
 * QSTASH RECEIVER
 * =============================================================================
 *
 * Signature verification for incoming QStash webhooks.
 * Ensures that requests are authentic and from QStash.
 *
 * USAGE:
 * ```ts
 * import { verifyQStashSignature } from '@/lib/qstash/receiver';
 *
 *
 * export async function POST(request: Request) {
 *   const isValid = await verifyQStashSignature(request);
 *   if (!isValid) {
 *     return new Response('Unauthorized', { status: 401 });
 *   }
 *   // Process the message
 * }
 * ```
 * =============================================================================
 */

import { Receiver } from "@upstash/qstash";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// RECEIVER INSTANCE
// =============================================================================

let receiver: Receiver | null = null;

function getReceiver(): Receiver {
  if (!receiver) {
    const currentSigningKey = process.env.QSTASH_CURRENT_SIGNING_KEY;
    const nextSigningKey = process.env.QSTASH_NEXT_SIGNING_KEY;

    if (!currentSigningKey || !nextSigningKey) {
      throw new Error(
        "QSTASH_CURRENT_SIGNING_KEY and QSTASH_NEXT_SIGNING_KEY must be set",
      );
    }

    receiver = new Receiver({
      currentSigningKey,
      nextSigningKey,
    });
  }
  return receiver;
}

// =============================================================================
// VERIFICATION FUNCTIONS
// =============================================================================

/**
 * Verify QStash webhook signature.
 *
 * IMPORTANT: This function clones the request before reading the body,
 * so the original request stream remains unconsumed for downstream handlers.
 *
 * Note: `Receiver.verify()` returns `true` on success and **throws** on failure
 * (it never returns `false`). The catch block handles this behavior.
 *
 * @param request - Incoming Request object
 * @returns True if signature is valid
 *
 * @example
 * ```ts
 * if (!await verifyQStashSignature(request)) {
 *   return new Response('Unauthorized', { status: 401 });
 * }
 * ```
 */
export async function verifyQStashSignature(
  request: Request,
): Promise<boolean> {
  try {
    const receiver = getReceiver();
    const signature = request.headers.get("upstash-signature");

    if (!signature) {
      log.error("[QStash] Missing upstash-signature header");
      return false;
    }

    // Clone the request to avoid consuming the body stream.
    // The caller can still read the original request's body after verification.
    const body = await request.clone().text();

    const isValid = await receiver.verify({
      signature,
      body,
    });

    return isValid;
  } catch (error) {
    log.error("[QStash] Signature verification failed:", error);
    captureError(error, "qstash_signature_verification_failed");
    return false;
  }
}

/**
 * Create a verified body parser that returns the parsed JSON if valid.
 * Returns null if signature verification fails.
 *
 * @example
 * ```ts
 * const body = await parseVerifiedBody<{ type: string }>(request);
 * if (!body) {
 *   return new Response('Unauthorized', { status: 401 });
 * }
 * ```
 */
export async function parseVerifiedBody<T = unknown>(
  request: Request,
): Promise<{ body: T; raw: string } | null> {
  try {
    const receiver = getReceiver();
    const signature = request.headers.get("upstash-signature");

    if (!signature) {
      log.error("[QStash] Missing upstash-signature header");
      return null;
    }

    const raw = await request.text();

    const isValid = await receiver.verify({
      signature,
      body: raw,
    });

    if (!isValid) {
      return null;
    }

    const body = JSON.parse(raw) as T;
    return { body, raw };
  } catch (error) {
    log.error("[QStash] Failed to parse verified body:", error);
    captureError(error, "qstash_parse_verified_body_failed");
    return null;
  }
}

/**
 * Check if QStash receiver is configured.
 */
export function isReceiverConfigured(): boolean {
  return !!(
    process.env.QSTASH_CURRENT_SIGNING_KEY &&
    process.env.QSTASH_NEXT_SIGNING_KEY
  );
}
