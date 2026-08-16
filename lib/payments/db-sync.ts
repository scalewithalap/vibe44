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
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import {
  profiles,
  subscriptions,
  webhookLogs,
  purchases,
  organizations,
} from "@/lib/db/schema";
import { eq, and, ne, inArray, desc, isNull, sql } from "drizzle-orm";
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
import { getTierRank } from "@/lib/config/pricing";
import { CACHE_TAGS } from "@/lib/config/cache";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { sendPasswordResetEmail } from "@/lib/email";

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
  /**
   * When processing a subscription.deleted event, pass the subscriptionId
   * being canceled so resolveEffectiveTier() can exclude it when checking
   * for other active subscriptions (prevents false "active sub found" match).
   */
  excludeSubscriptionId?: string;
}

// =============================================================================
// CACHE INVALIDATION
// =============================================================================

/**
 * Invalidates billing-adjacent cache tags after provider-originated changes.
 *
 * Webhooks, portal reconciliation, and affiliate conversion all flow through
 * this module, so keeping invalidation here prevents provider handlers from
 * drifting.
 */
function revalidateBillingCaches(): void {
  revalidateTag(CACHE_TAGS.billing, "max");
  revalidateTag(CACHE_TAGS.dashboard, "max");
  revalidateTag(CACHE_TAGS.user, "max");
  revalidateTag(CACHE_TAGS.affiliates, "max");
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

  await db
    .insert(subscriptions)
    .values({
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
    })
    .onConflictDoUpdate({
      target: [subscriptions.provider, subscriptions.providerSubscriptionId],
      set: {
        userId,
        providerCustomerId: customerId,
        status,
        priceId,
        currentPeriodStart,
        currentPeriodEnd,
        cancelAtPeriodEnd: cancelAtPeriodEnd ?? false,
        trialStart,
        trialEnd,
        updatedAt: new Date(),
      },
    })
    .returning({ id: subscriptions.id });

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
 * TIER HIERARCHY ENFORCEMENT:
 * This function uses `resolveEffectiveTier()` to compute the highest
 * active entitlement across all sources (active subscriptions, lifetime
 * purchases, and the incoming webhook event) before writing to the profile.
 * It NEVER overwrites a higher-tier entitlement with a lower-tier state.
 *
 * @param data - Profile subscription data
 */
export async function updateProfileSubscription(
  data: UpdateProfileData,
): Promise<void> {
  const { userId, subscriptionId, customerId, excludeSubscriptionId } = data;
  let { subscriptionTier, subscriptionStatus } = data;

  // Resolve the effective (highest) tier across all entitlement sources.
  // This prevents:
  // - Cancellation from leaving the old tier instead of resetting to free
  // - Lower-tier subscriptions from overwriting higher lifetime purchases
  // - Cross-interval upgrades from causing transient downgrades
  const resolved = await resolveEffectiveTier(
    userId,
    subscriptionTier,
    subscriptionStatus,
    excludeSubscriptionId,
  );

  subscriptionTier = resolved.tier;
  subscriptionStatus = resolved.status;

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

  revalidateBillingCaches();
}

// =============================================================================
// TIER HIERARCHY RESOLUTION
// =============================================================================

/** Statuses that represent an active entitlement (user should retain access). */
const ACTIVE_LIKE_STATUSES: ReadonlySet<SubscriptionStatus> = new Set([
  "active",
  "trialing",
  "past_due",
]);

/**
 * Resolves the effective (highest) tier for a user across all entitlement sources.
 *
 * ENTITLEMENT SOURCES (ranked by getTierRank, not by order):
 * 1. Incoming tier from the current webhook event (if status is active-like)
 * 2. Lifetime purchase tier from the purchases table
 * 3. Other active subscription tiers from the subscriptions table
 *
 * This function is the CORE GUARD that prevents tier regression.
 * It ensures that a cancellation of a lower-tier subscription never
 * overwrites a higher-tier lifetime purchase, and vice versa.
 *
 * @param userId - Internal user ID
 * @param incomingTier - Tier derived from the webhook event's priceId
 * @param incomingStatus - Status from the webhook event
 * @param excludeSubscriptionId - Subscription ID to exclude (the one being canceled)
 * @returns The highest-ranked tier and its effective status
 */
async function resolveEffectiveTier(
  userId: string,
  incomingTier: string,
  incomingStatus: SubscriptionStatus,
  excludeSubscriptionId?: string,
): Promise<{ tier: string; status: SubscriptionStatus }> {
  // Candidate tiers: { tier, status, source } — we'll pick the highest rank
  const candidates: Array<{
    tier: string;
    status: SubscriptionStatus;
    source: string;
  }> = [];

  // 1. Incoming tier (only if the subscription is still active-like)
  if (ACTIVE_LIKE_STATUSES.has(incomingStatus)) {
    candidates.push({
      tier: incomingTier,
      status: incomingStatus,
      source: "incoming",
    });
  }

  // 2. Lifetime purchase tier (highest completed purchase with no productId)
  const lifetimeTier = await getLifetimeFallbackTier(userId);
  if (lifetimeTier) {
    candidates.push({
      tier: lifetimeTier,
      status: "active",
      source: "lifetime",
    });
  }

  // 3. Other active subscriptions (handles cross-interval upgrades)
  //    Exclude the subscription being canceled to avoid false matches.
  const otherActiveSub = await getHighestActiveSubscriptionTier(
    userId,
    excludeSubscriptionId,
  );
  if (otherActiveSub) {
    candidates.push({
      tier: otherActiveSub,
      status: "active",
      source: "other_subscription",
    });
  }

  // No active entitlements → fall back to default (free) tier
  if (candidates.length === 0) {
    log.debug(
      `[db-sync] resolveEffectiveTier: user ${userId} has no active entitlements. ` +
        `Falling back to "${getDefaultTierId()}".`,
    );
    return { tier: getDefaultTierId(), status: incomingStatus };
  }

  // Pick the candidate with the highest tier rank
  candidates.sort((a, b) => getTierRank(b.tier) - getTierRank(a.tier));
  const winner = candidates[0];

  if (isDevMode()) {
    log.debug(
      `[db-sync] resolveEffectiveTier: user ${userId} → ` +
        `tier="${winner.tier}" (source: ${winner.source}), ` +
        `candidates: [${candidates.map((c) => `${c.tier}(${c.source})`).join(", ")}]`,
    );
  }

  return { tier: winner.tier, status: winner.status };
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
 * Finds the highest-tier active subscription for a user, excluding a specific subscription.
 * Used during cancellation processing to check if the user has OTHER active subscriptions
 * (e.g., during cross-interval upgrades where both old and new subs exist briefly).
 *
 * @param userId - Internal user ID
 * @param excludeSubscriptionId - Provider subscription ID to exclude
 * @returns The highest tier among active subs, or null if none found
 */
async function getHighestActiveSubscriptionTier(
  userId: string,
  excludeSubscriptionId?: string,
): Promise<string | null> {
  // Build where conditions
  const conditions = [
    eq(subscriptions.userId, userId),
    eq(subscriptions.status, "active"),
  ];

  if (excludeSubscriptionId) {
    conditions.push(
      ne(subscriptions.providerSubscriptionId, excludeSubscriptionId),
    );
  }

  const activeSubs = await db
    .select({ priceId: subscriptions.priceId })
    .from(subscriptions)
    .where(and(...conditions));

  if (activeSubs.length === 0) return null;

  // Map each subscription's priceId to a tier, pick the highest
  let highestTier: string | null = null;
  let highestRank = -1;

  for (const sub of activeSubs) {
    const tier = mapPriceIdToTier(sub.priceId ?? "");
    const rank = getTierRank(tier);
    if (rank > highestRank) {
      highestRank = rank;
      highestTier = tier;
    }
  }

  return highestTier;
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

export interface ResolveCheckoutUserIdParams {
  userId?: string | null;
  customerId?: string | null;
  metadata?: Record<string, string | undefined> | null;
  email?: string | null;
  fullName?: string | null;
  allowGuestProvisioning?: boolean;
}

function normalizeCheckoutEmail(email?: string | null): string | null {
  const normalized = email?.trim().toLowerCase();
  return normalized ? normalized : null;
}

async function sendGuestCheckoutSetupEmail(
  email: string,
  fullName?: string | null,
): Promise<void> {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { data: linkData, error: linkError } =
      await supabaseAdmin.auth.admin.generateLink({
        type: "recovery",
        email,
        options: {
          redirectTo: `${config.app.url}/auth/callback?next=/reset-password`,
        },
    });

    if (linkError || !linkData?.properties?.action_link) {
      log.warn(
        "[db-sync] Failed to generate guest checkout setup link:",
        linkError,
      );
      return;
    }

    await sendPasswordResetEmail({
      to: email,
      name: fullName || email,
      resetUrl: linkData.properties.action_link,
      expiresInMinutes: 60,
    });
  } catch (error) {
    log.warn("[db-sync] Failed to send guest checkout setup email:", error);
    captureError(error, "db_sync_guest_checkout_setup_email");
  }
}

/**
 * Resolves a checkout webhook to a local user.
 *
 * Authenticated checkout passes a metadata userId. Guest subscription checkout
 * does not create a user until this verified webhook path runs.
 */
export async function resolveCheckoutUserId({
  userId,
  customerId,
  metadata,
  email,
  fullName,
  allowGuestProvisioning = true,
}: ResolveCheckoutUserIdParams): Promise<string | undefined> {
  if (userId) {
    return userId;
  }

  if (customerId) {
    const mappedUserId = await getUserIdByCustomerId(customerId);
    if (mappedUserId) {
      return mappedUserId;
    }
  }

  if (!allowGuestProvisioning || metadata?.guestCheckout !== "subscription") {
    return undefined;
  }

  const checkoutMetadata = metadata as Record<string, string | undefined>;
  const normalizedEmail = normalizeCheckoutEmail(
    email ?? checkoutMetadata.guestEmail ?? checkoutMetadata.email,
  );
  if (!normalizedEmail) {
    return undefined;
  }

  const resolvedName = fullName ?? checkoutMetadata.guestName ?? null;
  const [existingProfile] = await db
    .select({ id: profiles.id, email: profiles.email })
    .from(profiles)
    .where(eq(profiles.email, normalizedEmail))
    .limit(1);

  if (existingProfile) {
    if (customerId) {
      await saveCustomerId(existingProfile.id, customerId);
    }
    return existingProfile.id;
  }

  const supabaseAdmin = getSupabaseAdmin();
  const { data: newUser, error: createError } =
    await supabaseAdmin.auth.admin.createUser({
      email: normalizedEmail,
      email_confirm: true,
      user_metadata: {
        full_name: resolvedName ?? undefined,
        provisioned_from: "guest_checkout",
      },
    });

  if (createError || !newUser?.user) {
    const createStatus =
      createError && "status" in createError ? createError.status : undefined;
    const isExistingUser =
      createError?.message?.toLowerCase().includes("already been registered") ||
      createError?.message?.toLowerCase().includes("already exists") ||
      createStatus === 422;

    if (isExistingUser) {
      const [profile] = await db
        .select({ id: profiles.id })
        .from(profiles)
        .where(eq(profiles.email, normalizedEmail))
        .limit(1);

      if (profile) {
        if (customerId) {
          await saveCustomerId(profile.id, customerId);
        }
        return profile.id;
      }
    }

    throw createError ?? new Error("Guest checkout user creation failed");
  }

  const createdUserId = newUser.user.id;
  try {
    await db.insert(profiles).values({
      id: createdUserId,
      email: normalizedEmail,
      fullName: resolvedName,
      subscriptionTier: getDefaultTierId(),
      role: "user",
    });
  } catch (error) {
    log.warn("[db-sync] Guest checkout profile insert skipped:", error);
  }

  if (customerId) {
    await saveCustomerId(createdUserId, customerId);
  }

  await sendGuestCheckoutSetupEmail(normalizedEmail, resolvedName);
  return createdUserId;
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
    columns: { id: true, status: true, lastAttemptAt: true },
  });

  // Already processed successfully — skip
  if (existing?.status === "success") return true;

  // ZOMBIE RECOVERY: If status is "processing" but the record is older than
  // 5 minutes, the handler likely crashed mid-execution. Allow reprocessing
  // so the event isn't permanently stuck.
  if (existing?.status === "processing") {
    const ZOMBIE_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes
    const lastAttempt = existing.lastAttemptAt;
    if (lastAttempt) {
      const ageMs = Date.now() - new Date(lastAttempt).getTime();
      if (ageMs > ZOMBIE_THRESHOLD_MS) {
        log.warn(
          `[db-sync] Zombie webhook detected: ${provider}/${eventId} has been "processing" for ${Math.round(ageMs / 1000)}s. Allowing reprocessing.`,
        );
        return false; // Allow reprocessing
      }
    }
    return true; // Still actively processing (within threshold)
  }

  return false;
}

