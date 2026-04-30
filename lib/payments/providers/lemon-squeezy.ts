/**
 * =============================================================================
 * LEMON SQUEEZY PAYMENT PROVIDER
 * =============================================================================
 *
 * Complete implementation of the PaymentProvider interface for Lemon Squeezy.
 * Lemon Squeezy is a Merchant of Record, handling all taxes and compliance.
 * This provider is fully self-contained - deleting this file will not affect
 * other payment providers.
 *
 * REQUIRED ENVIRONMENT VARIABLES:
 * - LEMONSQUEEZY_API_KEY: Your Lemon Squeezy API key
 * - LEMONSQUEEZY_WEBHOOK_SECRET: Webhook signing secret
 * - LEMONSQUEEZY_STORE_ID: Your store ID
 * - LEMONSQUEEZY_TEST_MODE: 'true' for test mode (default: true)
 *
 * SETUP:
 * 1. Create a Lemon Squeezy account at https://lemonsqueezy.com
 * 2. Create a store and get your store ID
 * 3. Generate an API key from settings
 * 4. Create products with variants (pricing)
 * 5. Set up a webhook endpoint pointing to /api/webhooks/lemon-squeezy
 *
 * @see https://docs.lemonsqueezy.com/api
 * @see https://github.com/lmsqueezy/lemonsqueezy.js
 * =============================================================================
 */

import {
  lemonSqueezySetup,
  createCheckout,
  getSubscription as lsGetSubscription,
  cancelSubscription as lsCancelSubscription,
  getCustomer,
  listCustomers,
} from "@lemonsqueezy/lemonsqueezy.js";
import { createHmac, timingSafeEqual } from "crypto";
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
  syncSubscriptionToDb,
  updateProfileSubscription,
  getCustomerIdByUserId,
  saveCustomerId,
  getUserIdByCustomerId,
  isWebhookEventProcessed,
  logWebhookEventStart,
  logWebhookEventComplete,
  savePurchase,
  convertAffiliateReferral,
  mapPriceIdToTier,
  resolveCheckoutUserId,
} from "../db-sync";
import { mapProductNameToTier } from "../utils";
import { isValidTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// LEMON SQUEEZY SETUP
// =============================================================================

/**
 * Initialize Lemon Squeezy SDK.
 * Called lazily on first use.
 */
let isInitialized = false;

function initLemonSqueezy(): void {
  if (isInitialized) return;

  const apiKey = process.env.LEMONSQUEEZY_API_KEY;
  if (!apiKey) {
    throw new Error(
      "[LemonSqueezyProvider] LEMONSQUEEZY_API_KEY environment variable is not set",
    );
  }

  // LemonSqueezy SDK's Config type doesn't include `fetch`, but the
  // runtime accepts it. Cast to bypass the type limitation.
  lemonSqueezySetup({
    apiKey,
    onError: (error) => {
      log.error("[LemonSqueezy SDK Error]", error);
      captureError(error, "lemon_squeezy_sdk_error");
    },
    fetch: ((input: RequestInfo | URL, init?: RequestInit) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 45_000);
      return fetch(input, { ...init, signal: controller.signal }).finally(() =>
        clearTimeout(timeout),
      );
    }) as typeof globalThis.fetch,
  } as Parameters<typeof lemonSqueezySetup>[0]);

  isInitialized = true;
}

// =============================================================================
// LEMON SQUEEZY PROVIDER CLASS
// =============================================================================

/**
 * Lemon Squeezy implementation of the PaymentProvider interface.
 *
 * Features:
 * - Checkout for subscription signups
 * - Customer Portal URLs for self-service management
 * - Webhook handling with HMAC signature verification
 * - Subscription lifecycle management
 *
 * @example
 * ```ts
 * const provider = new LemonSqueezyProvider();
 * const result = await provider.createCheckoutSession({
 *   priceId: 'variant_xxx', // Lemon Squeezy variant ID
 *   userId: 'user_123',
 *   email: 'user@example.com',
 *   successUrl: '/dashboard?checkout=success',
 *   cancelUrl: '/pricing'
 * });
 * ```
 */
