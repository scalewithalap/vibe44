/**
 * =============================================================================
 * CREEM PAYMENT PROVIDER
 * =============================================================================
 *
 * Implements the PaymentProvider interface using the Creem Next.js SDK
 * (@creem_io/nextjs). Creem uses Product IDs (prod_xxx) and provides
 * built-in checkout, portal, and webhook handling.
 *
 * ENV VARS REQUIRED:
 * - CREEM_API_KEY          — API key from Creem dashboard
 * - CREEM_WEBHOOK_SECRET   — Webhook signing secret
 * - CREEM_TEST_MODE        — "true" for test mode (default: false)
 * - CREEM_TIER_TWO_MONTHLY_PRODUCT_ID
 * - CREEM_TIER_TWO_YEARLY_PRODUCT_ID
 * - CREEM_TIER_TWO_LIFETIME_PRODUCT_ID
 * - CREEM_TIER_THREE_MONTHLY_PRODUCT_ID
 * - CREEM_TIER_THREE_YEARLY_PRODUCT_ID
 * - CREEM_TIER_THREE_LIFETIME_PRODUCT_ID
 *
 * @see https://docs.creem.io
 * =============================================================================
 */

import { createHmac, timingSafeEqual } from "crypto";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import type {
  PaymentProvider,
  CheckoutParams,
  CheckoutResult,
  PortalResult,
  WebhookResult,
  Subscription,
  SubscriptionStatus,
  WebhookEventType,
  SeatUpdate,
  PaymentMethod,
} from "../types";
import {
  saveCustomerId,
  getCustomerIdByUserId,
  savePurchase,
  convertAffiliateReferral,
  syncSubscriptionToDb,
  updateProfileSubscription,
  isWebhookEventProcessed,
  logWebhookEventStart,
  logWebhookEventComplete,
  resolveCheckoutUserId,
} from "../db-sync";
import {
  isValidTierId,
  getDefaultTierId,
  PRICING_TIERS,
} from "@/lib/config/pricing";
// Creem SDK types available if needed: FlatCheckoutCompleted, FlatSubscriptionEvent, etc.
// We use raw fetch() + typed responses instead of the SDK's route helpers.

// =============================================================================
// CONSTANTS
// =============================================================================

function getApiBase(): string {
  return isTestMode()
    ? "https://test-api.creem.io/v1"
    : "https://api.creem.io/v1";
}

function getApiKey(): string {
  const key = process.env.CREEM_API_KEY;
  if (!key) throw new Error("CREEM_API_KEY is not configured");
  return key;
}

function isTestMode(): boolean {
  return process.env.CREEM_TEST_MODE === "true";
}

/**
 * Fetch with 45s timeout. Prevents indefinite hangs when Creem API is unresponsive.
 */
const CREEM_TIMEOUT_MS = 45_000;

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CREEM_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

// =============================================================================
// WEBHOOK EVENT MAPPING
// =============================================================================

/**
 * Maps Creem webhook event types to internal WebhookEventType.
 *
 * Creem events → Internal mapping:
 * - checkout.completed        → checkout.completed
 * - subscription.active       → subscription.created
 * - subscription.paid         → invoice.paid
 * - subscription.canceled     → subscription.deleted
 * - subscription.scheduled_cancel -> subscription.updated
 * - subscription.expired      → subscription.deleted
 * - subscription.paused       → subscription.updated
 * - subscription.update       → subscription.updated
 * - subscription.past_due     → invoice.failed
 * - subscription.unpaid       → invoice.failed
 */
function mapCreemEventType(
  creemEventType: string,
): WebhookEventType | "unknown" {
  const mapping: Record<string, WebhookEventType> = {
    "checkout.completed": "checkout.completed",
    "subscription.active": "subscription.created",
    "subscription.trialing": "subscription.created",
    "subscription.paid": "invoice.paid",
    "subscription.canceled": "subscription.deleted",
    "subscription.scheduled_cancel": "subscription.updated",
    "subscription.expired": "subscription.deleted",
    "subscription.paused": "subscription.updated",
    "subscription.update": "subscription.updated",
    "subscription.past_due": "invoice.failed",
    "subscription.unpaid": "invoice.failed",
  };
  return mapping[creemEventType] || "unknown";
}

