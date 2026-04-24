/**
 * =============================================================================
 * DATABASE SYNC UTILITIES
 * =============================================================================
 *
 * Provider-agnostic utilities for syncing payment data to the database.
 * These functions are called by payment providers after webhook events.
 *
 * ARCHITECTURE:
 * - Payment providers normalize their data to our format
 * - These utilities handle all database operations
 * - Providers don't need to know about Drizzle/DB internals
 *
 * @see lib/payments/types.ts for type definitions
 * =============================================================================
 */

import { cache } from "react";
import { db } from "@/lib/db";
import {
  profiles,
  subscriptions,
  webhookLogs,
  purchases,
  organizations,
} from "@/lib/db/schema";
import { eq, and, inArray, desc, isNull } from "drizzle-orm";
import type {
  PaymentProviderType,
  SubscriptionStatus,
  PurchaseRecord,
} from "./types";
import {
  PRICING_TIERS,
  config,
  isDevMode,
  getDefaultTierId,
  isOrganizationsEnabled,
} from "@/lib/config";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Sync Subscription Data interface definition.
 */
export interface SyncSubscriptionData {
  userId: string;
  provider: PaymentProviderType;
  subscriptionId: string;
  customerId: string;
  status: SubscriptionStatus;
  priceId: string;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  cancelAtPeriodEnd?: boolean;
  trialStart?: Date;
  trialEnd?: Date;
  /** Seat quantity from the payment provider (for seat-based billing) */
  quantity?: number;
}

/**
 * Update Profile Data interface definition.
 */
export interface UpdateProfileData {
  userId: string;
  subscriptionTier: string;
  subscriptionId: string;
  customerId: string;
  subscriptionStatus: SubscriptionStatus;
}

// =============================================================================
// SUBSCRIPTION SYNC
// =============================================================================

/**
 * Syncs subscription data to the database.
 * Creates or updates the subscription record based on provider subscription ID.
 *
 * @param data - Normalized subscription data from any payment provider
 */
export async function syncSubscriptionToDb(
  data: SyncSubscriptionData,
): Promise<void> {
  const {
    userId,
    provider,
    subscriptionId,
    customerId,
    status,
    priceId,
    currentPeriodStart,
    currentPeriodEnd,
    cancelAtPeriodEnd,
    trialStart,
    trialEnd,
    quantity,
  } = data;

  // Check if subscription already exists
  const existing = await db.query.subscriptions.findFirst({
    where: and(
      eq(subscriptions.providerSubscriptionId, subscriptionId),
      eq(subscriptions.provider, provider),
    ),
  });

  if (existing) {
    // Update existing subscription
    await db
      .update(subscriptions)
      .set({
        status,
        priceId,
        currentPeriodStart,
        currentPeriodEnd,
        cancelAtPeriodEnd: cancelAtPeriodEnd ?? false,
        trialStart,
        trialEnd,
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.id, existing.id));
  } else {
    // Create new subscription
    await db.insert(subscriptions).values({
      userId,
      provider,
      providerSubscriptionId: subscriptionId,
      providerCustomerId: customerId,
      status,
      priceId,
      currentPeriodStart,
      currentPeriodEnd,
      cancelAtPeriodEnd: cancelAtPeriodEnd ?? false,
      trialStart,
      trialEnd,
    });
  }

  // Also update the profile with quick-access subscription info
  await updateProfileSubscription({
    userId,
    subscriptionTier: mapPriceIdToTier(priceId),
    subscriptionId,
    customerId,
    subscriptionStatus: status,
  });

  // Update org seat count if quantity is provided (seat-based billing)
  // Only runs when the organizations feature is enabled
  if (
    quantity !== undefined &&
    quantity > 0 &&
    userId &&
    isOrganizationsEnabled()
  ) {
    const userOrgs = await db.query.organizations.findMany({
      where: eq(organizations.ownerId, userId),
      columns: { id: true },
    });

    /* await Promise.all(
      userOrgs.map((org) => updateOrgSeatCount(org.id, quantity)),
    ); */

    // Suggested by Jules by Google
    if (userOrgs.length > 0) {
      const orgIds = userOrgs.map((org) => org.id);

      await db
        .update(organizations)
        .set({
          seatCount: quantity,
          updatedAt: new Date(),
        })
        .where(inArray(organizations.id, orgIds));

      if (isDevMode()) {
        log.debug(
          `[db-sync] Updated ${orgIds.length} org(s) seat count to ${quantity}`,
        );
      }
    }
  }
}

/**
 * Updates the profile with subscription info for quick access.
 * This denormalizes subscription data to the profile for faster queries.
 *
 * @param data - Profile subscription data
 */
