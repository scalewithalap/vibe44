/**
 * =============================================================================
 * PAYMENT PROVIDER INTERFACE
 * =============================================================================
 *
 * CRITICAL ARCHITECTURE DECISION: "Bus Factor" Design
 * ----------------------------------------------------
 * This interface ensures LOOSE COUPLING between the application and payment
 * providers. The app consumes THIS interface, never concrete implementations.
 *
 * RESULT: If you delete the Stripe, Polar, or Lemon Squeezy implementation,
 * the application STILL COMPILES. Just point to a different provider.
 *
 * USAGE:
 * ```ts
 * import { getPaymentProvider } from '@/lib/payments';
 * const provider = getPaymentProvider();
 * await provider.createCheckoutSession({ priceId: 'price_xxx', userId: 'user_yyy' });
 * ```
 *
 * @author Scale with Alap
 * @version 1.0.0
 * =============================================================================
 */

// =============================================================================
// CORE TYPES - Used across all payment providers
// =============================================================================

/**
 * Represents a subscription tier/product in the system.
 * Maps to a Stripe Price, Polar Product, or LemonSqueezy Variant.
 */
export interface PricingTier {
  /** Internal identifier for this tier */
  id: string;

  /** Human-readable name (e.g., "Pro", "Enterprise") */
  name: string;

  /** Price in cents (e.g., 2900 = $29.00) */
  priceInCents: number;

  /** Billing interval */
  interval: "month" | "year" | "one_time";

  /** Provider-specific product/price ID (e.g., Stripe price_xxx) */
  externalId: string;

  /** Features included in this tier */
  features: string[];
}

/**
 * Parameters required to create a checkout session.
 */
export interface CheckoutParams {
  /** ID of the pricing tier to purchase */
  priceId: string;

  /** Internal user ID (maps to profiles.id). Omitted for true guest checkout. */
  userId?: string;

  /** User's email for receipt */
  email: string;

  /** URL to redirect on success */
  successUrl: string;

  /** URL to redirect on cancellation */
  cancelUrl: string;

  /** Optional: existing customer ID for returning customers */
  customerId?: string;

  /** Optional: trial period in days */
  trialDays?: number;

  /** Optional: coupon/promo code */
  couponCode?: string;

  /**
   * Checkout mode.
   * - "subscription": Recurring billing (default)
   * - "payment": One-time purchase (lifetime deals, single purchases)
   */
  mode?: "subscription" | "payment";

  /**
   * Quantity for seat-based billing.
   * Used when purchasing multiple seats for a team/org plan.
   * @default 1
   */
  quantity?: number;

  /**
   * Affiliate referral ID for commission tracking.
   * Passed through checkout metadata → webhook → convertReferral.
   */
  referralId?: string;

  /**
   * Additional metadata to attach to the checkout session.
   * Passed through to the provider and available in webhook events.
   * Used by digital product checkout to pass `productId`.
   */
  metadata?: Record<string, string>;
}

/**
 * Result of creating a checkout session.
 */
export interface CheckoutResult {
  /** Whether the checkout was created successfully */
  success: boolean;

  /** URL to redirect user to for checkout (if success) */
  checkoutUrl?: string;

  /** Session ID from the provider */
  sessionId?: string;

  /** Error message (if failed) */
  error?: string;
}

/**
 * Result of creating a billing portal session.
 */
export interface PortalResult {
  /** Whether the portal was created successfully */
  success: boolean;

  /** URL to redirect user to for billing management */
  portalUrl?: string;

  /** Error message (if failed) */
  error?: string;
}

/**
 * Subscription status enum.
 */
export type SubscriptionStatus =
  | "active"
  | "past_due"
  | "unpaid"
  | "canceled"
  | "incomplete"
  | "trialing"
  | "paused";

/**
 * Represents a user's subscription.
 */
export interface Subscription {
  /** Provider-specific subscription ID */
  id: string;

