/**
 * =============================================================================
 * POLAR PAYMENT PROVIDER
 * =============================================================================
 *
 * Complete implementation of the PaymentProvider interface for Polar.
 * Polar is a modern payment platform for open-source and SaaS creators.
 * This provider is fully self-contained - deleting this file will not affect
 * other payment providers.
 *
 * REQUIRED ENVIRONMENT VARIABLES:
 * - POLAR_API_KEY: Your Polar API access token
 * - POLAR_WEBHOOK_SECRET: Webhook signing secret
 * - POLAR_ORGANIZATION_ID: Your Polar organization ID (optional)
 *
 * SETUP:
 * 1. Create a Polar account at https://polar.sh
 * 2. Create an organization and get your organization ID
 * 3. Generate an API access token from settings
 * 4. Create products with pricing
 * 5. Set up a webhook endpoint pointing to /api/webhooks/polar
 *
 * @see https://docs.polar.sh
 * @see https://github.com/polarsource/polar-js
 * =============================================================================
 */

import { Polar } from "@polar-sh/sdk";
import {
  validateEvent,
  WebhookVerificationError,
} from "@polar-sh/sdk/webhooks";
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
// POLAR CLIENT
// =============================================================================

/**
 * Lazily initialized Polar client.
 */
let polarClient: Polar | null = null;

function getPolarClient(): Polar {
  if (!polarClient) {
    const accessToken = process.env.POLAR_API_KEY;
    if (!accessToken) {
      throw new Error(
        "[PolarProvider] POLAR_API_KEY environment variable is not set",
      );
    }
    const isSandbox = process.env.POLAR_ENVIRONMENT !== "production";
    polarClient = new Polar({
      accessToken,
      server: isSandbox ? "sandbox" : "production",
      timeoutMs: 45_000, // 45s timeout — prevents indefinite hangs
    });
  }
  return polarClient;
}

// =============================================================================
// POLAR PROVIDER CLASS
// =============================================================================

/**
 * Polar implementation of the PaymentProvider interface.
 *
 * Features:
 * - Checkout for subscription signups
 * - Customer Portal for self-service management
 * - Webhook handling with signature verification
 * - Subscription lifecycle management
 *
 * @example
 * ```ts
 * const provider = new PolarProvider();
 * const result = await provider.createCheckoutSession({
 *   priceId: 'product_price_xxx',
 *   userId: 'user_123',
 *   email: 'user@example.com',
 *   successUrl: '/dashboard?checkout=success',
 *   cancelUrl: '/pricing'
 * });
 * ```
 */
export class PolarProvider implements PaymentProvider {
  readonly name = "Polar";

  // ---------------------------------------------------------------------------
  // CHECKOUT
  // ---------------------------------------------------------------------------