export async function updateProfileSubscription(
  data: UpdateProfileData,
): Promise<void> {
  const { userId, subscriptionId, customerId } = data;
  let { subscriptionTier, subscriptionStatus } = data;

  // LIFETIME FALLBACK: When a recurring subscription is canceled and the tier
  // is being reset to free, check if the user owns a lifetime purchase.
  // If so, restore them to their lifetime tier instead of downgrading to free.
  if (
    subscriptionStatus === "canceled" &&
    subscriptionTier === getDefaultTierId()
  ) {
    const lifetimeTier = await getLifetimeFallbackTier(userId);
    if (lifetimeTier) {
      subscriptionTier = lifetimeTier;
      subscriptionStatus = "active";
      log.debug(
        `[db-sync] Lifetime fallback: user ${userId} restored to "${lifetimeTier}" tier ` +
          `instead of "${getDefaultTierId()}" after subscription cancellation.`,
      );
    }
  }

  await db
    .update(profiles)
    .set({
      subscriptionTier,
      subscriptionId,
      customerId,
      subscriptionStatus,
      updatedAt: new Date(),
    })
    .where(eq(profiles.id, userId));
}

/**
 * Checks if a user has a completed lifetime purchase and returns the tier.
 *
 * Lifetime purchases are identified by:
 * - `productId IS NULL` (tier-based, not a digital product)
 * - `status = 'completed'` (not refunded)
 *
 * @param userId - Internal user ID
 * @returns The tier ID from the most recent lifetime purchase, or null
 */
export async function getLifetimeFallbackTier(
  userId: string,
): Promise<string | null> {
  const lifetimePurchase = await db
    .select({ tierGranted: purchases.tierGranted })
    .from(purchases)
    .where(
      and(
        eq(purchases.userId, userId),
        eq(purchases.status, "completed"),
        isNull(purchases.productId),
      ),
    )
    .orderBy(desc(purchases.purchasedAt))
    .limit(1);

  return lifetimePurchase[0]?.tierGranted ?? null;
}

/**
 * Marks a subscription as canceled in the database.
 *
 * @param subscriptionId - Provider subscription ID
 * @param provider - Payment provider type
 * @param immediate - Whether to cancel immediately or at period end
 */
export async function cancelSubscriptionInDb(
  subscriptionId: string,
  provider: PaymentProviderType,
  immediate: boolean,
): Promise<void> {
  const status: SubscriptionStatus = immediate ? "canceled" : "active";

  await db
    .update(subscriptions)
    .set({
      status,
      cancelAtPeriodEnd: !immediate,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(subscriptions.providerSubscriptionId, subscriptionId),
        eq(subscriptions.provider, provider),
      ),
    );
}

// =============================================================================
// CUSTOMER MANAGEMENT
// =============================================================================

/**
 * Gets the customer ID for a user from the database.
 *
 * @param userId - Internal user ID
 * @returns Customer ID or null if not found
 */
export async function getCustomerIdByUserId(
  userId: string,
): Promise<string | null> {
  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.id, userId),
    columns: {
      customerId: true,
    },
  });

  return profile?.customerId ?? null;
}

/**
 * Saves a customer ID to the user's profile.
 *
 * @param userId - Internal user ID
 * @param customerId - Provider customer ID
 */
export async function saveCustomerId(
  userId: string,
  customerId: string,
): Promise<void> {
  await db
    .update(profiles)
    .set({
      customerId,
      updatedAt: new Date(),
    })
    .where(eq(profiles.id, userId));
}

/**
 * Gets user ID from a customer ID.
 * Useful for webhook processing when we only have the customer ID.
 *
 * @param customerId - Provider customer ID
 * @returns User ID or null if not found
 */
export async function getUserIdByCustomerId(
  customerId: string,
): Promise<string | null> {
  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.customerId, customerId),
    columns: {
      id: true,
    },
  });

  return profile?.id ?? null;
}

/**
 * Gets user ID from a subscription ID.
 * Useful for webhook processing.
 *
 * Wrapped with React `cache()` for request-level deduplication —
 * repeated lookups for the same subscription within a single webhook
 * request reuse the cached result instead of hitting the DB again.
 *
 * @param subscriptionId - Provider subscription ID
 * @param provider - Payment provider type
 * @returns User ID or null if not found
 */
export const getUserIdBySubscriptionId = cache(
  async (
    subscriptionId: string,
    provider: PaymentProviderType,
  ): Promise<string | null> => {
    const subscription = await db.query.subscriptions.findFirst({
      where: and(
        eq(subscriptions.providerSubscriptionId, subscriptionId),
        eq(subscriptions.provider, provider),
      ),
      columns: {
        userId: true,
      },
    });

    return subscription?.userId ?? null;
  },
);

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Lazily-initialized reverse lookup map: priceId/productId/variantId → tierId.
 * Computed once from PRICING_TIERS on first access for O(1) lookups.
 */