  /** Provider-specific customer ID */
  customerId: string;

  /** Internal user ID */
  userId: string;

  /** Current subscription status */
  status: SubscriptionStatus;

  /** ID of the pricing tier */
  priceId: string;

  /** Start date of the current period (if available) */
  currentPeriodStart?: Date;

  /** End date of the current period (if available) */
  currentPeriodEnd?: Date;

  /** Whether subscription will cancel at period end */
  cancelAtPeriodEnd: boolean;

  /** Trial end date (if applicable) */
  trialEnd?: Date;
}

/**
 * Webhook event types we care about.
 */
export type WebhookEventType =
  | "checkout.completed"
  | "purchase.completed"
  | "subscription.created"
  | "subscription.updated"
  | "subscription.deleted"
  | "invoice.paid"
  | "invoice.failed"
  | "customer.updated";

/**
 * Result of processing a webhook.
 */
export interface WebhookResult {
  /** Whether the webhook was processed successfully */
  success: boolean;

  /** The type of event that was processed */
  eventType?: WebhookEventType;

  /** Subscription data (if event relates to subscriptions) */
  subscription?: Subscription;

  /** Customer ID from the event */
  customerId?: string;

  /** User ID (if we can map it) */
  userId?: string;

  /** Purchase ID for one-time payment tracking */
  purchaseId?: string;

  /** Affiliate referral ID from checkout metadata */
  referralId?: string;

  /** Payment amount in cents (for affiliate commission calculation) */
  paymentAmount?: number;

  /** Error message (if failed) */
  error?: string;
}

// =============================================================================
// PAYMENT METHOD
// =============================================================================

/**
 * Represents a customer's payment method (card on file).
 * Only `brand` and `last4` are guaranteed across all providers.
 * `expMonth`/`expYear` may be `0` if the provider doesn't expose them.
 */
export interface PaymentMethod {
  /** Card brand, e.g. "visa", "mastercard", "amex" */
  brand: string;
  /** Last 4 digits of the card number */
  last4: string;
  /** Card expiry month (1-12), or 0 if unavailable */
  expMonth: number;
  /** Card expiry year (e.g. 2028), or 0 if unavailable */
  expYear: number;
}

// =============================================================================
// PAYMENT PROVIDER INTERFACE
// =============================================================================

/**
 * The core payment provider interface.
 *
 * All payment providers (Stripe, Polar, Lemon Squeezy, Dodo, Creem) MUST
 * implement this interface. This ensures:
 *
 * 1. LOOSE COUPLING: The app never imports concrete providers directly.
 * 2. SWAPPABILITY: Change providers by updating one environment variable.
 * 3. TESTABILITY: Easy to mock for testing.
 *
 * @example
 * ```ts
 * // In your code, always use the factory function:
 * import { getPaymentProvider } from '@/lib/payments';
 *
 * const provider = getPaymentProvider();
 * const result = await provider.createCheckoutSession({
 *   priceId: 'pro_monthly',
 *   userId: 'user_123',
 *   email: 'user@example.com',
 *   successUrl: 'https://app.com/success',
 *   cancelUrl: 'https://app.com/pricing'
 * });
 *
 * if (result.success) {
 *   redirect(result.checkoutUrl!);
 * }
 * ```
 */
export interface PaymentProvider {
  /**
   * Human-readable provider name (e.g., "Stripe", "Polar", "Lemon Squeezy").
   * Used for logging and debugging.
   */
  readonly name: string;

  /**
   * Creates a checkout session for purchasing a subscription.
   *
   * @param params - Checkout configuration
   * @returns Checkout result with redirect URL
   *
   * @example
   * ```ts
   * const result = await provider.createCheckoutSession({
   *   priceId: 'pro_monthly',
   *   userId: 'user_123',
   *   email: 'user@example.com',
   *   successUrl: '/dashboard?checkout=success',
   *   cancelUrl: '/pricing'
   * });
   * ```
   */
  createCheckoutSession(params: CheckoutParams): Promise<CheckoutResult>;