export class LemonSqueezyProvider implements PaymentProvider {
  readonly name = "Lemon Squeezy";

  // ---------------------------------------------------------------------------
  // CHECKOUT
  // ---------------------------------------------------------------------------

  /**
   * Creates a Lemon Squeezy Checkout.
   *
   * @param params - Checkout configuration
   * @returns Checkout result with redirect URL
   */
  async createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult> {
    try {
      initLemonSqueezy();

      const storeId = process.env.LEMONSQUEEZY_STORE_ID;
      if (!storeId) {
        throw new Error("LEMONSQUEEZY_STORE_ID is not configured");
      }

      // Build custom data with userId and optional referralId
      const customData: Record<string, string> = { ...params.metadata };
      if (params.userId) {
        customData.userId = params.userId;
      }
      if (params.referralId) {
        customData.referralId = params.referralId;
      }

      // Create checkout — Lemon Squeezy determines mode (subscription vs one-time)
      // based on the variant configuration in the dashboard
      const checkoutOptions: Parameters<typeof createCheckout>[2] = {
        checkoutData: {
          email: params.email,
          custom: customData,
        },
        productOptions: {
          redirectUrl: params.successUrl,
        },
        checkoutOptions: {
          discount: !!params.couponCode,
        },
        testMode: process.env.LEMONSQUEEZY_TEST_MODE === "true",
      };

      // Lemon Squeezy uses variantQuantities for seat-based quantity
      if (params.quantity && params.quantity > 1) {
        // Validate priceId is a valid numeric variant ID before conversion
        const variantId = Number(params.priceId);
        if (Number.isNaN(variantId)) {
          throw new Error(
            `Invalid priceId "${params.priceId}": must be a numeric Lemon Squeezy variant ID`,
          );
        }

        checkoutOptions.checkoutData = {
          ...checkoutOptions.checkoutData,
          variantQuantities: [
            {
              variantId,
              quantity: params.quantity,
            },
          ],
        };
      }

      const { data, error } = await createCheckout(
        storeId,
        params.priceId,
        checkoutOptions,
      );

      if (error) {
        throw new Error(error.message);
      }

      if (!data?.data?.attributes?.url) {
        throw new Error("No checkout URL returned");
      }

      return {
        success: true,
        checkoutUrl: data.data.attributes.url,
        sessionId: data.data.id,
      };
    } catch (error) {
      log.error("[LemonSqueezyProvider] createCheckoutSession error:", error);
      captureError(error, "lemon_squeezy_checkout_error");
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to create checkout",
      };
    }
  }

  // ---------------------------------------------------------------------------
  // BILLING PORTAL
  // ---------------------------------------------------------------------------

  /**
   * Gets the customer portal URL for a subscription.
   * Lemon Squeezy provides portal URLs per subscription, not per customer.
   *
   * @param customerId - Lemon Squeezy customer ID
   * @param returnUrl - URL to return to (not used by Lemon Squeezy)
   * @returns Portal result with redirect URL
   */
  async createBillingPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<PortalResult> {
    try {
      initLemonSqueezy();

      // Get customer to find their subscription portal URL
      const { data, error } = await getCustomer(customerId);

      if (error) {
        throw new Error(error.message);
      }

      // Lemon Squeezy stores the customer portal URL in the customer object
      const portalUrl = data?.data?.attributes?.urls?.customer_portal;

      if (!portalUrl) {
        // Fallback: construct a generic portal URL
        return {
          success: false,
          error:
            "Customer portal URL not available. Customer may not have an active subscription.",
        };
      }

      // Add return URL as query param
      const url = new URL(portalUrl);
      url.searchParams.set("return_url", returnUrl);

      return {
        success: true,
        portalUrl: url.toString(),
      };
    } catch (error) {
      log.error(
        "[LemonSqueezyProvider] createBillingPortalSession error:",
        error,
      );
      captureError(error, "lemon_squeezy_portal_error");
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to get portal URL",
      };
    }
  }

  // ---------------------------------------------------------------------------
  // WEBHOOK HANDLING
  // ---------------------------------------------------------------------------

  /**
   * Handles incoming Lemon Squeezy webhooks.
   * Verifies HMAC signature and processes subscription lifecycle events.
   *
   * @param payload - Raw request body
   * @param signature - X-Signature header value
   * @returns Webhook processing result
   */
  async handleWebhook(
    payload: string | Buffer,
    headers: string | Record<string, string>,
  ): Promise<WebhookResult> {
    const startTime = Date.now();
    let logId: string | null = null;

    try {
      const webhookSecret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;

      if (!webhookSecret) {
        throw new Error("LEMONSQUEEZY_WEBHOOK_SECRET is not configured");
      }

      // Extract signature from headers object or use directly
      const signature =
        typeof headers === "string" ? headers : headers["x-signature"] || "";

      // Convert payload to string
      const payloadString =
        typeof payload === "string" ? payload : payload.toString("utf-8");

      // Verify HMAC signature
      const hmac = createHmac("sha256", webhookSecret);
      const digest = hmac.update(payloadString).digest("hex");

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

      // Parse payload
      const event = JSON.parse(payloadString) as {
        meta: {
          event_name: string;
          custom_data?: {
            userId?: string;
          };
        };
        data: {
          id: string;
          type: string;
          attributes: Record<string, unknown>;
        };
      };

      const eventId = event.data.id
        ? `${event.meta.event_name}:${event.data.type}:${event.data.id}`
        : `${event.meta.event_name}:${event.data.type}:lemon_${Date.now()}`;

      // IDEMPOTENCY CHECK: Prevent duplicate processing
      const alreadyProcessed = await isWebhookEventProcessed(
        "lemon-squeezy",
        eventId,
      );
      if (alreadyProcessed) {
        log.debug(
          `[LemonSqueezyProvider] Skipping duplicate event: ${eventId}`,
        );
        return {
          success: true,
          eventType: this.mapLemonSqueezyEventType(event.meta.event_name),
        };
      }

      // Log event start for tracking
      logId = await logWebhookEventStart({
        provider: "lemon-squeezy",
        eventId,
        eventType: event.meta.event_name,
        payload: payloadString,
      });
      if (!logId) {
        log.debug(
          `[LemonSqueezyProvider] Skipping claimed duplicate event: ${eventId}`,
        );
        return {
          success: true,
          eventType: this.mapLemonSqueezyEventType(event.meta.event_name),
        };
      }

      // Process event based on type
      let result: WebhookResult;
      switch (event.meta.event_name) {
        case "subscription_created":
          result = await this.handleSubscriptionCreated(event);
          break;

        case "subscription_updated":
          result = await this.handleSubscriptionUpdated(event);
          break;

        case "subscription_cancelled":
          result = await this.handleSubscriptionCancelled(event);
          break;

        case "subscription_resumed":
          result = await this.handleSubscriptionResumed(event);
          break;

        case "subscription_expired":
          result = await this.handleSubscriptionExpired(event);
          break;

        case "subscription_payment_success":
          result = await this.handlePaymentSuccess(event);
          break;

        case "subscription_payment_failed":
          result = await this.handlePaymentFailed(event);
          break;

        case "order_created":
          result = await this.handleOrderCreated(event);
          break;

        default:
          result = {
            success: true,
            eventType: this.mapLemonSqueezyEventType(event.meta.event_name),
          };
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
      log.error("[LemonSqueezyProvider] handleWebhook error:", error);
      captureError(error, "lemon_squeezy_webhook_unexpected");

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
          error instanceof Error ? error.message : "Webhook processing failed",
      };
    }
  }

  /**
   * Handles subscription_created event.
   */
  private async handleSubscriptionCreated(event: {
    meta: { custom_data?: { userId?: string } };
    data: { id: string; attributes: Record<string, unknown> };
  }): Promise<WebhookResult> {
    const attrs = event.data.attributes;
    const customerId = String(attrs.customer_id);
    const customData = event.meta.custom_data as
      | Record<string, string>
      | undefined;

    const userId = await resolveCheckoutUserId({
      userId: customData?.userId,
      customerId,
      metadata: customData,
      email: String(attrs.user_email || "") || customData?.guestEmail,
      fullName: customData?.guestName,
    });

    if (!userId) {
      log.warn(
        "[LemonSqueezyProvider] No userId found for subscription webhook. " +
          `Customer ID: ${customerId}. Subscription will not be synced.`,
      );
      return {
        success: true,
        eventType: "subscription.created",
        customerId,
      };
    }

    await syncSubscriptionToDb({
      userId,
      provider: "lemon-squeezy",
      subscriptionId: event.data.id,
      customerId,
      status: this.mapLemonSqueezyStatus(String(attrs.status)),
      priceId: String(attrs.variant_id),
      currentPeriodStart: attrs.renews_at
        ? new Date(String(attrs.created_at))
        : undefined,
      currentPeriodEnd: attrs.renews_at
        ? new Date(String(attrs.renews_at))
        : undefined,
      cancelAtPeriodEnd: attrs.cancelled === true,
      trialEnd: attrs.trial_ends_at
        ? new Date(String(attrs.trial_ends_at))
        : undefined,
      quantity: attrs.quantity ? Number(attrs.quantity) : undefined,
    });

    // Save customer ID to profile
    await saveCustomerId(userId, customerId);

    return {
      success: true,
      eventType: "subscription.created",
      customerId,
      userId,
    };
  }

  /**
   * Handles subscription_updated event.
   */
  private async handleSubscriptionUpdated(event: {
    meta: { custom_data?: { userId?: string } };
    data: { id: string; attributes: Record<string, unknown> };
  }): Promise<WebhookResult> {
    const attrs = event.data.attributes;
    const customerId = String(attrs.customer_id);
    const customData = event.meta.custom_data as
      | Record<string, string>
      | undefined;
    const userId = await resolveCheckoutUserId({
      userId: customData?.userId,
      customerId,
      metadata: customData,
      email: String(attrs.user_email || "") || customData?.guestEmail,
      fullName: customData?.guestName,
    });

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "lemon-squeezy",
        subscriptionId: event.data.id,
        customerId,
        status: this.mapLemonSqueezyStatus(String(attrs.status)),
        priceId: String(attrs.variant_id),
        currentPeriodEnd: attrs.renews_at
          ? new Date(String(attrs.renews_at))
          : undefined,
        cancelAtPeriodEnd: attrs.cancelled === true,
        quantity: attrs.quantity ? Number(attrs.quantity) : undefined,
      });
    }

    return {
      success: true,
      eventType: "subscription.updated",
      customerId,
      userId: userId ?? undefined,
    };
  }

  /**
   * Handles subscription_cancelled event.
   */
  private async handleSubscriptionCancelled(event: {
    meta: { custom_data?: { userId?: string } };
    data: { id: string; attributes: Record<string, unknown> };
  }): Promise<WebhookResult> {
    const attrs = event.data.attributes;
    const customerId = String(attrs.customer_id);
    const customData = event.meta.custom_data as
      | Record<string, string>
      | undefined;
    const userId = await resolveCheckoutUserId({
      userId: customData?.userId,
      customerId,
      metadata: customData,
      allowGuestProvisioning: false,
    });

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "lemon-squeezy",
        subscriptionId: event.data.id,
        customerId,
        status: "canceled",
        priceId: String(attrs.variant_id),
        currentPeriodEnd: attrs.ends_at
          ? new Date(String(attrs.ends_at))
          : undefined,
        cancelAtPeriodEnd: true,
        quantity: attrs.quantity ? Number(attrs.quantity) : undefined,
      });
    }

    return {
      success: true,
      eventType: "subscription.deleted",
      customerId,
      userId: userId ?? undefined,
    };
  }

  /**
   * Handles subscription_resumed event.
   */
  private async handleSubscriptionResumed(event: {
    meta: { custom_data?: { userId?: string } };
    data: { id: string; attributes: Record<string, unknown> };
  }): Promise<WebhookResult> {
    return this.handleSubscriptionUpdated(event);
  }

  /**
   * Handles subscription_expired event.
   */
  private async handleSubscriptionExpired(event: {
    meta: { custom_data?: { userId?: string } };
    data: { id: string; attributes: Record<string, unknown> };
  }): Promise<WebhookResult> {
    const attrs = event.data.attributes;
    const customerId = String(attrs.customer_id);
    const customData = event.meta.custom_data as
      | Record<string, string>
      | undefined;
    const userId = await resolveCheckoutUserId({
      userId: customData?.userId,
      customerId,
      metadata: customData,
      allowGuestProvisioning: false,
    });

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "lemon-squeezy",
        subscriptionId: event.data.id,
        customerId,
        status: "canceled",
        priceId: String(attrs.variant_id),
      });
    }

    return {
      success: true,
      eventType: "subscription.deleted",
      customerId,
      userId: userId ?? undefined,
    };
  }

  /**
   * Handles subscription_payment_success event.
   * Creates an invoice record in the database.
   */
  private async handlePaymentSuccess(event: {
    data: { attributes: Record<string, unknown> };
  }): Promise<WebhookResult> {
    const attrs = event.data.attributes;
    const customerId = String(attrs.customer_id);
    const userId = await getUserIdByCustomerId(customerId);

    // Create invoice record if we have a user
    if (userId) {
      try {
        const { createInvoice } = await import("@/lib/invoices");
        const amount = Number(attrs.total) || Number(attrs.subtotal) || 0;

        if (amount > 0) {
          await createInvoice({
            userId,
            amount,
            currency: String(attrs.currency || "usd"),
            description: String(attrs.product_name || "Subscription payment"),
            billingEmail: String(attrs.user_email || ""),
            providerInvoiceId: String(attrs.id || ""),
            providerCustomerId: customerId,
          });
        }
      } catch (error) {
        log.error("[LemonSqueezyProvider] Failed to create invoice:", error);
        captureError(error, "lemon_squeezy_invoice_creation_error");
      }

      // Replenish credits on successful renewal payment
      try {
        const { resetUsage } = await import("@/lib/billing/usage");
        await resetUsage(userId);
        log.debug(
          `[LemonSqueezyProvider] Replenished credits for user ${userId}`,
        );
      } catch (creditError) {
        log.error(
          "[LemonSqueezyProvider] Failed to replenish credits:",
          creditError,
        );
        captureError(creditError, "lemon_squeezy_credit_replenish_error");
      }
    }

    return {
      success: true,
      eventType: "invoice.paid",
      customerId,
      userId: userId ?? undefined,
    };
  }

  /**
   * Handles subscription_payment_failed event.
   */
  private async handlePaymentFailed(event: {
    data: { id: string; attributes: Record<string, unknown> };
  }): Promise<WebhookResult> {
    const attrs = event.data.attributes;
    const customerId = String(attrs.customer_id);
    const userId = await getUserIdByCustomerId(customerId);

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "lemon-squeezy",
        subscriptionId: event.data.id,
        customerId,
        status: "past_due",
        priceId: String(attrs.variant_id),
        quantity: attrs.quantity ? Number(attrs.quantity) : undefined,
      });
    }

    return {
      success: true,
      eventType: "invoice.failed",
      customerId,
      userId: userId ?? undefined,
    };
  }

  /**
   * Handles order_created event (for one-time payments).
   *
   * Grants user access by:
   * 1. Looking up the userId from custom_data or customer mapping
   * 2. Upgrading the user's subscription tier based on the product/variant
   * 3. Saving the customer ID mapping for future lookups
   * 4. Creating an invoice record for the purchase
   */
  private async handleOrderCreated(event: {
    meta: {
      custom_data?: {
        userId?: string;
        referralId?: string;
        productId?: string;
        tierId?: string;
      };
    };
    data: { id: string; attributes: Record<string, unknown> };
  }): Promise<WebhookResult> {
    const attrs = event.data.attributes;
    const customerId = String(attrs.customer_id);
    const userEmail = String(attrs.user_email || "");
    const customData = event.meta.custom_data as
      | Record<string, string>
      | undefined;
    const referralId = customData?.referralId;
    const userId = await resolveCheckoutUserId({
      userId: customData?.userId,
      customerId,
      metadata: customData,
      email: userEmail || customData?.guestEmail || customData?.email,
      fullName: customData?.guestName,
      allowGuestProvisioning: false,
    });

    if (!userId && !customData?.productId) {
      log.warn(
        "[LemonSqueezyProvider] No userId found for order webhook. " +
          `Customer ID: ${customerId}, Email: ${userEmail}. ` +
          `Order will not grant access.`,
      );
      return {
        success: true,
        eventType: "checkout.completed",
        customerId,
      };
    }

    try {
      if (userId) {
        await saveCustomerId(userId, customerId);
      }

      // 2. Determine the tier to grant based on variant/product
      const variantId = String(attrs.variant_id || "");

      // Determine tier using a reliability cascade:
      // 1. Checkout metadata tierId (set by createCheckout action — most reliable)
      // 2. Variant ID → tier map (configuration-based, no string matching)
      // 3. Product name matching (last resort fallback)
      const metadataTierId = customData?.tierId;

      let tierToGrant: string;
      if (metadataTierId && isValidTierId(metadataTierId)) {
        tierToGrant = metadataTierId;
      } else if (variantId) {
        tierToGrant = mapPriceIdToTier(variantId);
      } else {
        tierToGrant = mapProductNameToTier(String(attrs.product_name || ""));
      }

      // 3. Save purchase record FIRST so resolveEffectiveTier() can see it
      const amount = Number(attrs.total) || Number(attrs.subtotal) || 0;
      await savePurchase({
        userId,
        provider: "lemon-squeezy",
        providerPaymentId: event.data.id,
        providerCustomerId: customerId,
        // Digital products do NOT grant a tier — only lifetime plan purchases do
        tierGranted: customData?.productId ? null : tierToGrant,
        amount,
        currency: String(attrs.currency || "usd"),
        productName: String(attrs.product_name || "One-time purchase"),
        referralId,
        productId: customData?.productId,
        email: String(attrs.user_email || "") || undefined,
      });

      // 4. Only update profile tier for TIER-GRANTING purchases (lifetime plans).
      // Digital product purchases (with custom_data.productId) are NOT tier-granting
      // — they only create purchase records with download tokens.
      if (userId && !customData?.productId) {
        await updateProfileSubscription({
          userId,
          subscriptionTier: tierToGrant,
          subscriptionId: event.data.id,
          customerId,
          subscriptionStatus: "active",
        });
      }

      log.debug(
        `[LemonSqueezyProvider] Granted "${tierToGrant}" tier to ${userId ?? "guest"} ` +
          `for order ${event.data.id} (variant: ${variantId})`,
      );

      // 5. Convert affiliate referral if present
      if (referralId && amount > 0) {
        await convertAffiliateReferral(referralId, amount, userId);
      }

      // 6. Create invoice record for the purchase
      if (userId && amount > 0) {
        try {
          const { createInvoice } = await import("@/lib/invoices");
          await createInvoice({
            userId,
            amount,
            currency: String(attrs.currency || "usd"),
            description: String(attrs.product_name || "One-time purchase"),
            billingEmail: userEmail,
            providerInvoiceId: event.data.id,
            providerCustomerId: customerId,
          });
        } catch (invoiceError) {
          log.error(
            "[LemonSqueezyProvider] Failed to create invoice for order:",
            invoiceError,
          );
          captureError(invoiceError, "lemon_squeezy_order_invoice_error");
          // Non-critical - don't fail the webhook
        }
      }

      return {
        success: true,
        eventType: "purchase.completed",
        customerId,
        userId: userId ?? undefined,
        referralId,
        paymentAmount: amount > 0 ? amount : undefined,
      };
    } catch (error) {
      log.error(
        "[LemonSqueezyProvider] Failed to grant access for order:",
        error,
      );
      captureError(error, "lemon_squeezy_order_access_error");
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to grant access for order",
      };
    }
  }

  // ---------------------------------------------------------------------------
  // SUBSCRIPTION MANAGEMENT
  // ---------------------------------------------------------------------------

  /**
   * Retrieves a subscription by ID.
   *
   * @param subscriptionId - Lemon Squeezy subscription ID
   * @returns Subscription data or null
   */
  async getSubscription(subscriptionId: string): Promise<Subscription | null> {
    try {
      initLemonSqueezy();

      const { data, error } = await lsGetSubscription(subscriptionId);

      if (error || !data) {
        return null;
      }

      const attrs = data.data.attributes;
      const customerId = String(attrs.customer_id);
      const userId = await getUserIdByCustomerId(customerId);

      return {
        id: data.data.id,
        customerId,
        userId: userId ?? "",
        status: this.mapLemonSqueezyStatus(attrs.status),
        priceId: String(attrs.variant_id),
        currentPeriodStart: new Date(attrs.created_at),
        currentPeriodEnd: attrs.renews_at
          ? new Date(attrs.renews_at)
          : new Date(),
        cancelAtPeriodEnd: attrs.cancelled ?? false,
        trialEnd: attrs.trial_ends_at
          ? new Date(attrs.trial_ends_at)
          : undefined,
      };
    } catch (error) {
      log.error("[LemonSqueezyProvider] getSubscription error:", error);
      captureError(error, "lemon_squeezy_get_subscription_error");
      return null;
    }
  }

  /**
   * Cancels a subscription.
   *
   * Lemon Squeezy's `cancelSubscription` cancels at period end by default.
   * For immediate cancellation, we use the same API (Lemon Squeezy handles it server-side).
   *
   * @param subscriptionId - Lemon Squeezy subscription ID
   * @param immediate - If true, attempts immediate cancellation
   */
  async cancelSubscription(
    subscriptionId: string,
    immediate = false,
  ): Promise<void> {
    try {
      initLemonSqueezy();

      // Lemon Squeezy's cancelSubscription cancels at period end by default
      // For immediate cancellation, we still use the same API
      // The webhook will handle the actual status update
      const { error } = await lsCancelSubscription(subscriptionId);

      if (error) {
        throw new Error(error.message);
      }

      // Log if immediate was requested (for debugging)
      if (immediate) {
        log.debug(
          `[LemonSqueezyProvider] Requested immediate cancellation for ${subscriptionId}. ` +
            `Note: Lemon Squeezy processes this server-side.`,
        );
      }
    } catch (error) {
      log.error("[LemonSqueezyProvider] cancelSubscription error:", error);
      captureError(error, "lemon_squeezy_cancel_subscription_error");
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // CUSTOMER MANAGEMENT
  // ---------------------------------------------------------------------------

  /**
   * Gets or creates a Lemon Squeezy customer for a user.
   * Note: Lemon Squeezy creates customers automatically during checkout,
   * so this mainly looks up existing customers.
   *
   * @param userId - Internal user ID
   * @param email - User's email address
   * @returns Lemon Squeezy customer ID
   */
  async getOrCreateCustomer(userId: string, email: string): Promise<string> {
    // Check if we already have a customer ID
    const existingCustomerId = await getCustomerIdByUserId(userId);
    if (existingCustomerId) {
      return existingCustomerId;
    }

    try {
      initLemonSqueezy();

      const storeId = process.env.LEMONSQUEEZY_STORE_ID;
      if (!storeId) {
        throw new Error("LEMONSQUEEZY_STORE_ID is not configured");
      }

      // Search for existing customer by email
      const { data, error } = await listCustomers({
        filter: {
          storeId,
          email,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      // If customer exists, save and return their ID
      if (data?.data && data.data.length > 0) {
        const customerId = data.data[0].id;
        await saveCustomerId(userId, customerId);
        return customerId;
      }

      // Lemon Squeezy doesn't have a create customer API
      // Customers are created during checkout
      // Return empty string - will be populated after first checkout
      return "";
    } catch (error) {
      log.error("[LemonSqueezyProvider] getOrCreateCustomer error:", error);
      captureError(error, "lemon_squeezy_get_or_create_customer_error");
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // PAYMENT METHOD RETRIEVAL
  // ---------------------------------------------------------------------------

  /**
   * Retrieves payment methods from active Lemon Squeezy subscriptions.
   * Lemon Squeezy exposes card_brand and card_last_four on Subscription objects.
   * Expiry data is not available from this provider.
   *
   * @param customerId - Lemon Squeezy customer ID
   * @returns Array of payment method details
   */
  async getPaymentMethods(customerId: string): Promise<PaymentMethod[]> {
    try {
      initLemonSqueezy();

      // Look up all active subscriptions for this customer from our DB
      const { db } = await import("@/lib/db");
      const { subscriptions } = await import("@/lib/db/schema");
      const { eq, and } = await import("drizzle-orm");

      const subs = await db
        .select({
          providerSubscriptionId: subscriptions.providerSubscriptionId,
        })
        .from(subscriptions)
        .where(
          and(
            eq(subscriptions.provider, "lemon-squeezy"),
            eq(subscriptions.providerCustomerId, customerId),
            eq(subscriptions.status, "active"),
          ),
        );

      if (subs.length === 0) return [];

      // Fetch all subscriptions concurrently instead of sequentially
      const subsWithIds = subs.filter((sub) => !!sub.providerSubscriptionId);
      const results = await Promise.all(
        subsWithIds.map((sub) =>
          lsGetSubscription(sub.providerSubscriptionId!),
        ),
      );

      const methods: PaymentMethod[] = [];
      const seen = new Set<string>();

      for (const { data, error } of results) {
        if (error || !data) continue;

        const attrs = data.data.attributes;
        const brand = attrs.card_brand as string | undefined;
        const last4 = attrs.card_last_four as string | undefined;

        if (!brand || !last4) continue;

        // Deduplicate by brand+last4
        const key = `${brand}-${last4}`;
        if (seen.has(key)) continue;
        seen.add(key);

        methods.push({
          brand,
          last4,
          expMonth: 0,
          expYear: 0,
        });
      }

      return methods;
    } catch (error) {
      log.error("[LemonSqueezyProvider] getPaymentMethods error:", error);
      captureError(error, "lemon_squeezy_get_payment_methods_error");
      return [];
    }
  }

  // ---------------------------------------------------------------------------
  // HELPER METHODS
  // ---------------------------------------------------------------------------

  /**
   * Maps Lemon Squeezy subscription status to our status enum.
   */
  private mapLemonSqueezyStatus(status: string): SubscriptionStatus {
    const statusMap: Record<string, SubscriptionStatus> = {
      active: "active",
      cancelled: "canceled",
      expired: "canceled",
      on_trial: "trialing",
      past_due: "past_due",
      unpaid: "unpaid",
      paused: "paused",
    };
    return statusMap[status.toLowerCase()] ?? "incomplete";
  }

  /**
   * Maps Lemon Squeezy event types to our webhook event types.
   */
  private mapLemonSqueezyEventType(type: string): WebhookEventType | undefined {
    const eventMap: Record<string, WebhookEventType> = {
      subscription_created: "subscription.created",
      subscription_updated: "subscription.updated",
      subscription_cancelled: "subscription.deleted",
      subscription_resumed: "subscription.updated",
      subscription_expired: "subscription.deleted",
      subscription_payment_success: "invoice.paid",
      subscription_payment_failed: "invoice.failed",
      order_created: "purchase.completed",
    };
    return eventMap[type];
  }

  // ---------------------------------------------------------------------------
  // SEAT-BASED BILLING
  // ---------------------------------------------------------------------------

  /**
   * Updates seat count for an organization's subscription.
   *
   * NOTE: Lemon Squeezy does not natively support per-seat billing.
   * This is a stub that logs a warning. For seat-based billing with
   * Lemon Squeezy, implement custom logic (e.g., separate variants per seat tier).
   */
  async updateSeatCount(update: SeatUpdate): Promise<void> {
    void update;
    log.warn(
      "[LemonSqueezyProvider] updateSeatCount is not natively supported by Lemon Squeezy. " +
        "Implement custom seat management logic if needed.",
    );
  }
}