let _priceIdToTierMap: Map<string, string> | null = null;

function getPriceIdToTierMap(): Map<string, string> {
  if (_priceIdToTierMap) return _priceIdToTierMap;

  const map = new Map<string, string>();

  for (const [tierId, tierConfig] of Object.entries(PRICING_TIERS)) {
    // Collect all price/product/variant IDs for this tier
    const ids = [
      tierConfig.stripe?.monthlyPriceId,
      tierConfig.stripe?.yearlyPriceId,
      tierConfig.stripe?.lifetimePriceId,
      tierConfig.polar?.monthlyProductId,
      tierConfig.polar?.yearlyProductId,
      tierConfig.polar?.lifetimeProductId,
      tierConfig.lemonSqueezy?.monthlyVariantId,
      tierConfig.lemonSqueezy?.yearlyVariantId,
      tierConfig.lemonSqueezy?.lifetimeVariantId,
      tierConfig.dodo?.monthlyProductId,
      tierConfig.dodo?.yearlyProductId,
      tierConfig.dodo?.lifetimeProductId,
      tierConfig.creem?.monthlyProductId,
      tierConfig.creem?.yearlyProductId,
      tierConfig.creem?.lifetimeProductId,
    ];

    for (const id of ids) {
      if (id) map.set(id, tierId);
    }
  }

  _priceIdToTierMap = map;
  return map;
}

/**
 * Maps a provider price/product/variant ID to a subscription tier name.
 *
 * ARCHITECTURE: Uses a pre-computed reverse lookup map built from PRICING_TIERS.
 * First call builds the map; subsequent calls are O(1).
 *
 * @param priceId - Provider-specific price/product/variant ID
 * @returns Tier name (e.g., 'free', 'starter', 'pro')
 */
export function mapPriceIdToTier(priceId: string): string {
  // Handle empty or undefined price IDs
  if (!priceId) return getDefaultTierId();

  const tier = getPriceIdToTierMap().get(priceId);
  if (tier) return tier;

  // Log warning for unmapped price IDs in development
  if (isDevMode()) {
    log.warn(
      `[mapPriceIdToTier] Unknown price ID: ${priceId}. ` +
        `Ensure it's configured in PRICING_TIERS (lib/config.ts).`,
    );
  }

  // Default to the default tier for unmapped IDs (safe fallback - no access granted)
  return getDefaultTierId();
}

// =============================================================================
// WEBHOOK IDEMPOTENCY
// =============================================================================

/**
 * Checks if a webhook event has already been processed.
 * Returns true if the event was already processed (duplicate).
 *
 * SECURITY: Prevents double-processing of webhooks which could cause:
 * - Duplicate invoice records
 * - Race conditions in subscription state
 * - Incorrect billing data
 *
 * @param provider - Payment provider type
 * @param eventId - Provider's unique event ID
 * @returns True if event was already processed (skip processing)
 */
export async function isWebhookEventProcessed(
  provider: PaymentProviderType,
  eventId: string,
): Promise<boolean> {
  if (!eventId) return false;

  const existing = await db.query.webhookLogs.findFirst({
    where: and(
      eq(webhookLogs.provider, provider),
      eq(webhookLogs.eventId, eventId),
    ),
    columns: { id: true, status: true },
  });

  // Already processed successfully or still processing
  return existing?.status === "success" || existing?.status === "processing";
}

/**
 * Logs a webhook event before processing for idempotency tracking.
 * Creates a record with 'processing' status that will be updated on completion.
 *
 * @param data - Webhook event metadata
 * @returns The created log ID for status updates
 */
export async function logWebhookEventStart(data: {
  provider: PaymentProviderType;
  eventId: string;
  eventType: string;
  payload?: string;
}): Promise<string> {
  const [log] = await db
    .insert(webhookLogs)
    .values({
      provider: data.provider,
      eventId: data.eventId,
      eventType: data.eventType,
      payload: data.payload,
      status: "processing",
      lastAttemptAt: new Date(),
    })
    .returning({ id: webhookLogs.id });

  return log.id;
}

/**
 * Updates a webhook log with the final processing result.
 *
 * @param logId - The log ID from logWebhookEventStart
 * @param success - Whether processing succeeded
 * @param error - Error message if failed
 * @param processingTimeMs - How long processing took
 */
export async function logWebhookEventComplete(
  logId: string,
  success: boolean,
  error?: string,
  processingTimeMs?: number,
): Promise<void> {
  await db
    .update(webhookLogs)
    .set({
      status: success ? "success" : "failed",
      errorMessage: error,
      processingTimeMs,
    })
    .where(eq(webhookLogs.id, logId));
}

// =============================================================================
// ONE-TIME PURCHASE TRACKING
// =============================================================================