  /**
   * Creates a Polar Checkout session.
   *
   * @param params - Checkout configuration
   * @returns Checkout result with redirect URL
   */
  async createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult> {
    try {
      const polar = getPolarClient();

      // Build metadata with userId and optional referralId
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

      // Build checkout request - priceId in Polar is the product ID
      // Polar doesn't distinguish mode at API level — products are inherently
      // one-time or recurring based on configuration in the dashboard.
      const checkout = await polar.checkouts.create({
        products: [params.priceId],
        successUrl: params.successUrl,
        customerEmail: params.email,
        metadata,
        allowDiscountCodes: !!params.couponCode,
      });

      return {
        success: true,
        checkoutUrl: checkout.url,
        sessionId: checkout.id,
      };
    } catch (error) {
      log.error("[PolarProvider] createCheckoutSession error:", error);
      captureError(error, "polar_checkout_error");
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
   * Creates a Polar Customer Portal session.
   *
   * @param customerId - Polar customer ID
   * @param returnUrl - URL to return to after portal session
   * @returns Portal result with redirect URL
   */
  async createBillingPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<PortalResult> {
    try {
      const polar = getPolarClient();

      // Create customer portal session
      const session = await polar.customerSessions.create({
        customerId,
      });

      // Polar returns a customer portal URL
      // Append return URL as query param if needed
      const portalUrl = new URL(session.customerPortalUrl);
      portalUrl.searchParams.set("return_url", returnUrl);

      return {
        success: true,
        portalUrl: portalUrl.toString(),
      };
    } catch (error) {
      log.error("[PolarProvider] createBillingPortalSession error:", error);
      captureError(error, "polar_portal_error");
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to create portal",
      };
    }
  }

  // ---------------------------------------------------------------------------
  // WEBHOOK HANDLING
  // ---------------------------------------------------------------------------

  /**
   * Handles incoming Polar webhooks.
   * Verifies signature and processes subscription lifecycle events.
   *
   * @param payload - Raw request body
   * @param headers - Request headers object or signature string
   * @returns Webhook processing result
   */
  async handleWebhook(
    payload: string | Buffer,
    headers: string | Record<string, string>,
  ): Promise<WebhookResult> {
    const startTime = Date.now();
    let logId: string | null = null;

    try {
      const webhookSecret = process.env.POLAR_WEBHOOK_SECRET;

      if (!webhookSecret) {
        throw new Error("POLAR_WEBHOOK_SECRET is not configured");
      }

      // Convert Buffer to string if needed
      const payloadString =
        typeof payload === "string" ? payload : payload.toString("utf-8");

      // Build headers object for validation
      const headersObj =
        typeof headers === "string"
          ? { "webhook-signature": headers }
          : headers;

      // Verify webhook signature using Polar SDK
      let event;
      try {
        event = validateEvent(payloadString, headersObj, webhookSecret);
      } catch (verifyError) {
        if (verifyError instanceof WebhookVerificationError) {
          return {
            success: false,
            error: "Invalid webhook signature",
          };
        }
        throw verifyError;
      }

      // Process event based on type
      const eventType = event.type;
      const eventData = event.data as Record<string, unknown>;

      const entityId = (eventData.id as string) || "";
      const deliveryId = headersObj["webhook-id"];
      const eventId =
        deliveryId ||
        (entityId ? `${eventType}:${entityId}` : `${eventType}_${Date.now()}`);

      // IDEMPOTENCY CHECK: Prevent duplicate processing
      const alreadyProcessed = await isWebhookEventProcessed("polar", eventId);
      if (alreadyProcessed) {
        log.debug(`[PolarProvider] Skipping duplicate event: ${eventId}`);
        return {
          success: true,
          eventType: this.mapPolarEventType(eventType),
        };
      }

      // Log event start for tracking
      logId = await logWebhookEventStart({
        provider: "polar",
        eventId,
        eventType,
        payload: payloadString,
      });
      if (!logId) {
        log.debug(
          `[PolarProvider] Skipping claimed duplicate event: ${eventId}`,
        );
        return {
          success: true,
          eventType: this.mapPolarEventType(eventType),
        };
      }

      let result: WebhookResult;

      switch (eventType) {
        case "checkout.created":
        // NOTE: checkout.updated and order.created also route here.
        // checkout.updated covers cart modifications; the handler checks
        // for status === "open" before granting access, so premature
        // grants are prevented.
        case "checkout.updated":
          result = await this.handleCheckoutCreated(eventData);
          break;

        case "order.created":
          result = await this.handleCheckoutCreated(eventData);
          break;

        case "subscription.created":
          result = await this.handleSubscriptionCreated(eventData);
          break;

        case "subscription.updated":
          result = await this.handleSubscriptionUpdated(eventData);
          break;

        case "subscription.canceled":
          result = await this.handleSubscriptionCanceled(eventData);
          break;

        case "subscription.active":
          result = await this.handleSubscriptionUpdated(eventData);
          break;

        default:
          result = {
            success: true,
            eventType: this.mapPolarEventType(eventType),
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
      log.error("[PolarProvider] handleWebhook error:", error);
      captureError(error, "polar_webhook_unexpected");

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
   * Handles checkout/order events for one-time purchases.
   * Supports checkout.created/updated and order.created/paid event shapes.
   */
  private async handleCheckoutCreated(
    data: Record<string, unknown>,
  ): Promise<WebhookResult> {
    // Skip checkout events that are still "open" (pre-payment)
    const status = data.status as string | undefined;
    if (status === "open" || status === "confirmed") {
      log.debug(
        `[PolarProvider] Skipping pre-payment event (status: ${status})`,
      );
      return { success: true, eventType: "checkout.completed" };
    }

    const customerId = data.customerId as string | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;
    const referralId = metadata?.referralId;

    // Amount may be at top-level (checkout) or absent (order).
    // Orders may use taxAmount/subtotalAmount/netAmount instead.
    const amount =
      (data.amount as number | undefined) ??
      (data.netAmount as number | undefined) ??
      (data.subtotalAmount as number | undefined) ??
      0;
    const currency = (data.currency as string | undefined) || "usd";

    // productName may be at top-level (checkout) or inside product object (order)
    const productObj = data.product as Record<string, unknown> | undefined;
    const productName =
      (data.productName as string | undefined) ??
      (productObj?.name as string | undefined) ??
      metadata?.productId ??
      "One-time purchase";
    const productId = data.productId as string | undefined;

    // Determine if this is a one-time (non-subscription) purchase
    const isOneTime = metadata?.mode === "payment" || !data.subscriptionId;
    const userId = await resolveCheckoutUserId({
      userId: metadata?.userId,
      customerId,
      metadata,
      email:
        (data.customerEmail as string | undefined) ??
        metadata?.guestEmail ??
        metadata?.email,
      fullName: metadata?.guestName,
      allowGuestProvisioning: !isOneTime,
    });

    if ((userId || (isOneTime && metadata?.productId)) && customerId) {
      try {
        if (userId) {
          await saveCustomerId(userId, customerId);
        }

        // Determine tier using a reliability cascade:
        // 1. Checkout metadata tierId (set by createCheckout action — most reliable)
        // 2. Product ID → tier map (if provider uses product IDs as price IDs)
        // 3. Product name matching (last resort fallback)
        const metadataTierId = metadata?.tierId;

        let tierToGrant: string;
        if (metadataTierId && isValidTierId(metadataTierId)) {
          tierToGrant = metadataTierId;
        } else if (productId) {
          tierToGrant = mapPriceIdToTier(productId);
        } else {
          tierToGrant = mapProductNameToTier(productName);
        }

        // Save purchase record FIRST so resolveEffectiveTier() can see it
        if (isOneTime) {
          await savePurchase({
            userId,
            provider: "polar",
            providerPaymentId: (data.id as string) || "",
            providerCustomerId: customerId,
            // Digital products do NOT grant a tier — only lifetime plan purchases do
            tierGranted: metadata?.productId ? null : tierToGrant,
            amount,
            currency,
            productName,
            referralId,
            productId: metadata?.productId,
            email:
              (data.customerEmail as string) || metadata?.email || undefined,
          });
        }

        // Only update profile tier for TIER-GRANTING purchases (lifetime plans).
        // Digital product purchases (with metadata.productId) are NOT tier-granting
        // — they only create purchase records with download tokens.
        if (userId && !metadata?.productId) {
          await updateProfileSubscription({
            userId,
            subscriptionTier: tierToGrant,
            subscriptionId: (data.id as string) || "",
            customerId,
            subscriptionStatus: "active",
          });
        }

        log.debug(
          `[PolarProvider] Granted "${tierToGrant}" tier to ${userId ?? "guest"} ` +
            `for checkout (product: ${productId}, source: ${metadataTierId ? "metadata" : productId ? "productId" : "productName"})`,
        );

        // Convert affiliate referral if present
        if (referralId && amount && amount > 0) {
          await convertAffiliateReferral(referralId, amount, userId);
        }
      } catch (error) {
        log.error("[PolarProvider] Failed to grant tier access:", error);
        captureError(error, "polar_tier_grant_error");
        // Non-critical - continue to invoice creation
      }
    }

    // Create invoice record if we have user and amount
    if (userId && amount > 0) {
      try {
        const { createInvoice } = await import("@/lib/invoices");

        await createInvoice({
          userId,
          amount,
          currency,
          description: productName,
          providerCustomerId: customerId,
          providerInvoiceId: (data.id as string) || undefined,
        });

        log.debug(
          `[PolarProvider] Created invoice for user ${userId} (amount: ${amount})`,
        );
      } catch (error) {
        log.error("[PolarProvider] Failed to create invoice:", error);
        captureError(error, "polar_invoice_creation_error");
      }

      // Replenish credits on successful renewal payment
      try {
        const { resetUsage } = await import("@/lib/billing/usage");
        await resetUsage(userId);
        log.debug(`[PolarProvider] Replenished credits for user ${userId}`);
      } catch (creditError) {
        log.error("[PolarProvider] Failed to replenish credits:", creditError);
        captureError(creditError, "polar_credit_replenish_error");
      }
    }

    return {
      success: true,
      eventType: isOneTime ? "purchase.completed" : "checkout.completed",
      customerId,
      userId,
      referralId,
      paymentAmount: amount,
    };
  }

  /**
   * Handles subscription.created event.
   */
  private async handleSubscriptionCreated(
    data: Record<string, unknown>,
  ): Promise<WebhookResult> {
    const subscriptionId = data.id as string;
    const customerId = data.customerId as string;
    const status = data.status as string;
    const productId = data.productId as string;
    const priceId = (data.priceId as string) || productId;
    const currentPeriodStart = data.currentPeriodStart as string | undefined;
    const currentPeriodEnd = data.currentPeriodEnd as string | undefined;
    const cancelAtPeriodEnd = data.cancelAtPeriodEnd as boolean | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;

    const userId = await resolveCheckoutUserId({
      userId: metadata?.userId,
      customerId,
      metadata,
      email:
        (data.customerEmail as string | undefined) ??
        metadata?.guestEmail ??
        metadata?.email,
      fullName: metadata?.guestName,
    });

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "polar",
        subscriptionId,
        customerId,
        status: this.mapPolarStatus(status),
        priceId,
        currentPeriodStart: currentPeriodStart
          ? new Date(currentPeriodStart)
          : undefined,
        currentPeriodEnd: currentPeriodEnd
          ? new Date(currentPeriodEnd)
          : undefined,
        cancelAtPeriodEnd: cancelAtPeriodEnd ?? false,
        quantity: typeof data.quantity === "number" ? data.quantity : undefined,
      });
    }

    return {
      success: true,
      eventType: "subscription.created",
      customerId,
      userId: userId ?? undefined,
    };
  }

  /**
   * Handles subscription.updated event.
   */
  private async handleSubscriptionUpdated(
    data: Record<string, unknown>,
  ): Promise<WebhookResult> {
    const subscriptionId = data.id as string;
    const customerId = data.customerId as string;
    const status = data.status as string;
    const productId = data.productId as string;
    const priceId = (data.priceId as string) || productId;
    const currentPeriodStart = data.currentPeriodStart as string | undefined;
    const currentPeriodEnd = data.currentPeriodEnd as string | undefined;
    const cancelAtPeriodEnd = data.cancelAtPeriodEnd as boolean | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;

    const userId = await resolveCheckoutUserId({
      userId: metadata?.userId,
      customerId,
      metadata,
      email:
        (data.customerEmail as string | undefined) ??
        metadata?.guestEmail ??
        metadata?.email,
      fullName: metadata?.guestName,
    });

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "polar",
        subscriptionId,
        customerId,
        status: this.mapPolarStatus(status),
        priceId,
        currentPeriodStart: currentPeriodStart
          ? new Date(currentPeriodStart)
          : undefined,
        currentPeriodEnd: currentPeriodEnd
          ? new Date(currentPeriodEnd)
          : undefined,
        cancelAtPeriodEnd: cancelAtPeriodEnd ?? false,
        quantity: typeof data.quantity === "number" ? data.quantity : undefined,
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
   * Handles subscription.canceled event.
   */
  private async handleSubscriptionCanceled(
    data: Record<string, unknown>,
  ): Promise<WebhookResult> {
    const subscriptionId = data.id as string;
    const customerId = data.customerId as string;
    const priceId = (data.priceId as string) || (data.productId as string);
    const currentPeriodEnd = data.currentPeriodEnd as string | undefined;
    const metadata = data.metadata as Record<string, string> | undefined;

    const userId = await resolveCheckoutUserId({
      userId: metadata?.userId,
      customerId,
      metadata,
      allowGuestProvisioning: false,
    });

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "polar",
        subscriptionId,
        customerId,
        status: "canceled",
        priceId,
        currentPeriodEnd: currentPeriodEnd
          ? new Date(currentPeriodEnd)
          : undefined,
        quantity: typeof data.quantity === "number" ? data.quantity : undefined,
      });
    }

    return {
      success: true,
      eventType: "subscription.deleted",
      customerId,
      userId: userId ?? undefined,
    };
  }

