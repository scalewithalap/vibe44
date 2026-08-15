/**
 * Dodo Payments Provider Implementation
 *
 * Implements the PaymentProvider interface using the Dodo Payments SDK.
 * Dodo uses Product IDs (pdt_xxx) instead of Price IDs.
 *
 * @see https://docs.dodopayments.com
 * @module lib/payments/providers/dodo
 */

import DodoPayments from "dodopayments";
import type {
  PaymentProvider,
  CheckoutParams,
  CheckoutResult,
  PortalResult,
  Subscription,
  WebhookResult,
  WebhookEventType,
  SubscriptionStatus,
  SeatUpdate,
  PaymentMethod,
} from "../types";
import {
  syncSubscriptionToDb,
  updateProfileSubscription,
  isWebhookEventProcessed,
  logWebhookEventStart,
  logWebhookEventComplete,
  getCustomerIdByUserId,
  savePurchase,
  convertAffiliateReferral,
  saveCustomerId,
  resolveCheckoutUserId,
} from "../db-sync";
import { PRICING_TIERS } from "@/lib/config";
import { isValidTierId, getDefaultTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { secureRandomHex } from "@/lib/security/crypto";

// =============================================================================
// DODO CLIENT SINGLETON
// =============================================================================

let dodoClient: DodoPayments | null = null;

function getDodoClient(): DodoPayments {
  if (!dodoClient) {
    const apiKey = process.env.DODO_API_KEY;
    if (!apiKey) {
      throw new Error(
        "DODO_API_KEY is not configured. " +
          "Get your API key from the Dodo Payments Dashboard.",
      );
    }

    const isLiveMode = process.env.DODO_ENVIRONMENT === "live_mode";

    dodoClient = new DodoPayments({
      bearerToken: apiKey,
      webhookKey: process.env.DODO_WEBHOOK_SECRET,
      environment: isLiveMode ? "live_mode" : "test_mode",
      timeout: 45_000, // 45s timeout — prevents indefinite hangs
    });
  }
  return dodoClient;
}

// =============================================================================
// WEBHOOK EVENT MAPPING
// =============================================================================

/**
 * Maps Dodo webhook event types to internal WebhookEventType.
 *
 * Internal types available:
 *   checkout.completed | subscription.created | subscription.updated |
 *   subscription.deleted | invoice.paid | invoice.failed | customer.updated
 *
 * Dodo events mapped:
 * - subscription.active       → subscription.created
 * - subscription.renewed      → subscription.updated
 * - subscription.plan_changed → subscription.updated
 * - subscription.updated      → subscription.updated
 * - subscription.on_hold      → subscription.updated  (no "paused" event type)
 * - subscription.cancelled    → subscription.deleted
 * - subscription.failed       → subscription.deleted
 * - subscription.expired      → subscription.deleted
 * - payment.succeeded         → invoice.paid
 * - payment.failed            → invoice.failed
 */
function mapDodoEventType(dodoEventType: string): WebhookEventType | "unknown" {
  const eventMap: Record<string, WebhookEventType> = {
    "subscription.active": "subscription.created",
    "subscription.renewed": "subscription.updated",
    "subscription.plan_changed": "subscription.updated",
    "subscription.updated": "subscription.updated",
    "subscription.on_hold": "subscription.updated",
    "subscription.cancelled": "subscription.deleted",
    "subscription.failed": "subscription.deleted",
    "subscription.expired": "subscription.deleted",
    "payment.succeeded": "invoice.paid",
    "payment.failed": "invoice.failed",
  };
  return eventMap[dodoEventType] || "unknown";
}

// =============================================================================
// HELPER: RESOLVE PRODUCT ID → TIER
// =============================================================================

function resolveProductIdToTier(productId: string): string {
  for (const [tierId, tierConfig] of Object.entries(PRICING_TIERS)) {
    if (
      tierConfig.dodo?.monthlyProductId === productId ||
      tierConfig.dodo?.yearlyProductId === productId ||
      tierConfig.dodo?.lifetimeProductId === productId
    ) {
      return tierId;
    }
  }
  return getDefaultTierId();
}

// =============================================================================
// HELPER: MAP DODO STATUS → INTERNAL STATUS
// =============================================================================

/**
 * Maps Dodo's SubscriptionStatus to our internal SubscriptionStatus.
 *
 * Dodo statuses:  pending | active | on_hold | cancelled | failed | expired
 * Internal:       active | past_due | unpaid | canceled | incomplete | trialing | paused
 */
function mapDodoStatus(status: string): SubscriptionStatus {
  const statusMap: Record<string, SubscriptionStatus> = {
    active: "active",
    on_hold: "paused",
    cancelled: "canceled",
    expired: "canceled",
    failed: "canceled",
    pending: "trialing",
  };
  return statusMap[status] || "active";
}

// =============================================================================
// HELPER: EXTRACT CUSTOMER ID FROM WEBHOOK PAYLOAD
// =============================================================================

/**
 * Extracts customer_id from webhook data.
 * Dodo payloads may use flat `customer_id` or nested `customer.customer_id`.
 */
function extractCustomerId(data: Record<string, unknown>): string {
  if (typeof data.customer_id === "string") return data.customer_id;
  if (
    data.customer &&
    typeof data.customer === "object" &&
    "customer_id" in (data.customer as Record<string, unknown>)
  ) {
    return (data.customer as Record<string, string>).customer_id;
  }
  return "";
}

// =============================================================================
// DODO PROVIDER
// =============================================================================

/**
 * DodoProvider class.
 */
export class DodoProvider implements PaymentProvider {
  readonly name = "Dodo" as const;

  // ---------------------------------------------------------------------------
  // CHECKOUT
  // ---------------------------------------------------------------------------

  async createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult> {
    try {
      const client = getDodoClient();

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

      const checkoutResponse = await client.checkoutSessions.create({
        product_cart: [
          {
            product_id: params.priceId,
            quantity: params.quantity ?? 1,
          },
        ],
        customer: params.email ? { email: params.email } : undefined,
        return_url: params.successUrl,
        metadata,
      });

      return {
        success: true,
        checkoutUrl: checkoutResponse.checkout_url ?? undefined,
        sessionId: checkoutResponse.session_id,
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
      const client = getDodoClient();

      // Dodo's customer portal accepts send_email param only.
      const portalSession =
        await client.customers.customerPortal.create(customerId);

      return {
        success: true,
        portalUrl: portalSession.link,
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
      const webhookKey = process.env.DODO_WEBHOOK_SECRET;

      if (!webhookKey) {
        throw new Error("DODO_WEBHOOK_SECRET is not configured");
      }

      // Extract signature from headers object or use directly
      const signature =
        typeof headers === "string"
          ? headers
          : headers["webhook-signature"] || "";

      const rawBody =
        typeof payload === "string" ? payload : payload.toString();

      // Parse the raw body to extract the webhook-id for idempotency
      const parsedPayload = JSON.parse(rawBody);

      // Dodo uses standardwebhooks verification via the SDK.
      // Reconstruct the headers object for unwrap verification.
      const webhookHeaders = {
        "webhook-id": parsedPayload.webhook_id || "",
        "webhook-signature": signature,
        "webhook-timestamp": parsedPayload.webhook_timestamp || "",
      };

      // Verify signature using the singleton client (configured with webhookKey)
      const client = getDodoClient();

      client.webhooks.unwrap(rawBody, { headers: webhookHeaders });

      const eventType: string = parsedPayload.type || parsedPayload.event_type;
      const eventData = parsedPayload.data;
      const eventId: string =
        parsedPayload.webhook_id ||
        parsedPayload.id ||
        `dodo_${Date.now()}_${secureRandomHex(4)}`;

      // Idempotency check
      const alreadyProcessed = await isWebhookEventProcessed("dodo", eventId);
      if (alreadyProcessed) {
        const mappedType = mapDodoEventType(eventType);
        return {
          success: true,
          eventType: mappedType === "unknown" ? undefined : mappedType,
        };
      }

      logId = await logWebhookEventStart({
        provider: "dodo",
        eventId,
        eventType,
        payload: rawBody,
      });
      if (!logId) {
        const mappedType = mapDodoEventType(eventType);
        log.debug(
          `[DodoProvider] Skipping claimed duplicate event: ${eventId}`,
        );
        return {
          success: true,
          eventType: mappedType === "unknown" ? undefined : mappedType,
        };
      }

      let result: WebhookResult;

      switch (eventType) {
        case "subscription.active":
          result = await this.handleSubscriptionActive(eventData);
          break;
        case "subscription.renewed":
        case "subscription.plan_changed":
        case "subscription.updated":
          result = await this.handleSubscriptionUpdated(eventData, eventType);
          break;
        case "subscription.cancelled":
        case "subscription.failed":
        case "subscription.expired":
          result = await this.handleSubscriptionCancelled(eventData, eventType);
          break;
        case "subscription.on_hold":
          result = await this.handleSubscriptionOnHold(eventData);
          break;
        case "payment.succeeded":
          result = await this.handlePaymentSucceeded(eventData);
          break;
        case "payment.failed":
          result = await this.handlePaymentFailed(eventData);
          break;
        default: {
          const mappedDefault = mapDodoEventType(eventType);
          result = {
            success: true,
            eventType: mappedDefault === "unknown" ? undefined : mappedDefault,
          };
        }
      }

      await logWebhookEventComplete(
        logId,
        true,
        undefined,
        Date.now() - startTime,
      );

      return result;
    } catch (error) {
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

  // ---------------------------------------------------------------------------
  // WEBHOOK EVENT HANDLERS
  // ---------------------------------------------------------------------------

  private async handleSubscriptionActive(
    data: Record<string, unknown>,
  ): Promise<WebhookResult> {
    const subscriptionId = data.subscription_id as string;
    const customerId = extractCustomerId(data);
    const productId = data.product_id as string;
    const metadata = data.metadata as Record<string, string> | undefined;
    const userId =
      (await resolveCheckoutUserId({
        userId: metadata?.userId,
        customerId,
        metadata,
        email:
          (data.customer_email as string | undefined) ??
          (data.email as string | undefined) ??
          metadata?.guestEmail,
        fullName: metadata?.guestName,
      })) ?? "";

    const tier = resolveProductIdToTier(productId || "");

    if (userId) {
      await syncSubscriptionToDb({
        provider: "dodo",
        subscriptionId,
        customerId,
        userId,
        status: "active",
        priceId: productId || "",
        currentPeriodStart: data.current_period_start
          ? new Date(data.current_period_start as string)
          : new Date(),
        currentPeriodEnd: data.current_period_end
          ? new Date(data.current_period_end as string)
          : undefined,
        quantity: typeof data.quantity === "number" ? data.quantity : undefined,
      });

      await updateProfileSubscription({
        userId,
        subscriptionTier: tier,
        subscriptionId,
        customerId,
        subscriptionStatus: "active",
      });
    } else {
      log.warn(
        `[DodoProvider] No userId found for subscription.active. ` +
          `Customer ID: ${customerId}. Subscription will not be synced.`,
      );
    }

    return {
      success: true,
      eventType: "subscription.created",
    };
  }

  private async handleSubscriptionUpdated(
    data: Record<string, unknown>,
    eventType: string,
  ): Promise<WebhookResult> {
    const subscriptionId = data.subscription_id as string;
    const customerId = extractCustomerId(data);
    const productId = data.product_id as string;
    const metadata = data.metadata as Record<string, string> | undefined;
    const userId =
      (await resolveCheckoutUserId({
        userId: metadata?.userId,
        customerId,
        metadata,
        email:
          (data.customer_email as string | undefined) ??
          (data.email as string | undefined) ??
          metadata?.guestEmail,
        fullName: metadata?.guestName,
      })) ?? "";

    const tier = resolveProductIdToTier(productId || "");

    if (userId) {
      await syncSubscriptionToDb({
        provider: "dodo",
        subscriptionId,
        customerId,
        userId,
        status: "active",
        priceId: productId || "",
        currentPeriodStart: data.current_period_start
          ? new Date(data.current_period_start as string)
          : new Date(),
        currentPeriodEnd: data.current_period_end
          ? new Date(data.current_period_end as string)
          : undefined,
        quantity: typeof data.quantity === "number" ? data.quantity : undefined,
      });

      await updateProfileSubscription({
        userId,
        subscriptionTier: tier,
        subscriptionId,
        customerId,
        subscriptionStatus: "active",
      });
    } else {
      log.warn(
        `[DodoProvider] No userId found for subscription.updated. ` +
          `Customer ID: ${customerId}. Subscription will not be synced.`,
      );
    }

    return {
      success: true,
      eventType: mapDodoEventType(eventType) as WebhookEventType,
    };
  }

  private async handleSubscriptionCancelled(
    data: Record<string, unknown>,
    eventType: string,
  ): Promise<WebhookResult> {
    const subscriptionId = data.subscription_id as string;
    const customerId = extractCustomerId(data);
    const productId = data.product_id as string;
    const metadata = data.metadata as Record<string, string> | undefined;
    const userId =
      (await resolveCheckoutUserId({
        userId: metadata?.userId,
        customerId,
        metadata,
        allowGuestProvisioning: false,
      })) ?? "";

    if (userId) {
      await syncSubscriptionToDb({
        provider: "dodo",
        subscriptionId,
        customerId,
        userId,
        status: "canceled",
        priceId: productId || "",
        currentPeriodStart: data.current_period_start
          ? new Date(data.current_period_start as string)
          : new Date(),
        currentPeriodEnd: data.current_period_end
          ? new Date(data.current_period_end as string)
          : undefined,
        quantity: typeof data.quantity === "number" ? data.quantity : undefined,
      });

      await updateProfileSubscription({
        userId,
        subscriptionTier: getDefaultTierId(),
        subscriptionId,
        customerId,
        subscriptionStatus: "canceled",
      });
    } else {
      log.warn(
        `[DodoProvider] No userId found for subscription.cancelled. ` +
          `Customer ID: ${customerId}. Subscription will not be synced.`,
      );
    }

    return {
      success: true,
      eventType: mapDodoEventType(eventType) as WebhookEventType,
    };
  }

  private async handleSubscriptionOnHold(
    data: Record<string, unknown>,
  ): Promise<WebhookResult> {
    const subscriptionId = data.subscription_id as string;
    const customerId = extractCustomerId(data);
    const productId = data.product_id as string;
    const metadata = data.metadata as Record<string, string> | undefined;
    const userId =
      (await resolveCheckoutUserId({
        userId: metadata?.userId,
        customerId,
        metadata,
        allowGuestProvisioning: false,
      })) ?? "";

    if (userId) {
      await syncSubscriptionToDb({
        provider: "dodo",
        subscriptionId,
        customerId,
        userId,
        status: "paused",
        priceId: productId || "",
        currentPeriodStart: data.current_period_start
          ? new Date(data.current_period_start as string)
          : new Date(),
        currentPeriodEnd: data.current_period_end
          ? new Date(data.current_period_end as string)
          : undefined,
        quantity: typeof data.quantity === "number" ? data.quantity : undefined,
      });
    } else {
      log.warn(
        `[DodoProvider] No userId found for subscription.on_hold. ` +
          `Customer ID: ${customerId}. Subscription will not be synced.`,
      );
    }

    return {
      success: true,
      eventType: "subscription.updated",
    };
  }

  private async handlePaymentSucceeded(
    data: Record<string, unknown>,
  ): Promise<WebhookResult> {
    const customerId = extractCustomerId(data);
    const metadata = data.metadata as Record<string, string> | undefined;
    const referralId = metadata?.referralId;
    const isOneTime = metadata?.mode === "payment" || !data.subscription_id;
    const amount =
      (data.total_amount as number) || (data.amount as number) || 0;
    const currency = (data.currency as string) || "usd";
    const productId = data.product_id as string;
    const paymentId = (data.payment_id as string) || (data.id as string) || "";

    const userId = await resolveCheckoutUserId({
      userId: metadata?.userId,
      customerId,
      metadata,
      email:
        (data.customer_email as string | undefined) ||
        (data.email as string | undefined) ||
        metadata?.guestEmail ||
        metadata?.email,
      fullName: metadata?.guestName,
      allowGuestProvisioning: !isOneTime,
    });

    // For one-time payments, grant tier access and save purchase record
    if (isOneTime && (userId || metadata?.productId)) {
      try {
        if (userId && customerId) {
          await saveCustomerId(userId, customerId);
        }

        // Determine tier from product ID
        // Determine tier using a reliability cascade:
        // 1. Checkout metadata tierId (set by createCheckout action — most reliable)
        // 2. Product ID → tier resolution (config-based, no string matching)
        // 3. Product name matching (last resort fallback)
        const metadataTierId = metadata?.tierId;

        let tierToGrant: string;
        if (metadataTierId && isValidTierId(metadataTierId)) {
          tierToGrant = metadataTierId;
        } else {
          tierToGrant = resolveProductIdToTier(productId || "");
        }

        // Save purchase record FIRST so resolveEffectiveTier() can see it
        // when computing the highest entitlement during the profile update.
        await savePurchase({
          userId,
          provider: "dodo",
          providerPaymentId: paymentId,
          providerCustomerId: customerId || "",
          // Digital products do NOT grant a tier — only lifetime plan purchases do
          tierGranted: metadata?.productId ? null : tierToGrant,
          amount,
          currency,
          productName: (data.product_name as string) || "One-time purchase",
          referralId,
          productId: metadata?.productId,
          email:
            (data.customer_email as string) ||
            (data.email as string) ||
            metadata?.email ||
            undefined,
        });

        // Only update profile tier for TIER-GRANTING purchases (lifetime plans).
        // Digital product purchases (with metadata.productId) are NOT tier-granting
        // — they only create purchase records with download tokens.
        if (userId && !metadata?.productId) {
          await updateProfileSubscription({
            userId,
            subscriptionTier: tierToGrant,
            subscriptionId: paymentId,
            customerId: customerId || "",
            subscriptionStatus: "active",
          });
        }

        // Convert affiliate referral if present
        if (referralId && amount > 0) {
          await convertAffiliateReferral(referralId, amount, userId);
        }

        // Create invoice record
        if (userId && amount > 0) {
          try {
            const { createInvoice } = await import("@/lib/invoices");
            await createInvoice({
              userId,
              amount,
              currency,
              description: (data.product_name as string) || "One-time purchase",
              providerInvoiceId: paymentId,
              providerCustomerId: customerId || "",
              billingEmail:
                (data.customer_email as string) ||
                (data.email as string) ||
                metadata?.email ||
                undefined,
            });
          } catch (invoiceError) {
            captureError(
              invoiceError,
              "DodoProvider.handlePaymentSucceeded.invoice",
            );
            log.error("[DodoProvider] Failed to create invoice:", invoiceError);
          }
        }

        log.debug(
          `[DodoProvider] One-time payment succeeded: granted "${tierToGrant}" ` +
            `to ${userId ?? "guest"} (payment: ${paymentId})`,
        );

        return {
          success: true,
          eventType: "purchase.completed",
          customerId: customerId || undefined,
          userId: userId ?? undefined,
          referralId,
          paymentAmount: amount,
        };
      } catch (error) {
        captureError(error, "DodoProvider.handlePaymentSucceeded");
        log.error("[DodoProvider] Failed to process one-time payment:", error);
      }
    }

    // Subscription payment — informational, subscription state is managed
    // via subscription.* events. But we still need to replenish credits.
    if (userId) {
      try {
        const { resetUsage } = await import("@/lib/billing/usage");
        await resetUsage(userId);
        log.debug(
          `[DodoProvider] Replenished credits for user ${userId} on payment.succeeded`,
        );
      } catch (creditError) {
        log.error("[DodoProvider] Failed to replenish credits:", creditError);
        captureError(creditError, "dodo_credit_replenish_error");
      }
    }

    return {
      success: true,
      eventType: "invoice.paid",
      customerId: customerId || undefined,
      userId,
      referralId,
      paymentAmount: amount > 0 ? amount : undefined,
    };
  }

  private async handlePaymentFailed(
    data: Record<string, unknown>,
  ): Promise<WebhookResult> {
    return {
      success: true,
      eventType: "invoice.failed",
      customerId: extractCustomerId(data) || undefined,
    };
  }

  // ---------------------------------------------------------------------------
  // SUBSCRIPTION MANAGEMENT
  // ---------------------------------------------------------------------------

  async getSubscription(subscriptionId: string): Promise<Subscription | null> {
    try {
      const client = getDodoClient();
      const sub = await client.subscriptions.retrieve(subscriptionId);

      return {
        id: sub.subscription_id ?? subscriptionId,
        customerId: sub.customer?.customer_id ?? "",
        userId: sub.metadata?.userId ? String(sub.metadata.userId) : "",
        status: mapDodoStatus(sub.status ?? ""),
        priceId: sub.product_id ?? "",
        currentPeriodStart: sub.previous_billing_date
          ? new Date(sub.previous_billing_date)
          : undefined,
        currentPeriodEnd: sub.next_billing_date
          ? new Date(sub.next_billing_date)
          : undefined,
        cancelAtPeriodEnd: sub.cancel_at_next_billing_date ?? false,
      };
    } catch {
      return null;
    }
  }

  /**
   * Cancels a subscription.
   *
   * - `immediate=true` → Sets status to "cancelled" (immediate termination).
   * - `immediate=false` → Sets `cancel_at_next_billing_date: true` so the
   *   subscription stays active until the current billing period ends.
   *
   * @param subscriptionId - Dodo subscription ID
   * @param immediate - If true, cancels immediately. If false, cancels at period end.
   */
  async cancelSubscription(
    subscriptionId: string,
    immediate = false,
  ): Promise<void> {
    const client = getDodoClient();

    if (immediate) {
      // Immediate termination — subscription ends now
      await client.subscriptions.update(subscriptionId, {
        status: "cancelled",
      });
    } else {
      // Graceful cancellation — subscription stays active until period end
      await client.subscriptions.update(subscriptionId, {
        cancel_at_next_billing_date: true,
      });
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

    const client = getDodoClient();

    // Search for existing customer by email (server-side filtered by Dodo API)
    try {
      for await (const customer of client.customers.list({ email })) {
        // Server already filters by email — take the first match
        await saveCustomerId(userId, customer.customer_id);
        return customer.customer_id;
      }
    } catch {
      // If listing fails, proceed to create
    }

    // Create new customer
    const newCustomer = await client.customers.create({
      email,
      name: email.split("@")[0],
    });

    await saveCustomerId(userId, newCustomer.customer_id);
    return newCustomer.customer_id;
  }

  // ---------------------------------------------------------------------------
  // PAYMENT METHOD RETRIEVAL
  // ---------------------------------------------------------------------------

  /**
   * Retrieves all payment methods for a Dodo customer.
   * Uses the REST API directly since the SDK does not expose paymentMethods.
   *
   * @param customerId - Dodo customer ID
   * @returns Array of payment method details
   */
  async getPaymentMethods(customerId: string): Promise<PaymentMethod[]> {
    try {
      const apiKey = process.env.DODO_API_KEY;
      if (!apiKey) return [];

      const isLive = process.env.DODO_ENVIRONMENT === "live_mode";
      const baseUrl = isLive
        ? "https://api.dodopayments.com"
        : "https://test.dodopayments.com";

      const response = await fetch(
        `${baseUrl}/customers/${customerId}/payment-methods`,
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) return [];

      const data = (await response.json()) as {
        items?: Array<{
          type: string;
          card?: {
            brand?: string;
            last4?: string;
            exp_month?: number;
            exp_year?: number;
          };
        }>;
      };

      if (!data.items || data.items.length === 0) return [];

      return data.items
        .filter((pm) => pm.type === "card" && pm.card)
        .map((pm) => ({
          brand: pm.card!.brand ?? "unknown",
          last4: pm.card!.last4 ?? "0000",
          expMonth: pm.card!.exp_month ?? 0,
          expYear: pm.card!.exp_year ?? 0,
        }));
    } catch (error) {
      captureError(error, "DodoProvider.getPaymentMethods");
      log.error("[DodoProvider] getPaymentMethods error:", error);
      return [];
    }
  }

  // ---------------------------------------------------------------------------
  // SEAT-BASED BILLING
  // ---------------------------------------------------------------------------

  /**
   * Updates seat count for an organization's subscription.
   *
   * NOTE: Dodo Payments does not natively support per-seat billing.
   * This is a stub that logs a warning.
   */
  async updateSeatCount(update: SeatUpdate): Promise<void> {
    void update;
    log.warn(
      "[DodoProvider] updateSeatCount is not natively supported by Dodo Payments. " +
        "Implement custom seat management logic if needed.",
    );
  }
}
