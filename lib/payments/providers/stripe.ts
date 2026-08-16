/**
 * =============================================================================
 * STRIPE PAYMENT PROVIDER
 * =============================================================================
 *
 * Complete implementation of the PaymentProvider interface for Stripe.
 * This provider is fully self-contained - deleting this file will not affect
 * other payment providers.
 *
 * REQUIRED ENVIRONMENT VARIABLES:
 * - STRIPE_SECRET_KEY: Your Stripe secret key (sk_test_xxx or sk_live_xxx)
 * - STRIPE_WEBHOOK_SECRET: Webhook endpoint signing secret (whsec_xxx)
 * - STRIPE_PUBLISHABLE_KEY: Publishable key for client-side
 *
 * SETUP:
 * 1. Create a Stripe account at https://stripe.com
 * 2. Get your API keys from the Developers section
 * 3. Create products and prices in the Stripe Dashboard
 * 4. Set up a webhook endpoint pointing to /api/webhooks/stripe
 *
 * @see https://stripe.com/docs/api
 * @see https://stripe.com/docs/billing/subscriptions/overview
 * =============================================================================
 */

import Stripe from "stripe";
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
// STRIPE CLIENT
// =============================================================================

/**
 * Lazily initialized Stripe client.
 * Only created when first needed to avoid errors if env vars are missing.
 */
let stripeClient: Stripe | null = null;

function getStripeClient(): Stripe {
  if (!stripeClient) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error(
        "[StripeProvider] STRIPE_SECRET_KEY environment variable is not set",
      );
    }
    stripeClient = new Stripe(secretKey, {
      timeout: 45_000, // 45s timeout — prevents indefinite hangs
    });
  }
  return stripeClient;
}

// =============================================================================
// STRIPE PROVIDER CLASS
// =============================================================================

/**
 * Stripe implementation of the PaymentProvider interface.
 *
 * Features:
 * - Checkout Sessions for subscription signups
 * - Customer Portal for self-service subscription management
 * - Webhook handling with signature verification
 * - Subscription lifecycle management
 *
 * @example
 * ```ts
 * const provider = new StripeProvider();
 * const result = await provider.createCheckoutSession({
 *   priceId: 'price_xxx',
 *   userId: 'user_123',
 *   email: 'user@example.com',
 *   successUrl: '/dashboard?checkout=success',
 *   cancelUrl: '/pricing'
 * });
 * ```
 */
export class StripeProvider implements PaymentProvider {
  readonly name = "Stripe";

  // ---------------------------------------------------------------------------
  // CHECKOUT
  // ---------------------------------------------------------------------------

