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
 * - CREEM_STARTER_MONTHLY_PRODUCT_ID
 * - CREEM_STARTER_YEARLY_PRODUCT_ID
 * - CREEM_STARTER_LIFETIME_PRODUCT_ID
 * - CREEM_PRO_MONTHLY_PRODUCT_ID
 * - CREEM_PRO_YEARLY_PRODUCT_ID
 * - CREEM_PRO_LIFETIME_PRODUCT_ID
 *
 * @see https://docs.creem.io
 * =============================================================================
 */

import { log } from "@/lib/system/logger";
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
  savePurchase,
  convertAffiliateReferral,
  isWebhookEventProcessed,
  logWebhookEventStart,
} from "../db-sync";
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

function resolveProductIdToTier(productId: string): string {
  const envMap: Record<string, string> = {
    [process.env.CREEM_STARTER_MONTHLY_PRODUCT_ID || ""]: "starter",
    [process.env.CREEM_STARTER_YEARLY_PRODUCT_ID || ""]: "starter",
    [process.env.CREEM_STARTER_LIFETIME_PRODUCT_ID || ""]: "starter",
    [process.env.CREEM_PRO_MONTHLY_PRODUCT_ID || ""]: "pro",
    [process.env.CREEM_PRO_YEARLY_PRODUCT_ID || ""]: "pro",
    [process.env.CREEM_PRO_LIFETIME_PRODUCT_ID || ""]: "pro",
  };
  return envMap[productId] || "unknown";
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
 */
export class CreemProvider implements PaymentProvider {
  readonly name = "creem" as const;

  // ---------------------------------------------------------------------------
  // CHECKOUT
  // ---------------------------------------------------------------------------

  async createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult> {
    try {
      const metadata: Record<string, string> = {
        userId: params.userId,
      };
      if (params.referralId) {
        metadata.referralId = params.referralId;
      }
      if (params.mode) {
        metadata.mode = params.mode;
      }

      const response = await fetch(`${getApiBase()}/checkouts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": getApiKey(),
        },
        body: JSON.stringify({
          product_id: params.priceId,
          success_url: params.successUrl,
          request_id: `checkout-${params.userId}-${Date.now()}`,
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
      const response = await fetch(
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
    try {
      const body =
        typeof payload === "string" ? payload : payload.toString("utf-8");
      const event = JSON.parse(body) as {
        id: string;
        event_type: string;
        created_at: number;
        data: Record<string, unknown>;
      };

      // Extract signature from headers object or use directly
      const signature =
        typeof headers === "string"
          ? headers
          : headers["x-creem-signature"] || headers["creem-signature"] || "";

      log.debug(
        `[Creem] Received webhook (sig: ${signature.substring(0, 8)}...)`,
      );
      const eventType = event.event_type;
      const internalType = mapCreemEventType(eventType);
      const data = event.data;

      if (internalType === "unknown") {
        log.debug(`[Creem] Unhandled event type: ${eventType}`);
        return { success: true };
      }

      // Generate unique event ID from entity ID only.
      // Using just the entity ID ensures deduplication across multiple
      // events for the same entity.
      const eventId = event.id || `creem_${Date.now()}`;

      // IDEMPOTENCY CHECK: Prevent duplicate processing
      const alreadyProcessed = await isWebhookEventProcessed("creem", eventId);
      if (alreadyProcessed) {
        log.debug(`[Creem] Skipping duplicate event: ${eventId}`);
        return {
          success: true,
          eventType: internalType,
        };
      }

      // Log event start for tracking
      await logWebhookEventStart({
        provider: "creem",
        eventId,
        eventType,
        payload: body,
      });

      // Route to handler based on event type
      switch (eventType) {
        case "checkout.completed":
          return await this.handleCheckoutCompleted(data);

        case "subscription.active":
        case "subscription.trialing":
          return this.handleSubscriptionActive(data, eventType);

        case "subscription.paid":
          return this.handleSubscriptionPaid(data);

        case "subscription.canceled":
        case "subscription.expired":
          return this.handleSubscriptionCancelled(data, eventType);

        case "subscription.paused":
        case "subscription.update":
          return this.handleSubscriptionUpdated(data, eventType);

        case "subscription.past_due":
        case "subscription.unpaid":
          return this.handleSubscriptionFailed(data, eventType);

        default:
          return { success: true };
      }
    } catch (error) {
      console.error("[Creem] Webhook handling error:", error);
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
    const order = data.order as { id: string; amount: number } | undefined;

    const userId = metadata?.userId || "";
    const referralId = metadata?.referralId;
    const customerId = customer?.id || "";
    const productId = product?.id || "";
    const tier = resolveProductIdToTier(productId);
    log.debug(`[Creem] Checkout completed: tier=${tier}, userId=${userId}`);
    const isOneTime = !subscription;

    // For one-time payments, save purchase record (required for download tokens)
    if (isOneTime && userId && customerId) {
      try {
        await saveCustomerId(userId, customerId);

        const amount = order?.amount ?? 0;
        const productName =
          product?.name ?? metadata?.productId ?? "One-time purchase";

        // Update user profile with tier
        const { db } = await import("@/lib/db");
        const { profiles } = await import("@/lib/db/schema");
        const { eq } = await import("drizzle-orm");

        await db
          .update(profiles)
          .set({
            subscriptionTier: tier,
            customerId,
            subscriptionStatus: "active",
            updatedAt: new Date(),
          })
          .where(eq(profiles.id, userId));

        await savePurchase({
          userId,
          provider: "creem",
          providerPaymentId: order?.id || "",
          providerCustomerId: customerId,
          tierGranted: tier,
          amount,
          currency: "usd",
          productName,
          referralId,
          productId: metadata?.productId,
          email: customer?.email || undefined,
        });

        if (referralId && amount > 0) {
          await convertAffiliateReferral(referralId, amount);
        }

        // Create invoice record
        if (amount > 0) {
          try {
            const { createInvoice } = await import("@/lib/invoices");
            await createInvoice({
              userId,
              amount,
              currency: "usd",
              description: productName,
              providerInvoiceId: order?.id || undefined,
              providerCustomerId: customerId,
              billingEmail: customer?.email || undefined,
            });
          } catch (invoiceError) {
            console.error("[Creem] Failed to create invoice:", invoiceError);
          }
        }
      } catch (error) {
        console.error("[Creem] Failed to save purchase record:", error);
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

  private handleSubscriptionActive(
    data: Record<string, unknown>,
    eventType: string,
  ): WebhookResult {
    const product = data.product as { id: string } | undefined;
    const customer = data.customer as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const id = data.id as string;
    const status = data.status as string;

    return {
      success: true,
      eventType: mapCreemEventType(eventType) as WebhookEventType,
      customerId: customer?.id,
      userId: metadata?.userId,
      subscription: {
        id,
        customerId: customer?.id || "",
        userId: metadata?.userId || "",
        status: mapCreemStatus(status),
        priceId: product?.id || "",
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

  private handleSubscriptionPaid(data: Record<string, unknown>): WebhookResult {
    const customer = data.customer as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const id = data.id as string;
    const lastTransaction = data.last_transaction as
      | { amount: number }
      | undefined;

    return {
      success: true,
      eventType: "invoice.paid",
      customerId: customer?.id,
      userId: metadata?.userId,
      paymentAmount: lastTransaction?.amount,
      subscription: {
        id,
        customerId: customer?.id || "",
        userId: metadata?.userId || "",
        status: "active",
        priceId: "",
        cancelAtPeriodEnd: false,
      },
    };
  }

  private handleSubscriptionCancelled(
    data: Record<string, unknown>,
    eventType: string,
  ): WebhookResult {
    const customer = data.customer as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const id = data.id as string;

    return {
      success: true,
      eventType: mapCreemEventType(eventType) as WebhookEventType,
      customerId: customer?.id,
      userId: metadata?.userId,
      subscription: {
        id,
        customerId: customer?.id || "",
        userId: metadata?.userId || "",
        status: "canceled",
        priceId: "",
        cancelAtPeriodEnd: true,
      },
    };
  }

  private handleSubscriptionUpdated(
    data: Record<string, unknown>,
    eventType: string,
  ): WebhookResult {
    const customer = data.customer as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const id = data.id as string;
    const status = data.status as string;
    const product = data.product as { id: string } | undefined;

    return {
      success: true,
      eventType: mapCreemEventType(eventType) as WebhookEventType,
      customerId: customer?.id,
      userId: metadata?.userId,
      subscription: {
        id,
        customerId: customer?.id || "",
        userId: metadata?.userId || "",
        status: mapCreemStatus(status),
        priceId: product?.id || "",
        cancelAtPeriodEnd: status === "paused",
      },
    };
  }

  private handleSubscriptionFailed(
    data: Record<string, unknown>,
    eventType: string,
  ): WebhookResult {
    const customer = data.customer as { id: string } | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const id = data.id as string;
    const status = data.status as string;

    return {
      success: true,
      eventType: mapCreemEventType(eventType) as WebhookEventType,
      customerId: customer?.id,
      userId: metadata?.userId,
      subscription: {
        id,
        customerId: customer?.id || "",
        userId: metadata?.userId || "",
        status: status === "unpaid" ? "unpaid" : "past_due",
        priceId: "",
        cancelAtPeriodEnd: false,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // SUBSCRIPTION MANAGEMENT
  // ---------------------------------------------------------------------------

  async getSubscription(subscriptionId: string): Promise<Subscription | null> {
    try {
      const response = await fetch(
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
      console.error("[Creem] getSubscription error:", error);
      return null;
    }
  }

  async cancelSubscription(subscriptionId: string): Promise<void> {
    const response = await fetch(
      `${getApiBase()}/subscriptions/${subscriptionId}/cancel`,
      {
        method: "POST",
        headers: { "x-api-key": getApiKey() },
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
    // Search for existing customer by email
    try {
      const response = await fetch(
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
        if (existing) return existing.id;
      }
    } catch {
      // If search fails, proceed to create
    }

    // Create new customer
    const response = await fetch(`${getApiBase()}/customers`, {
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
      const response = await fetch(`${getApiBase()}/customers/${customerId}`, {
        headers: { "x-api-key": getApiKey() },
      });

      if (!response.ok) return [];

      // Creem does not expose card details in the customer object
      return [];
    } catch (error) {
      console.error("[CreemProvider] getPaymentMethods error:", error);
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
      const response = await fetch(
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