// =============================================================================
// HELPER: RESOLVE PRODUCT ID → TIER
// =============================================================================

/**
 * Resolves a Creem product ID to a subscription tier.
 *
 * Dynamically iterates PRICING_TIERS and matches against the `creem`
 * product IDs configured for each tier. This ensures new tiers are
 * automatically resolved without code changes.
 */
function resolveProductIdToTier(productId: string): string {
  for (const [tierId, tierConfig] of Object.entries(PRICING_TIERS)) {
    if (
      tierConfig.creem?.monthlyProductId === productId ||
      tierConfig.creem?.yearlyProductId === productId ||
      tierConfig.creem?.lifetimeProductId === productId
    ) {
      return tierId;
    }
  }
  return getDefaultTierId();
}

// =============================================================================
// HELPER: MAP CREEM STATUS → INTERNAL STATUS
// =============================================================================

/**
 * Maps Creem's SubscriptionStatus to our internal SubscriptionStatus.
 *
 * Creem statuses:  active | canceled | unpaid | paused | trialing
 * Internal:        active | past_due | unpaid | canceled | incomplete | trialing | paused
 */
function mapCreemStatus(status: string): SubscriptionStatus {
  const mapping: Record<string, SubscriptionStatus> = {
    active: "active",
    canceled: "canceled",
    unpaid: "unpaid",
    paused: "paused",
    trialing: "trialing",
  };
  return mapping[status] || "active";
}

// =============================================================================
// CREEM PROVIDER
// =============================================================================

/**
 * CreemProvider class.
 *
 * NOTE: Unlike Stripe/Polar/Dodo (which use SDK client singletons),
 * Creem uses raw fetch() calls with helper functions (getApiBase, getApiKey).
 * This is intentional — the Creem SDK does not provide route helpers that
 * match our needs, so we use typed fetch responses instead.
 */
export class CreemProvider implements PaymentProvider {
  readonly name = "Creem" as const;

  // ---------------------------------------------------------------------------
  // CHECKOUT
  // ---------------------------------------------------------------------------