  /**
   * Creates a Stripe Checkout Session for subscription purchase.
   *
   * @param params - Checkout configuration
   * @returns Checkout result with redirect URL
   */
  async createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult> {
    try {
      const stripe = getStripeClient();

      let customerId = params.customerId;
      if (!customerId && params.userId) {
        customerId = await this.getOrCreateCustomer(
          params.userId,
          params.email,
        );
      }

      // Determine checkout mode
      const mode = params.mode ?? "subscription";

      const metadata: Record<string, string> = { ...params.metadata };
      if (params.userId) {
        metadata.userId = params.userId;
      }
      if (params.referralId) {
        metadata.referralId = params.referralId;
      }

      // Build checkout session config
      const sessionConfig: Stripe.Checkout.SessionCreateParams = {
        mode,
        line_items: [
          {
            price: params.priceId,
            quantity: params.quantity ?? 1,
          },
        ],
        success_url: params.successUrl,
        cancel_url: params.cancelUrl,
        metadata,
      };
      if (customerId) {
        sessionConfig.customer = customerId;
      } else {
        sessionConfig.customer_email = params.email;
      }

      // Subscription-specific config
      if (mode === "subscription") {
        sessionConfig.subscription_data = {
          metadata,
        };

        // Add trial period if specified
        if (params.trialDays && params.trialDays > 0) {
          sessionConfig.subscription_data.trial_period_days = params.trialDays;
        }
      }

      // Add coupon if specified
      if (params.couponCode) {
        sessionConfig.discounts = [{ coupon: params.couponCode }];
      }

      const session = await stripe.checkout.sessions.create(sessionConfig);

      return {
        success: true,
        checkoutUrl: session.url!,
        sessionId: session.id,
      };
    } catch (error) {
      log.error("[StripeProvider] createCheckoutSession error:", error);
      captureError(error, "stripe_checkout_error");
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
   * Creates a Stripe Billing Portal session.
   * Users can update payment method, view invoices, and cancel subscription.
   *
   * @param customerId - Stripe customer ID
   * @param returnUrl - URL to return to after portal session
   * @returns Portal result with redirect URL
   */
  async createBillingPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<PortalResult> {
    try {
      const stripe = getStripeClient();

      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl,
      });

      return {
        success: true,
        portalUrl: session.url,
      };
    } catch (error) {
      log.error("[StripeProvider] createBillingPortalSession error:", error);
      captureError(error, "stripe_portal_error");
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
   * Handles incoming Stripe webhooks.
   * Verifies signature and processes subscription lifecycle events.
   *
   * @param payload - Raw request body
   * @param signature - Stripe-Signature header value
   * @returns Webhook processing result
   */
  async handleWebhook(
    payload: string | Buffer,
    headers: string | Record<string, string>,
  ): Promise<WebhookResult> {
    const startTime = Date.now();
    let logId: string | null = null;

    try {
      const stripe = getStripeClient();
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

      if (!webhookSecret) {
        throw new Error("STRIPE_WEBHOOK_SECRET is not configured");
      }

      // Extract signature from headers object or use directly
      const signature =
        typeof headers === "string"
          ? headers
          : headers["stripe-signature"] || "";

      // Verify webhook signature
      const event = stripe.webhooks.constructEvent(
        payload,
        signature,
        webhookSecret,
      );

      // IDEMPOTENCY CHECK: Prevent duplicate processing
      const alreadyProcessed = await isWebhookEventProcessed(
        "stripe",
        event.id,
      );
      if (alreadyProcessed) {
        log.debug(`[StripeProvider] Skipping duplicate event: ${event.id}`);
        return {
          success: true,
          eventType: this.mapStripeEventType(event.type),
        };
      }

      // Log event start for tracking
      logId = await logWebhookEventStart({
        provider: "stripe",
        eventId: event.id,
        eventType: event.type,
        payload: typeof payload === "string" ? payload : payload.toString(),
      });
      if (!logId) {
        log.debug(
          `[StripeProvider] Skipping claimed duplicate event: ${event.id}`,
        );
        return {
          success: true,
          eventType: this.mapStripeEventType(event.type),
        };
      }

      // Process event based on type
      let result: WebhookResult;
      switch (event.type) {
        case "checkout.session.completed":
          result = await this.handleCheckoutCompleted(
            event.data.object as Stripe.Checkout.Session,
          );
          break;

        case "customer.subscription.created":
        case "customer.subscription.updated":
        case "customer.subscription.paused":
        case "customer.subscription.resumed":
          result = await this.handleSubscriptionUpdated(
            event.data.object as Stripe.Subscription,
          );
          break;

        case "customer.subscription.deleted":
          result = await this.handleSubscriptionDeleted(
            event.data.object as Stripe.Subscription,
          );
          break;

        case "invoice.paid":
          result = await this.handleInvoicePaid(
            event.data.object as Stripe.Invoice,
          );
          break;

        case "invoice.payment_failed":
          result = await this.handleInvoiceFailed(
            event.data.object as Stripe.Invoice,
          );
          break;

        default:
          // Event type not handled, but still successful
          result = {
            success: true,
            eventType: this.mapStripeEventType(event.type),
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
      log.error("[StripeProvider] handleWebhook error:", error);
      captureError(error, "stripe_webhook_unexpected");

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
   * Handles checkout.session.completed event.
   * Supports both subscription and one-time payment modes.
   */
  private async handleCheckoutCompleted(
    session: Stripe.Checkout.Session,
  ): Promise<WebhookResult> {
    const metadata = session.metadata;
    const referralId = session.metadata?.referralId;
    const customerId =
      typeof session.customer === "string"
        ? session.customer
        : session.customer?.id;

    if (!customerId) {
      return {
        success: false,
        error: "Missing customerId in checkout session",
      };
    }

    const userId = await resolveCheckoutUserId({
      userId: metadata?.userId,
      customerId,
      metadata,
      email:
        session.customer_details?.email ??
        session.customer_email ??
        metadata?.guestEmail ??
        metadata?.email,
      fullName: metadata?.guestName,
      allowGuestProvisioning: session.mode === "subscription",
    });

    const stripe = getStripeClient();

    // Handle based on checkout mode
    if (session.mode === "subscription") {
      // Subscription mode - sync subscription to DB
      const subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id;

      if (!subscriptionId) {
        return {
          success: false,
          error: "Missing subscription ID in subscription checkout",
        };
      }

      if (!userId) {
        return {
          success: false,
          error: "Missing userId in subscription checkout",
        };
      }

      const subscription = await stripe.subscriptions.retrieve(subscriptionId);

      await syncSubscriptionToDb({
        userId,
        provider: "stripe",
        subscriptionId: subscription.id,
        customerId,
        status: this.mapStripeStatus(subscription.status),
        priceId: subscription.items.data[0]?.price.id ?? "",
        currentPeriodStart: subscription.items.data[0]?.current_period_start
          ? new Date(subscription.items.data[0].current_period_start * 1000)
          : undefined,
        currentPeriodEnd: subscription.items.data[0]?.current_period_end
          ? new Date(subscription.items.data[0].current_period_end * 1000)
          : undefined,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        trialEnd: subscription.trial_end
          ? new Date(subscription.trial_end * 1000)
          : undefined,
        quantity: subscription.items.data[0]?.quantity ?? undefined,
      });

      // Convert affiliate referral for subscription first payment
      if (referralId) {
        const amount = session.amount_total || 0;
        await convertAffiliateReferral(referralId, amount, userId);
      }
    } else if (session.mode === "payment") {
      // One-time payment mode - grant tier access + save purchase
      await this.grantOneTimePaymentAccess(
        session,
        userId,
        customerId,
        referralId,
      );
    }

    return {
      success: true,
      eventType:
        session.mode === "payment"
          ? "purchase.completed"
          : "checkout.completed",
      customerId,
      userId,
      referralId,
      paymentAmount: session.amount_total || undefined,
    };
  }

  /**
   * Grants access for one-time payment checkout.
   * Updates user profile with purchased tier and creates invoice.
   */
  private async grantOneTimePaymentAccess(
    session: Stripe.Checkout.Session,
    userId: string | undefined,
    customerId: string,
    referralId?: string,
  ): Promise<void> {
    // Digital product ID from checkout metadata (set by product-checkout route)
    const digitalProductId = session.metadata?.productId;
    const stripe = getStripeClient();

    if (userId) {
      await saveCustomerId(userId, customerId);
    }

    // Get line items to determine what was purchased
    const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
    const firstItem = lineItems.data[0];

    // Determine tier using a reliability cascade:
    // 1. Checkout metadata tierId (set by createCheckout action — most reliable)
    // 2. Price ID → tier map (configuration-based, no string matching)
    // 3. Product name matching (last resort fallback)
    const metadataTierId = session.metadata?.tierId;
    const lineItemPriceId =
      typeof firstItem?.price === "object"
        ? firstItem.price?.id
        : (firstItem?.price as string | undefined);
    const productName = (firstItem?.description || "").toLowerCase();

    let tierToGrant: string;
    if (metadataTierId && isValidTierId(metadataTierId)) {
      tierToGrant = metadataTierId;
    } else if (lineItemPriceId) {
      tierToGrant = mapPriceIdToTier(lineItemPriceId);
    } else {
      tierToGrant = mapProductNameToTier(productName);
    }

    // Save purchase record FIRST so resolveEffectiveTier() can see it
    // when computing the highest entitlement during the profile update.
    const amount = session.amount_total || 0;
    await savePurchase({
      userId,
      provider: "stripe",
      providerPaymentId: session.id,
      providerCustomerId: customerId,
      // Digital products do NOT grant a tier — only lifetime plan purchases do
      tierGranted: digitalProductId ? null : tierToGrant,
      amount,
      currency: session.currency || "usd",
      productName: firstItem?.description || "One-time purchase",
      referralId,
      productId: digitalProductId,
      email:
        session.customer_details?.email ||
        session.customer_email ||
        session.metadata?.guestEmail ||
        session.metadata?.email ||
        undefined,
    });

    // Only update profile tier for TIER-GRANTING purchases (lifetime plans).
    // Digital product purchases (with productId) are NOT tier-granting events —
    // they only create purchase records with download tokens.
    if (userId && !digitalProductId) {
      await updateProfileSubscription({
        userId,
        subscriptionTier: tierToGrant,
        subscriptionId: session.id,
        customerId,
        subscriptionStatus: "active",
      });
    }

    log.debug(
      `[StripeProvider] Granted "${tierToGrant}" tier to ${userId ?? "guest"} ` +
        `for one-time payment ${session.id} (source: ${metadataTierId ? "metadata" : lineItemPriceId ? "priceId" : "productName"})`,
    );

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
          currency: session.currency || "usd",
          description: this.formatInvoiceDescription(
            firstItem?.description || "One-time purchase",
          ),
          billingEmail: session.customer_email || undefined,
          providerInvoiceId: session.id,
          providerCustomerId: customerId,
        });
      } catch (invoiceError) {
        log.error(
          "[StripeProvider] Failed to create invoice for one-time payment:",
          invoiceError,
        );
        captureError(invoiceError, "stripe_invoice_creation_error");
      }
    }
  }

  /**
   * Handles customer.subscription.created/updated events.
   */
  private async handleSubscriptionUpdated(
    subscription: Stripe.Subscription,
  ): Promise<WebhookResult> {
    const customerId =
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer.id;

    const userId = await resolveCheckoutUserId({
      userId: subscription.metadata?.userId,
      customerId,
      metadata: subscription.metadata,
      email: subscription.metadata?.guestEmail ?? subscription.metadata?.email,
      fullName: subscription.metadata?.guestName,
    });

    if (!userId) {
      // User not found in our DB - may be a new customer
      log.warn(`[StripeProvider] No user found for customer: ${customerId}`);
      return { success: true, eventType: "subscription.updated", customerId };
    }

    // Sync to database
    await syncSubscriptionToDb({
      userId,
      provider: "stripe",
      subscriptionId: subscription.id,
      customerId,
      status: this.mapStripeStatus(subscription.status),
      priceId: subscription.items.data[0]?.price.id ?? "",
      currentPeriodStart: subscription.items.data[0]?.current_period_start
        ? new Date(subscription.items.data[0].current_period_start * 1000)
        : undefined,
      currentPeriodEnd: subscription.items.data[0]?.current_period_end
        ? new Date(subscription.items.data[0].current_period_end * 1000)
        : undefined,
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      trialEnd: subscription.trial_end
        ? new Date(subscription.trial_end * 1000)
        : undefined,
      quantity: subscription.items.data[0]?.quantity ?? undefined,
    });

    return {
      success: true,
      eventType: "subscription.updated",
      customerId,
      userId,
    };
  }

  /**
   * Handles customer.subscription.deleted event.
   */
  private async handleSubscriptionDeleted(
    subscription: Stripe.Subscription,
  ): Promise<WebhookResult> {
    const customerId =
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer.id;

    const userId = await resolveCheckoutUserId({
      userId: subscription.metadata?.userId,
      customerId,
      metadata: subscription.metadata,
      allowGuestProvisioning: false,
    });

    if (userId) {
      await syncSubscriptionToDb({
        userId,
        provider: "stripe",
        subscriptionId: subscription.id,
        customerId,
        status: "canceled",
        priceId: subscription.items.data[0]?.price.id ?? "",
        currentPeriodEnd: subscription.items.data[0]?.current_period_end
          ? new Date(subscription.items.data[0].current_period_end * 1000)
          : undefined,
        quantity: subscription.items.data[0]?.quantity ?? undefined,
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
   * Handles invoice.paid event.
   * Creates an invoice record in the database.
   */
  private async handleInvoicePaid(
    invoice: Stripe.Invoice,
  ): Promise<WebhookResult> {
    const customerId =
      typeof invoice.customer === "string"
        ? invoice.customer
        : invoice.customer?.id;

    // Get user ID from customer
    const userId = customerId ? await getUserIdByCustomerId(customerId) : null;

    // Create invoice record if we have a user
    if (userId && invoice.amount_paid > 0) {
      try {
        // Dynamic import to avoid circular dependencies
        const { createInvoice } = await import("@/lib/invoices");

        await createInvoice({
          userId,
          amount: invoice.amount_paid,
          currency: invoice.currency,
          description: this.formatInvoiceDescription(
            invoice.lines.data[0]?.description || "Subscription payment",
          ),
          billingName: invoice.customer_name || undefined,
          billingEmail: invoice.customer_email || undefined,
          providerInvoiceId: invoice.id,
          providerCustomerId: customerId,
        });
      } catch (error) {
        log.error("[StripeProvider] Failed to create invoice record:", error);
        captureError(error, "stripe_invoice_creation_error");
        // Don't fail the webhook - invoice creation is non-critical
      }

      // Replenish credits on successful renewal payment.
      // Resets credits_used to 0 so the user gets a fresh monthly allocation.
      try {
        const { resetUsage } = await import("@/lib/billing/usage");
        await resetUsage(userId);
        log.debug(
          `[StripeProvider] Replenished credits for user ${userId} on invoice.paid`,
        );
      } catch (creditError) {
        log.error("[StripeProvider] Failed to replenish credits:", creditError);
        captureError(creditError, "stripe_credit_replenish_error");
        // Non-critical: credit failure should never block payment processing
      }
    }

    return {
      success: true,
      eventType: "invoice.paid",
      customerId: customerId ?? undefined,
      userId: userId ?? undefined,
    };
  }

  /**
   * Handles invoice.payment_failed event.
   */
  private async handleInvoiceFailed(
    invoice: Stripe.Invoice,
  ): Promise<WebhookResult> {
    const customerId =
      typeof invoice.customer === "string"
        ? invoice.customer
        : invoice.customer?.id;

    // In Stripe SDK v20, subscription is under parent.subscription_details
    const subscriptionDetails = invoice.parent?.subscription_details;
    const subscriptionId =
      typeof subscriptionDetails?.subscription === "string"
        ? subscriptionDetails.subscription
        : subscriptionDetails?.subscription?.id;

    // Update subscription status to past_due if we have the subscription
    if (subscriptionId && customerId) {
      const userId = await getUserIdByCustomerId(customerId);
      if (userId) {
        // Get price ID from pricing.price_details structure (Stripe SDK v20)
        const lineItem = invoice.lines.data[0];
        const priceDetails = lineItem?.pricing?.price_details;
        const priceId =
          typeof priceDetails?.price === "string"
            ? priceDetails.price
            : (priceDetails?.price?.id ?? "");

        await syncSubscriptionToDb({
          userId,
          provider: "stripe",
          subscriptionId,
          customerId,
          status: "past_due",
          priceId,
          quantity: lineItem?.quantity ?? undefined,
        });
        // Send payment failure notification email
        try {
          const billingEmail = invoice.customer_email || undefined;
          if (billingEmail) {
            const { sendPaymentFailedEmail } = await import("@/lib/email");
            const { config: appConfig } = await import("@/lib/config/app");
            const lineDescription =
              invoice.lines.data[0]?.description || "Subscription";

            await sendPaymentFailedEmail({
              to: billingEmail,
              name: invoice.customer_name || "there",
              planName: lineDescription,
              amount: `${(invoice.amount_due / 100).toFixed(2)} ${invoice.currency?.toUpperCase() || "USD"}`,
              nextRetryDate: invoice.next_payment_attempt
                ? new Date(
                    invoice.next_payment_attempt * 1000,
                  ).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                : "soon",
              updatePaymentUrl: `${appConfig.app.url}/dashboard/billing`,
            });
            log.debug(
              `[StripeProvider] Sent paymentFailed email to ${billingEmail}`,
            );
          }
        } catch (emailError) {
          log.error(
            "[StripeProvider] Failed to send paymentFailed email:",
            emailError,
          );
          captureError(emailError, "stripe_payment_failed_email_error");
          // Non-critical: email failure should never block webhook processing
        }
      }
    }

    return {
      success: true,
      eventType: "invoice.failed",
      customerId: customerId ?? undefined,
    };
  }

  // ---------------------------------------------------------------------------
  // SUBSCRIPTION MANAGEMENT
  // ---------------------------------------------------------------------------

  /**
   * Retrieves a subscription by ID.
   *
   * @param subscriptionId - Stripe subscription ID
   * @returns Subscription data or null
   */
  async getSubscription(subscriptionId: string): Promise<Subscription | null> {
    try {
      const stripe = getStripeClient();
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);

      const customerId =
        typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer.id;

      const userId = await getUserIdByCustomerId(customerId);

      return {
        id: subscription.id,
        customerId,
        userId: userId ?? "",
        status: this.mapStripeStatus(subscription.status),
        priceId: subscription.items.data[0]?.price.id ?? "",
        currentPeriodStart: subscription.items.data[0]?.current_period_start
          ? new Date(subscription.items.data[0].current_period_start * 1000)
          : undefined,
        currentPeriodEnd: subscription.items.data[0]?.current_period_end
          ? new Date(subscription.items.data[0].current_period_end * 1000)
          : undefined,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        trialEnd: subscription.trial_end
          ? new Date(subscription.trial_end * 1000)
          : undefined,
      };
    } catch (error) {
      log.error("[StripeProvider] getSubscription error:", error);
      return null;
    }
  }

  /**
   * Cancels a subscription.
   *
   * @param subscriptionId - Stripe subscription ID
   * @param immediate - If true, cancels immediately; otherwise at period end
   */
  async cancelSubscription(
    subscriptionId: string,
    immediate = false,
  ): Promise<void> {
    try {
      const stripe = getStripeClient();

      if (immediate) {
        await stripe.subscriptions.cancel(subscriptionId);
      } else {
        await stripe.subscriptions.update(subscriptionId, {
          cancel_at_period_end: true,
        });
      }
    } catch (error) {
      log.error("[StripeProvider] cancelSubscription error:", error);
      captureError(error, "stripe_cancel_subscription_error");
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // CUSTOMER MANAGEMENT
  // ---------------------------------------------------------------------------

  /**
   * Gets or creates a Stripe customer for a user.
   *
   * @param userId - Internal user ID
   * @param email - User's email address
   * @returns Stripe customer ID
   */
  async getOrCreateCustomer(userId: string, email: string): Promise<string> {
    // Check if we already have a customer ID
    const existingCustomerId = await getCustomerIdByUserId(userId);
    if (existingCustomerId) {
      return existingCustomerId;
    }

    // Create new customer in Stripe
    const stripe = getStripeClient();
    const customer = await stripe.customers.create({
      email,
      metadata: {
        userId,
      },
    });

    // Save to database
    await saveCustomerId(userId, customer.id);

    return customer.id;
  }

  // ---------------------------------------------------------------------------
  // PAYMENT METHOD RETRIEVAL
  // ---------------------------------------------------------------------------

  /**
   * Retrieves all payment methods (cards) on file for a Stripe customer.
   *
   * @param customerId - Stripe customer ID
   * @returns Array of payment method details
   */
  async getPaymentMethods(customerId: string): Promise<PaymentMethod[]> {
    try {
      const stripe = getStripeClient();

      const paymentMethods = await stripe.paymentMethods.list({
        customer: customerId,
        type: "card",
      });

      return paymentMethods.data
        .filter((pm) => pm.card)
        .map((pm) => ({
          brand: pm.card!.brand ?? "unknown",
          last4: pm.card!.last4 ?? "0000",
          expMonth: pm.card!.exp_month ?? 0,
          expYear: pm.card!.exp_year ?? 0,
        }));
    } catch (error) {
      log.error("[StripeProvider] getPaymentMethods error:", error);
      captureError(error, "stripe_get_payment_methods_error");
      return [];
    }
  }

  // ---------------------------------------------------------------------------
  // HELPER METHODS
  // ---------------------------------------------------------------------------

  /**
   * Maps Stripe subscription status to our status enum.
   */
  private mapStripeStatus(
    status: Stripe.Subscription.Status,
  ): SubscriptionStatus {
    const statusMap: Record<Stripe.Subscription.Status, SubscriptionStatus> = {
      active: "active",
      past_due: "past_due",
      unpaid: "unpaid",
      canceled: "canceled",
      incomplete: "incomplete",
      incomplete_expired: "incomplete",
      trialing: "trialing",
      paused: "paused",
    };
    return statusMap[status] ?? "incomplete";
  }

  /**
   * Maps Stripe event types to our webhook event types.
   */
  private mapStripeEventType(type: string): WebhookEventType | undefined {
    const eventMap: Record<string, WebhookEventType> = {
      "checkout.session.completed": "checkout.completed",
      "customer.subscription.created": "subscription.created",
      "customer.subscription.updated": "subscription.updated",
      "customer.subscription.paused": "subscription.updated",
      "customer.subscription.resumed": "subscription.updated",
      "customer.subscription.deleted": "subscription.deleted",
      "invoice.paid": "invoice.paid",
      "invoice.payment_failed": "invoice.failed",
      "customer.updated": "customer.updated",
    };
    return eventMap[type];
  }

  // ---------------------------------------------------------------------------
  // SEAT-BASED BILLING
  // ---------------------------------------------------------------------------

  /**
   * Updates the seat count for a Stripe subscription.
   * Uses Stripe's native quantity updates with proration.
   *
   * @param params - Seat update configuration
   */
  async updateSeatCount(params: SeatUpdate): Promise<void> {
    try {
      const stripe = getStripeClient();
      const subscription = await stripe.subscriptions.retrieve(
        params.subscriptionId,
      );
      const subscriptionItemId = subscription.items.data[0]?.id;

      if (!subscriptionItemId) {
        throw new Error("No subscription item found to update quantity");
      }

      await stripe.subscriptions.update(params.subscriptionId, {
        items: [
          {
            id: subscriptionItemId,
            quantity: params.newQuantity,
          },
        ],
        proration_behavior:
          params.prorate !== false ? "always_invoice" : "none",
      });

      log.debug(
        `[StripeProvider] Updated seat count to ${params.newQuantity} ` +
          `for subscription ${params.subscriptionId}`,
      );
    } catch (error) {
      log.error("[StripeProvider] updateSeatCount error:", error);
      captureError(error, "stripe_update_seat_count_error");
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // DESCRIPTION FORMATTING
  // ---------------------------------------------------------------------------

  /**
   * Strips Stripe's auto-generated quantity prefix and pricing suffix
   * from line item descriptions.
   *
   * Input:  "1 × Starter Tier (Monthly) (at $29.00 / month)"
   * Output: "Starter Tier (Monthly)"
   */
  private formatInvoiceDescription(raw: string): string {
    let desc = raw;

    // Strip "N × " prefix (e.g. "1 × ")
    desc = desc.replace(/^\d+\s*×\s*/, "");

    // Strip "(at $X.XX / interval)" or "(at $X.XX)" suffix
    desc = desc.replace(/\s*\(at\s+\$[\d.,]+.*\)\s*$/, "");

    return desc.trim() || raw;
  }
}