  // ---------------------------------------------------------------------------
  // SUBSCRIPTION MANAGEMENT
  // ---------------------------------------------------------------------------

  /**
   * Retrieves a subscription by ID.
   *
   * @param subscriptionId - Polar subscription ID
   * @returns Subscription data or null
   */
  async getSubscription(subscriptionId: string): Promise<Subscription | null> {
    try {
      const polar = getPolarClient();
      const subscription = await polar.subscriptions.get({
        id: subscriptionId,
      });

      const userId = await getUserIdByCustomerId(subscription.customerId);

      // Get price ID from prices array or fall back to product ID
      const priceId = subscription.prices[0]?.id ?? subscription.productId;

      return {
        id: subscription.id,
        customerId: subscription.customerId,
        userId: userId ?? "",
        status: this.mapPolarStatus(subscription.status),
        priceId,
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd ?? new Date(),
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      };
    } catch (error) {
      log.error("[PolarProvider] getSubscription error:", error);
      return null;
    }
  }

  /**
   * Cancels a subscription.
   *
   * - `immediate=true` → Revokes the subscription immediately.
   * - `immediate=false` → Sets cancelAtPeriodEnd so the subscription stays
   *   active until the current billing period ends (graceful cancellation).
   *
   * @param subscriptionId - Polar subscription ID
   * @param immediate - If true, revokes immediately. If false, cancels at period end.
   */
  async cancelSubscription(
    subscriptionId: string,
    immediate = false,
  ): Promise<void> {
    try {
      const polar = getPolarClient();

      if (immediate) {
        // Immediate revocation — subscription terminates now
        await polar.subscriptions.revoke({ id: subscriptionId });
      } else {
        // Graceful cancellation — subscription remains active until period end
        await polar.subscriptions.update({
          id: subscriptionId,
          subscriptionUpdate: {
            cancelAtPeriodEnd: true,
          },
        });
      }
    } catch (error) {
      log.error("[PolarProvider] cancelSubscription error:", error);
      captureError(error, "polar_cancel_subscription_error");
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // CUSTOMER MANAGEMENT
  // ---------------------------------------------------------------------------

  /**
   * Gets or creates a Polar customer for a user.
   *
   * @param userId - Internal user ID
   * @param email - User's email address
   * @returns Polar customer ID
   */
  async getOrCreateCustomer(userId: string, email: string): Promise<string> {
    // Check if we already have a customer ID
    const existingCustomerId = await getCustomerIdByUserId(userId);
    if (existingCustomerId) {
      return existingCustomerId;
    }

    try {
      const polar = getPolarClient();

      // Check if customer exists by email (server-side filtered, limit 1)
      // customers.list() returns Promise<PageIterator> — await first, then iterate
      const customerPages = await polar.customers.list({ email, limit: 1 });
      const firstPage = await customerPages[Symbol.asyncIterator]().next();
      if (!firstPage.done) {
        const items = firstPage.value.result?.items;
        if (items && items.length > 0) {
          const customer = items[0];
          await saveCustomerId(userId, customer.id);
          return customer.id;
        }
      }

      // Create new customer if not found
      const newCustomer = await polar.customers.create({
        email,
        externalId: userId,
        metadata: {
          userId,
        },
      });

      await saveCustomerId(userId, newCustomer.id);
      return newCustomer.id;
    } catch (error) {
      log.error("[PolarProvider] getOrCreateCustomer error:", error);
      captureError(error, "polar_get_or_create_customer_error");
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // PAYMENT METHOD RETRIEVAL
  // ---------------------------------------------------------------------------

  /**
   * Attempts to retrieve payment methods for a Polar customer.
   * Polar (as MoR) does not expose card-level details via API,
   * so this returns an empty array after verifying the customer exists.
   *
   * @param customerId - Polar customer ID
   * @returns Empty array (Polar does not expose card details)
   */
  async getPaymentMethods(customerId: string): Promise<PaymentMethod[]> {
    try {
      const polar = getPolarClient();

      // Verify the customer exists — Polar does not return card data
      await polar.customers.get({ id: customerId });

      // Polar handles payments as MoR and does not expose card details
      return [];
    } catch (error) {
      log.error("[PolarProvider] getPaymentMethods error:", error);
      return [];
    }
  }

  // ---------------------------------------------------------------------------
  // HELPER METHODS
  // ---------------------------------------------------------------------------

  /**
   * Maps Polar subscription status to our status enum.
   */
  private mapPolarStatus(status: string): SubscriptionStatus {
    const statusMap: Record<string, SubscriptionStatus> = {
      active: "active",
      canceled: "canceled",
      incomplete: "incomplete",
      incomplete_expired: "incomplete",
      past_due: "past_due",
      trialing: "trialing",
      unpaid: "unpaid",
      paused: "paused",
    };
    return statusMap[status.toLowerCase()] ?? "incomplete";
  }

  /**
   * Maps Polar event types to our webhook event types.
   */
  private mapPolarEventType(type: string): WebhookEventType | undefined {
    const eventMap: Record<string, WebhookEventType> = {
      "checkout.created": "checkout.completed",
      "checkout.updated": "checkout.completed",
      "order.created": "purchase.completed",
      "order.paid": "invoice.paid",
      "subscription.created": "subscription.created",
      "subscription.updated": "subscription.updated",
      "subscription.canceled": "subscription.deleted",
      "subscription.active": "subscription.updated",
    };
    return eventMap[type];
  }

  // ---------------------------------------------------------------------------
  // SEAT-BASED BILLING
  // ---------------------------------------------------------------------------

  /**
   * Updates seat count for an organization's subscription.
   *
   * NOTE: Polar does not natively support per-seat billing.
   * This is a stub that logs a warning. For seat-based billing with Polar,
   * implement custom logic (e.g., separate products per seat tier).
   */
  async updateSeatCount(update: SeatUpdate): Promise<void> {
    void update;
    log.warn(
      "[PolarProvider] updateSeatCount is not natively supported by Polar. " +
        "Implement custom seat management logic if needed.",
    );
  }
}