  async createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult> {
    try {
      const metadata: Record<string, string> = { ...params.metadata };
      if (params.userId) {
        metadata.userId = params.userId;
      }
      if (params.referralId) {
        metadata.referralId = params.referralId;
      }
      if (params.mode) {
        metadata.mode = params.mode;
      }

      const response = await fetchWithTimeout(`${getApiBase()}/checkouts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": getApiKey(),
        },
        body: JSON.stringify({
          product_id: params.priceId,
          success_url: params.successUrl,
          request_id: `checkout-${params.userId ?? "guest"}-${Date.now()}`,
          metadata,
          ...(params.email && {
            customer: { email: params.email },
          }),
          ...(params.quantity &&
            params.quantity > 1 && {
              units: params.quantity,
            }),
          ...(params.couponCode && {
            discount_code: params.couponCode,
          }),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          error:
            (errorData as { message?: string }).message ||
            `Creem API error: ${response.status}`,
        };
      }

      const data = (await response.json()) as {
        id: string;
        checkout_url: string;
      };

      return {
        success: true,
        checkoutUrl: data.checkout_url,
        sessionId: data.id,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to create checkout session",
      };
    }
  }

  // ---------------------------------------------------------------------------
  // BILLING PORTAL
  // ---------------------------------------------------------------------------

  async createBillingPortalSession(customerId: string): Promise<PortalResult> {
    try {
      const response = await fetchWithTimeout(
        `${getApiBase()}/customers/${customerId}/billing-portal`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": getApiKey(),
          },
        },
      );

      if (!response.ok) {
        return {
          success: false,
          error: `Creem billing portal error: ${response.status}`,
        };
      }

      const data = (await response.json()) as { portal_url: string };

      return {
        success: true,
        portalUrl: data.portal_url,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to create billing portal session",
      };
    }
  }

  // ---------------------------------------------------------------------------
  // WEBHOOK HANDLING
  // ---------------------------------------------------------------------------

  async handleWebhook(
    payload: string | Buffer,
    headers: string | Record<string, string>,
  ): Promise<WebhookResult> {
    const startTime = Date.now();
    let logId: string | null = null;

    try {
      const webhookSecret = process.env.CREEM_WEBHOOK_SECRET;
      if (!webhookSecret) {
        throw new Error("CREEM_WEBHOOK_SECRET is not configured");
      }

      const body =
        typeof payload === "string" ? payload : payload.toString("utf-8");

      // Extract signature from headers object or use directly
      const signature =
        typeof headers === "string"
          ? headers
          : headers["x-creem-signature"] || headers["creem-signature"] || "";

      // Verify HMAC-SHA256 signature
      const hmac = createHmac("sha256", webhookSecret);
      const digest = hmac.update(body).digest("hex");

      const signatureBuffer = Buffer.from(signature, "utf-8");
      const digestBuffer = Buffer.from(digest, "utf-8");

      if (
        signatureBuffer.length !== digestBuffer.length ||
        !timingSafeEqual(signatureBuffer, digestBuffer)
      ) {
        return {
          success: false,
          error: "Invalid webhook signature",
        };
      }

      const event = JSON.parse(body) as {
        id?: string;
        event_type: string;
        created_at: number;
        data: Record<string, unknown>;
      };

      const eventType = event.event_type;
      const internalType = mapCreemEventType(eventType);
      const data = event.data;

      if (internalType === "unknown") {
        log.debug(`[CreemProvider] Unhandled event type: ${eventType}`);
        return { success: true };
      }

      if (!event.id) {
        return {
          success: false,
          error: "Missing Creem event ID",
          eventType: internalType,
        };
      }

      const eventId = event.id;

      // IDEMPOTENCY CHECK: Prevent duplicate processing
      const alreadyProcessed = await isWebhookEventProcessed("creem", eventId);
      if (alreadyProcessed) {
        log.debug(`[CreemProvider] Skipping duplicate event: ${eventId}`);
        return {
          success: true,
          eventType: internalType,
        };
      }

      // Log event start for tracking
      logId = await logWebhookEventStart({
        provider: "creem",
        eventId,
        eventType,
        payload: body,
      });
      if (!logId) {
        log.debug(`[CreemProvider] Skipping claimed duplicate event: ${eventId}`);
        return {
          success: true,
          eventType: internalType,
        };
      }

      // Route to handler based on event type
      let result: WebhookResult;
      switch (eventType) {
        case "checkout.completed":
          result = await this.handleCheckoutCompleted(data);
          break;

        case "subscription.active":
        case "subscription.trialing":
          result = await this.handleSubscriptionActive(data, eventType);
          break;

        case "subscription.paid":
          result = await this.handleSubscriptionPaid(data);
          break;

        case "subscription.canceled":
        case "subscription.expired":
          result = await this.handleSubscriptionCancelled(data, eventType);
          break;

        case "subscription.paused":
        case "subscription.scheduled_cancel":
        case "subscription.update":
          result = await this.handleSubscriptionUpdated(data, eventType);
          break;

        case "subscription.past_due":
        case "subscription.unpaid":
          result = await this.handleSubscriptionFailed(data, eventType);
          break;

        default:
          result = { success: true };
      }

      // Log successful completion
      await logWebhookEventComplete(
        logId,
        true,
        undefined,
        Date.now() - startTime,
      );
      return result;
    } catch (error) {
      captureError(error, "CreemProvider.handleWebhook");
      log.error("[CreemProvider] Webhook handling error:", error);

      // Log failure if we started tracking
      if (logId) {
        await logWebhookEventComplete(
          logId,
          false,
          error instanceof Error ? error.message : "Unknown error",
          Date.now() - startTime,
        );
      }

      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to process webhook",
      };
    }
  }

  // ---------------------------------------------------------------------------
  // WEBHOOK HANDLERS
  // ---------------------------------------------------------------------------

  private async handleCheckoutCompleted(
    data: Record<string, unknown>,
  ): Promise<WebhookResult> {
    const product = data.product as { id: string; name?: string } | undefined;
    const customer = data.customer as { id: string; email: string } | undefined;
    const subscription = data.subscription as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const order = data.order as
      | { id: string; amount: number; currency?: string }
      | undefined;

    const referralId = metadata?.referralId;
    const customerId = customer?.id || "";
    const productId = product?.id || "";
    const isOneTime = !subscription;
    const userId =
      (await resolveCheckoutUserId({
        userId: metadata?.userId,
        customerId,
        metadata,
        email: customer?.email || metadata?.guestEmail || metadata?.email,
        fullName: metadata?.guestName,
        allowGuestProvisioning: !isOneTime,
      })) ?? "";

    // Determine tier using a reliability cascade:
    // 1. Checkout metadata tierId (set by createCheckout action — most reliable)
    // 2. Product ID → tier resolution (env-var-based, no string matching)
    const metadataTierId = metadata?.tierId;
    let tier: string;
    if (metadataTierId && isValidTierId(metadataTierId)) {
      tier = metadataTierId;
    } else {
      tier = resolveProductIdToTier(productId);
    }
    const currency =
      order?.currency || (data.currency as string | undefined) || "usd";
    log.debug(
      `[CreemProvider] Checkout completed: tier=${tier}, userId=${userId}`,
    );
    // For one-time payments, save purchase record (required for download tokens)
    if (isOneTime && (userId || metadata?.productId) && customerId) {
      try {
        if (userId) {
          await saveCustomerId(userId, customerId);
        }

        const amount = order?.amount ?? 0;
        const productName =
          product?.name ?? metadata?.productId ?? "One-time purchase";

        // Save purchase record FIRST so resolveEffectiveTier() can see it
        // when computing the highest entitlement during the profile update.
        await savePurchase({
          userId: userId || undefined,
          provider: "creem",
          providerPaymentId: order?.id || "",
          providerCustomerId: customerId,
          // Digital products do NOT grant a tier — only lifetime plan purchases do
          tierGranted: metadata?.productId ? null : tier,
          amount,
          currency,
          productName,
          referralId,
          productId: metadata?.productId,
          email: customer?.email || undefined,
        });

        // Only update profile tier for TIER-GRANTING purchases (lifetime plans).
        // Digital product purchases (with metadata.productId) are NOT tier-granting
        // — they only create purchase records with download tokens.
        if (userId && !metadata?.productId) {
          await updateProfileSubscription({
            userId,
            subscriptionTier: tier,
            subscriptionId: order?.id || "",
            customerId,
            subscriptionStatus: "active",
          });
        }

        if (referralId && amount > 0) {
          await convertAffiliateReferral(referralId, amount, userId || undefined);
        }

        // Create invoice record
        if (userId && amount > 0) {
          try {
            const { createInvoice } = await import("@/lib/invoices");
            await createInvoice({
              userId,
              amount,
              currency,
              description: productName,
              providerInvoiceId: order?.id || undefined,
              providerCustomerId: customerId,
              billingEmail: customer?.email || undefined,
            });
          } catch (invoiceError) {
            captureError(
              invoiceError,
              "CreemProvider.handleCheckoutCompleted.invoice",
            );
            log.error(
              "[CreemProvider] Failed to create invoice:",
              invoiceError,
            );
          }
        }
      } catch (error) {
        captureError(error, "CreemProvider.handleCheckoutCompleted.purchase");
        log.error("[CreemProvider] Failed to save purchase record:", error);
      }
    }

    return {
      success: true,
      eventType: "checkout.completed",
      customerId: customer?.id,
      userId,
      referralId,
      paymentAmount: order?.amount,
      ...(isOneTime
        ? {
            purchaseId: order?.id || "",
          }
        : {
            subscription: {
              id: subscription?.id || "",
              customerId: customer?.id || "",
              userId,
              status: "active" as SubscriptionStatus,
              priceId: productId,
              cancelAtPeriodEnd: false,
            },
          }),
    };
  }

  private async handleSubscriptionActive(
    data: Record<string, unknown>,
    eventType: string,
  ): Promise<WebhookResult> {
    const product = data.product as { id: string } | undefined;
    const customer = data.customer as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const id = data.id as string;
    const status = data.status as string;
    const customerId = customer?.id || "";
    const productId = product?.id || "";
    const tier = resolveProductIdToTier(productId);

    const userId =
      (await resolveCheckoutUserId({
        userId: metadata?.userId,
        customerId,
        metadata,
        email: metadata?.guestEmail || metadata?.email,
        fullName: metadata?.guestName,
      })) ?? "";

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "creem",
        subscriptionId: id,
        customerId,
        status: mapCreemStatus(status),
        priceId: productId,
        currentPeriodStart: data.current_period_start_date
          ? new Date(data.current_period_start_date as string)
          : undefined,
        currentPeriodEnd: data.current_period_end_date
          ? new Date(data.current_period_end_date as string)
          : undefined,
      });

      await updateProfileSubscription({
        userId,
        subscriptionTier: tier,
        subscriptionId: id,
        customerId,
        subscriptionStatus: mapCreemStatus(status),
      });

      await saveCustomerId(userId, customerId);
    } else {
      log.warn(
        `[CreemProvider] No userId found for subscription.active. ` +
          `Customer ID: ${customerId}. Subscription will not be synced.`,
      );
    }

    return {
      success: true,
      eventType: mapCreemEventType(eventType) as WebhookEventType,
      customerId: customer?.id,
      userId: userId || undefined,
      subscription: {
        id,
        customerId,
        userId,
        status: mapCreemStatus(status),
        priceId: productId,
        currentPeriodStart: data.current_period_start_date
          ? new Date(data.current_period_start_date as string)
          : undefined,
        currentPeriodEnd: data.current_period_end_date
          ? new Date(data.current_period_end_date as string)
          : undefined,
        cancelAtPeriodEnd: false,
      },
    };
  }

  private async handleSubscriptionPaid(
    data: Record<string, unknown>,
  ): Promise<WebhookResult> {
    const customer = data.customer as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const product = data.product as { id: string } | undefined;
    const id = data.id as string;
    const customerId = customer?.id || "";
    const productId = product?.id || "";
    const lastTransaction = data.last_transaction as
      | { amount: number }
      | undefined;

    const userId =
      (await resolveCheckoutUserId({
        userId: metadata?.userId,
        customerId,
        metadata,
        email: metadata?.guestEmail || metadata?.email,
        fullName: metadata?.guestName,
      })) ?? "";

    // Sync subscription renewal to DB
    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "creem",
        subscriptionId: id,
        customerId,
        status: "active",
        priceId: productId,
        currentPeriodStart: data.current_period_start_date
          ? new Date(data.current_period_start_date as string)
          : undefined,
        currentPeriodEnd: data.current_period_end_date
          ? new Date(data.current_period_end_date as string)
          : undefined,
      });

      // Replenish credits on successful renewal payment
      try {
        const { resetUsage } = await import("@/lib/billing/usage");
        await resetUsage(userId);
        log.debug(`[CreemProvider] Replenished credits for user ${userId}`);
      } catch (creditError) {
        log.error("[CreemProvider] Failed to replenish credits:", creditError);
        captureError(creditError, "creem_credit_replenish_error");
      }
    }

    return {
      success: true,
      eventType: "invoice.paid",
      customerId: customer?.id,
      userId: userId || undefined,
      paymentAmount: lastTransaction?.amount,
      subscription: {
        id,
        customerId,
        userId,
        status: "active",
        priceId: productId,
        cancelAtPeriodEnd: false,
      },
    };
  }

  private async handleSubscriptionCancelled(
    data: Record<string, unknown>,
    eventType: string,
  ): Promise<WebhookResult> {
    const customer = data.customer as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const product = data.product as { id: string } | undefined;
    const id = data.id as string;
    const customerId = customer?.id || "";
    const productId = product?.id || "";

    const userId =
      (await resolveCheckoutUserId({
        userId: metadata?.userId,
        customerId,
        metadata,
        allowGuestProvisioning: false,
      })) ?? "";

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "creem",
        subscriptionId: id,
        customerId,
        status: "canceled",
        priceId: productId,
      });

      // Downgrade to free tier
      await updateProfileSubscription({
        userId,
        subscriptionTier: getDefaultTierId(),
        subscriptionId: id,
        customerId,
        subscriptionStatus: "canceled",
      });
    }

    return {
      success: true,
      eventType: mapCreemEventType(eventType) as WebhookEventType,
      customerId: customer?.id,
      userId: userId || undefined,
      subscription: {
        id,
        customerId,
        userId,
        status: "canceled",
        priceId: productId,
        cancelAtPeriodEnd: true,
      },
    };
  }

  private async handleSubscriptionUpdated(
    data: Record<string, unknown>,
    eventType: string,
  ): Promise<WebhookResult> {
    const customer = data.customer as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const id = data.id as string;
    const status = data.status as string;
    const product = data.product as { id: string } | undefined;
    const customerId = customer?.id || "";
    const productId = product?.id || "";
    const tier = resolveProductIdToTier(productId);
    const cancelAtPeriodEnd =
      eventType === "subscription.scheduled_cancel" ||
      data.canceled_at != null;

    const userId =
      (await resolveCheckoutUserId({
        userId: metadata?.userId,
        customerId,
        metadata,
        email: metadata?.guestEmail || metadata?.email,
        fullName: metadata?.guestName,
      })) ?? "";

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "creem",
        subscriptionId: id,
        customerId,
        status: mapCreemStatus(status),
        priceId: productId,
        currentPeriodStart: data.current_period_start_date
          ? new Date(data.current_period_start_date as string)
          : undefined,
        currentPeriodEnd: data.current_period_end_date
          ? new Date(data.current_period_end_date as string)
          : undefined,
        cancelAtPeriodEnd,
      });

      await updateProfileSubscription({
        userId,
        subscriptionTier: tier,
        subscriptionId: id,
        customerId,
        subscriptionStatus: mapCreemStatus(status),
      });
    }

    return {
      success: true,
      eventType: mapCreemEventType(eventType) as WebhookEventType,
      customerId: customer?.id,
      userId: userId || undefined,
      subscription: {
        id,
        customerId,
        userId,
        status: mapCreemStatus(status),
        priceId: productId,
        cancelAtPeriodEnd,
      },
    };
  }

  private async handleSubscriptionFailed(
    data: Record<string, unknown>,
    eventType: string,
  ): Promise<WebhookResult> {
    const customer = data.customer as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const product = data.product as { id: string } | undefined;
    const id = data.id as string;
    const status = data.status as string;
    const customerId = customer?.id || "";
    const productId = product?.id || "";
    const mappedStatus: SubscriptionStatus =
      status === "unpaid" ? "unpaid" : "past_due";

    const userId =
      (await resolveCheckoutUserId({
        userId: metadata?.userId,
        customerId,
        metadata,
        allowGuestProvisioning: false,
      })) ?? "";

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "creem",
        subscriptionId: id,
        customerId,
        status: mappedStatus,
        priceId: productId,
      });
    }

    return {
      success: true,
      eventType: mapCreemEventType(eventType) as WebhookEventType,
      customerId: customer?.id,
      userId: userId || undefined,
      subscription: {
        id,
        customerId,
        userId,
        status: mappedStatus,
        priceId: productId,
        cancelAtPeriodEnd: false,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // SUBSCRIPTION MANAGEMENT
  // ---------------------------------------------------------------------------

  async getSubscription(subscriptionId: string): Promise<Subscription | null> {
    try {
      const response = await fetchWithTimeout(
        `${getApiBase()}/subscriptions/${subscriptionId}`,
        {
          headers: { "x-api-key": getApiKey() },
        },
      );

      if (!response.ok) return null;

      const data = (await response.json()) as {
        id: string;
        customer: string | { id: string };
        product: string | { id: string };
        status: string;
        current_period_start_date: string;
        current_period_end_date: string;
        canceled_at: string | null;
        metadata?: Record<string, string>;
      };

      const customerId =
        typeof data.customer === "string" ? data.customer : data.customer.id;
      const productId =
        typeof data.product === "string" ? data.product : data.product.id;

      return {
        id: data.id,
        customerId,
        userId: data.metadata?.userId || "",
        status: mapCreemStatus(data.status),
        priceId: productId,
        currentPeriodStart: new Date(data.current_period_start_date),
        currentPeriodEnd: new Date(data.current_period_end_date),
        cancelAtPeriodEnd: data.canceled_at !== null,
      };
    } catch (error) {
      captureError(error, "CreemProvider.getSubscription");
      log.error("[CreemProvider] getSubscription error:", error);
      return null;
    }
  }

  /**
   * Cancels a subscription.
   *
   * Creem's cancel endpoint defaults to cancel-at-period-end ("Scheduled Cancel").
   * For immediate cancellation (e.g. account deletion), we pass
   * `cancel_at_period_end: false` in the request body.
   *
   * @param subscriptionId - Creem subscription ID
   * @param immediate - If true, cancels immediately. If false, cancels at period end.
   */
  async cancelSubscription(
    subscriptionId: string,
    immediate = false,
  ): Promise<void> {
    const headers: Record<string, string> = {
      "x-api-key": getApiKey(),
      "Content-Type": "application/json",
    };

    const body = immediate
      ? JSON.stringify({ cancel_at_period_end: false })
      : undefined;

    const response = await fetchWithTimeout(
      `${getApiBase()}/subscriptions/${subscriptionId}/cancel`,
      {
        method: "POST",
        headers,
        ...(body ? { body } : {}),
      },
    );

    if (!response.ok) {
      throw new Error(
        `Failed to cancel Creem subscription: ${response.status}`,
      );
    }
  }

  // ---------------------------------------------------------------------------
  // CUSTOMER MANAGEMENT
  // ---------------------------------------------------------------------------

  async getOrCreateCustomer(userId: string, email: string): Promise<string> {
    // Check if we already have a customer ID for this user
    const existingCustomerId = await getCustomerIdByUserId(userId);
    if (existingCustomerId) {
      return existingCustomerId;
    }

    // Search for existing customer by email
    try {
      const response = await fetchWithTimeout(
        `${getApiBase()}/customers?email=${encodeURIComponent(email)}`,
        {
          headers: { "x-api-key": getApiKey() },
        },
      );

      if (response.ok) {
        const data = (await response.json()) as {
          items?: Array<{ id: string; email: string }>;
        };
        const existing = data.items?.find((c) => c.email === email);
        if (existing) {
          await saveCustomerId(userId, existing.id);
          return existing.id;
        }
      }
    } catch {
      // If search fails, proceed to create
    }

    // Create new customer
    const response = await fetchWithTimeout(`${getApiBase()}/customers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": getApiKey(),
      },
      body: JSON.stringify({
        email,
        name: email.split("@")[0],
        metadata: { userId },
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to create Creem customer: ${response.status}`);
    }

    const newCustomer = (await response.json()) as { id: string };
    await saveCustomerId(userId, newCustomer.id);
    return newCustomer.id;
  }

  // ---------------------------------------------------------------------------
  // PAYMENT METHOD RETRIEVAL
  // ---------------------------------------------------------------------------

  /**
   * Attempts to retrieve payment methods for a Creem customer.
   * Creem does not currently expose card-level details via API,
   * so this returns an empty array after verifying the customer exists.
   *
   * @param customerId - Creem customer ID
   * @returns Empty array (Creem does not expose card details)
   */
  async getPaymentMethods(customerId: string): Promise<PaymentMethod[]> {
    try {
      // Verify the customer exists via Creem API
      const response = await fetchWithTimeout(
        `${getApiBase()}/customers/${customerId}`,
        {
          headers: { "x-api-key": getApiKey() },
        },
      );

      if (!response.ok) return [];

      // Creem does not expose card details in the customer object
      return [];
    } catch (error) {
      captureError(error, "CreemProvider.getPaymentMethods");
      log.error("[CreemProvider] getPaymentMethods error:", error);
      return [];
    }
  }

  // ---------------------------------------------------------------------------
  // SEAT-BASED BILLING (NOT NATIVELY SUPPORTED)
  // ---------------------------------------------------------------------------

  /**
   * Updates seat count for a subscription.
   *
   * NOTE: Creem supports `units` on subscriptions. We update via the
   * subscription items endpoint.
   */
  async updateSeatCount(update: SeatUpdate): Promise<void> {
    log.warn(
      `[Creem] updateSeatCount called for subscription ${update.subscriptionId} ` +
        `with quantity ${update.newQuantity}. ` +
        "Creem supports units — attempting update.",
    );

    // Creem supports units through subscription items
    // This is a best-effort implementation
    try {
      const response = await fetchWithTimeout(
        `${getApiBase()}/subscriptions/${update.subscriptionId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": getApiKey(),
          },
          body: JSON.stringify({
            units: update.newQuantity,
          }),
        },
      );

      if (!response.ok) {
        log.warn(`[Creem] Failed to update seat count: ${response.status}`);
      }
    } catch (error) {
      log.warn("[Creem] updateSeatCount error:", error);
    }
  }
}