  /**
   * Creates a billing portal session for subscription management.
   * Users can update payment method, view invoices, cancel subscription.
   *
   * @param customerId - Provider-specific customer ID
   * @param returnUrl - URL to return to after portal session
   * @returns Portal result with redirect URL
   */
  createBillingPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<PortalResult>;

  /**
   * Handles incoming webhooks from the payment provider.
   * CRITICAL: Always verify the signature before processing.
   *
   * @param payload - Raw request body
   * @param headers - Signature string or full headers object for verification
   * @returns Webhook processing result
   */
  handleWebhook(
    payload: string | Buffer,
    headers: string | Record<string, string>,
  ): Promise<WebhookResult>;

  /**
   * Retrieves a subscription by its provider-specific ID.
   *
   * @param subscriptionId - Provider-specific subscription ID
   * @returns Subscription data or null if not found
   */
  getSubscription(subscriptionId: string): Promise<Subscription | null>;

  /**
   * Cancels a subscription (at period end by default).
   *
   * @param subscriptionId - Provider-specific subscription ID
   * @param immediate - If true, cancels immediately instead of at period end
   */
  cancelSubscription(
    subscriptionId: string,
    immediate?: boolean,
  ): Promise<void>;

  /**
   * Gets customer ID for a user, creating one if necessary.
   *
   * @param userId - Internal user ID
   * @param email - User's email (for customer creation)
   * @returns Provider-specific customer ID
   */
  getOrCreateCustomer(userId: string, email: string): Promise<string>;

  /**
   * Retrieves all payment methods (cards) on file for a customer.
   * Returns an empty array if the provider doesn't support this or no cards are on file.
   *
   * @param customerId - Provider-specific customer ID
   * @returns Array of payment method details
   */
  getPaymentMethods?(customerId: string): Promise<PaymentMethod[]>;

  /**
   * Updates the seat count for a subscription (seat-based billing).
   * Prorates by default. Not all providers support this natively;
   * unsupported providers should log a warning and no-op.
   *
   * @param params - Seat update configuration
   */
  updateSeatCount?(params: SeatUpdate): Promise<void>;
}

// =============================================================================
// CONFIGURATION TYPE
// =============================================================================

/**
 * Configuration for the payment system.
 * Set the PAYMENT_PROVIDER environment variable to switch providers.
 */
export type PaymentProviderType =
  | "stripe"
  | "polar"
  | "lemon-squeezy"
  | "dodo"
  | "creem";

/**
 * Default provider if none specified.
 */
export const DEFAULT_PAYMENT_PROVIDER: PaymentProviderType = "stripe";

// =============================================================================
// SEAT-BASED BILLING
// =============================================================================

/**
 * Parameters for updating seat count on a subscription.
 */
export interface SeatUpdate {
  /** Provider-specific subscription ID */
  subscriptionId: string;

  /** New total seat count */
  newQuantity: number;

  /** Whether to prorate the change (default: true) */
  prorate?: boolean;
}

// =============================================================================
// ONE-TIME PURCHASE TRACKING
// =============================================================================

/**
 * Data for recording a one-time purchase.
 */
export interface PurchaseRecord {
  /** User ID. Optional for guest checkout — linked on registration. */
  userId?: string;
  provider: PaymentProviderType;
  providerPaymentId: string;
  providerCustomerId: string;
  /** Tier granted by this purchase. Omit (or pass null) for digital product purchases — they do not alter the user's subscription tier. */
  tierGranted?: string | null;
  amount: number;
  currency: string;
  productName: string;
  referralId?: string;
  /** Digital product ID from DIGITAL_PRODUCTS config. When present, triggers download token generation. */
  productId?: string;
  /** Buyer email for sending purchase confirmation. Required for digital product email delivery. */
  email?: string;
}