/**
 * Logs a webhook event before processing for idempotency tracking.
 * Creates a record with 'processing' status or reclaims retryable rows.
 *
 * Returns null when another handler has already claimed or completed the event.
 *
 * @param data - Webhook event metadata
 * @returns The claimed log ID for status updates, or null for duplicates
 */
export async function logWebhookEventStart(data: {
  provider: PaymentProviderType;
  eventId: string;
  eventType: string;
  payload?: string;
}): Promise<string | null> {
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
    .onConflictDoUpdate({
      target: [webhookLogs.provider, webhookLogs.eventId],
      targetWhere: sql`${webhookLogs.eventId} IS NOT NULL`,
      set: {
        eventType: data.eventType,
        payload: data.payload,
        status: "processing",
        errorMessage: null,
        attempts: sql`COALESCE(${webhookLogs.attempts}, 0) + 1`,
        lastAttemptAt: new Date(),
      },
      setWhere: sql`${webhookLogs.status} = 'failed' OR (${webhookLogs.status} = 'processing' AND ${webhookLogs.lastAttemptAt} < NOW() - INTERVAL '5 minutes')`,
    })
    .returning({ id: webhookLogs.id });

  return log?.id ?? null;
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
      userId: data.userId || null,
      provider: data.provider,
      providerPaymentId: data.providerPaymentId,
      providerCustomerId: data.providerCustomerId,
      tierGranted: data.tierGranted ?? null,
      amount: data.amount,
      currency: data.currency,
      productName: data.productName,
      referralId: data.referralId,
      productId: data.productId,
      buyerEmail: data.email || null,
      status: "completed",
    })
    .onConflictDoNothing({
      target: [purchases.provider, purchases.providerPaymentId],
    })
    .returning({ id: purchases.id });

  if (!purchase) {
    const existing = await db.query.purchases.findFirst({
      where: and(
        eq(purchases.provider, data.provider),
        eq(purchases.providerPaymentId, data.providerPaymentId),
      ),
      columns: { id: true },
    });

    if (!existing) {
      throw new Error(
        `Purchase conflict detected but existing purchase was not found: ${data.provider}/${data.providerPaymentId}`,
      );
    }

    log.debug(
      `[db-sync] Duplicate purchase skipped for ${data.provider}/${data.providerPaymentId}`,
    );
    return existing.id;
  }

  if (isDevMode()) {
    log.debug(
      `[db-sync] Saved purchase ${purchase.id} for user ${data.userId} ` +
        `(tier: ${data.tierGranted ?? "none (digital product)"}, amount: ${data.amount}, provider: ${data.provider})`,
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
 * @param referredUserId - Buyer profile ID, when available, for self-referral protection
 */
export async function convertAffiliateReferral(
  referralId: string,
  paymentAmount: number,
  referredUserId?: string,
): Promise<void> {
  try {
    const { convertReferral } = await import("@/lib/affiliate/internal");
    const result = await convertReferral(
      referralId,
      paymentAmount,
      referredUserId,
    );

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