/**
 * Saves a one-time purchase record to the database.
 * Called by payment providers after a successful one-time payment webhook.
 *
 * @param data - Purchase data from the payment provider
 * @returns The created purchase ID
 */
export async function savePurchase(data: PurchaseRecord): Promise<string> {
  const [purchase] = await db
    .insert(purchases)
    .values({
      userId: data.userId,
      provider: data.provider,
      providerPaymentId: data.providerPaymentId,
      providerCustomerId: data.providerCustomerId,
      tierGranted: data.tierGranted,
      amount: data.amount,
      currency: data.currency,
      productName: data.productName,
      referralId: data.referralId,
      productId: data.productId,
      status: "completed",
    })
    .returning({ id: purchases.id });

  if (isDevMode()) {
    log.debug(
      `[db-sync] Saved purchase ${purchase.id} for user ${data.userId} ` +
        `(tier: ${data.tierGranted}, amount: ${data.amount}, provider: ${data.provider})`,
    );
  }

  // AUTO-GENERATE DOWNLOAD TOKEN for digital products
  if (data.productId) {
    try {
      const { getDigitalProduct } = await import("@/lib/config");
      const product = getDigitalProduct(data.productId);
      if (product) {
        const { generateDownloadToken } = await import("@/lib/downloads");
        const downloadToken = await generateDownloadToken(purchase.id, product);
        log.debug(
          `[db-sync] Generated download token for digital product "${data.productId}" ` +
            `(purchase: ${purchase.id})`,
        );

        // AUTO-SEND PURCHASE CONFIRMATION EMAIL with download link
        if (data.email) {
          try {
            const { sendPurchaseConfirmationEmail } =
              await import("@/lib/email");
            const appUrl = config.app.url;
            const downloadUrl = `${appUrl}/api/downloads/${downloadToken}`;

            await sendPurchaseConfirmationEmail({
              to: data.email,
              name: data.productName, // Use product name as fallback
              productName: product.name,
              amount: `$${(data.amount / 100).toFixed(2)}`,
              date: new Date().toISOString(),
              downloadUrl,
              fileName: product.downloadFileName,
              downloadExpiryHours: product.downloadExpiryHours ?? 72,
            });
            log.debug(
              `[db-sync] Sent purchase confirmation email to ${data.email} ` +
                `(purchase: ${purchase.id})`,
            );
          } catch (emailError) {
            // Non-fatal: email failure should never block purchase processing
            log.error(
              `[db-sync] Failed to send purchase confirmation email for purchase ${purchase.id}:`,
              emailError,
            );
            captureError(emailError, "db_sync_email_error");
          }
        }
      }
    } catch (error) {
      // Non-fatal: download token failure should never block purchase processing
      log.error(
        `[db-sync] Failed to generate download token for purchase ${purchase.id}:`,
        error,
      );
      captureError(error, "db_sync_download_token_error");
    }
  }

  return purchase.id;
}

// =============================================================================
// AFFILIATE CONVERSION
// =============================================================================

/**
 * Converts an affiliate referral after a successful payment.
 * Wraps the affiliate system's `convertReferral` function with error isolation
 * so affiliate failures never block payment processing.
 *
 * @param referralId - The referral ID from checkout metadata
 * @param paymentAmount - Payment amount in cents for commission calculation
 */
export async function convertAffiliateReferral(
  referralId: string,
  paymentAmount: number,
): Promise<void> {
  try {
    const { convertReferral } = await import("@/lib/affiliate/internal");
    const result = await convertReferral(referralId, paymentAmount);

    if (result.success) {
      log.debug(
        `[db-sync] Converted affiliate referral ${referralId} ` +
          `for payment of ${paymentAmount} cents`,
      );
    } else {
      log.warn(
        `[db-sync] Failed to convert referral ${referralId}: ${result.error}`,
      );
    }
  } catch (error) {
    // Non-fatal: affiliate conversion failure should never block payment processing
    log.error(
      `[db-sync] Error converting affiliate referral ${referralId}:`,
      error,
    );
    captureError(error, "db_sync_affiliate_error");
  }
}

// =============================================================================
// SEAT-BASED BILLING
// =============================================================================

/**
 * Updates the seat count for an organization in the database.
 * Called after a successful seat quantity change via the payment provider.
 *
 * @param orgId - Organization ID
 * @param newSeatCount - The new seat count
 */
export async function updateOrgSeatCount(
  orgId: string,
  newSeatCount: number,
): Promise<void> {
  await db
    .update(organizations)
    .set({
      seatCount: newSeatCount,
      updatedAt: new Date(),
    })
    .where(eq(organizations.id, orgId));

  if (isDevMode()) {
    log.debug(`[db-sync] Updated org ${orgId} seat count to ${newSeatCount}`);
  }
}
