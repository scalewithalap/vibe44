/**
 * =============================================================================
 * BILLING
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

import { captureError } from "@/lib/system/sentry";
import { log } from "@/lib/system/logger";
import { getTranslations } from "next-intl/server";
import { logActivity } from "@/lib/activity";
import { cachedQuery, CACHE_TAGS, CACHE_TTL } from "@/lib/config/cache";

/**
 * =============================================================================
 * BILLING SERVER ACTIONS
 * =============================================================================
 *
 * Server actions for payment, subscription, and billing management.
 * Uses the payment provider abstraction for multi-provider support.
 * =============================================================================
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import {
  profiles,
  subscriptions,
  purchases,
  organizations,
  invoices,
} from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { getPaymentProvider, getPaymentProviderType } from "@/lib/payments";
import { syncSubscriptionToDb } from "@/lib/payments/db-sync";
import {
  getPriceId,
  getPricingTier,
  type BillingInterval,
  config,
  getDefaultTierId,
  isDefaultTier,
  isCreditsEnabled,
  isSeatsEnabled,
} from "@/lib/config";
import {
  billingSchemas,
  type CheckoutInput,
  type CancelSubscriptionInput,
  type PortalSessionInput,
  type UpdateSeatsInput,
} from "@/lib/validations";
import { buildSameOriginUrl } from "@/lib/security/redirects";

const CHECKOUT_SUCCESS_PATHS = ["/checkout/success"] as const;
const CHECKOUT_CANCEL_PATHS = ["/pricing"] as const;
const PORTAL_RETURN_PATHS = [
  "/dashboard/billing",
  "/dashboard/organization/settings",
] as const;

function buildPortalReturnUrl(returnUrl?: string): string | null {
  const resolved = buildSameOriginUrl(returnUrl, {
    baseUrl: config.app.url,
    fallbackPath: "/dashboard/billing",
    allowedPathPrefixes: PORTAL_RETURN_PATHS,
  });

  if (!resolved) return null;

  const finalReturnUrl = new URL(resolved);
  const appOrigin = new URL(config.app.url).origin;

  if (
    finalReturnUrl.origin === appOrigin &&
    finalReturnUrl.pathname === "/dashboard/billing"
  ) {
    finalReturnUrl.searchParams.set("portal_return", "1");
  }

  return finalReturnUrl.toString();
}

// -----------------------------------------------------------------------------
// CHECKOUT
// -----------------------------------------------------------------------------

/**
 * Creates a checkout session for subscription purchase.
 * Redirects user to the payment provider's checkout page.
 */
export async function createCheckout(input: CheckoutInput) {
  const t = await getTranslations("Billing.serverActions");

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  // Validate input
  const parsed = billingSchemas.checkout.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: t("invalidInput") };
  }

  const { tierId, interval, successUrl, cancelUrl, quantity } = parsed.data;

  // Determine checkout mode: one_time → "payment", everything else → "subscription"
  const mode =
    interval === "one_time" ? ("payment" as const) : ("subscription" as const);

  // Can't checkout for free tier
  if (isDefaultTier(tierId)) {
    return { success: false, error: t("freeTierCheckoutError") };
  }

  // Block duplicate subscription — user cannot subscribe to the exact same tier + interval
  const effectiveId = await getEffectiveUserId(user.id);
  const [currentProfile] = await db
    .select({ subscriptionTier: profiles.subscriptionTier })
    .from(profiles)
    .where(eq(profiles.id, effectiveId));

  // Block checkout if user already has a lifetime purchase for this tier.
  // Lifetime access supersedes ALL intervals — no monthly/yearly/lifetime allowed.
  const lifetimeForTier = (
    await db
      .select({
        id: purchases.id,
        tierGranted: purchases.tierGranted,
        status: purchases.status,
        productId: purchases.productId,
      })
      .from(purchases)
      .where(eq(purchases.userId, effectiveId))
  ).filter(
    (p) => p.status === "completed" && !p.productId && p.tierGranted === tierId,
  );

  if (lifetimeForTier.length > 0) {
    return { success: false, error: t("alreadySubscribedError") };
  }

  if (currentProfile?.subscriptionTier === tierId) {
    // Also check the billing interval — allow upgrades (monthly→yearly, etc.)
    const [activeSub] = await db
      .select({
        periodStart: subscriptions.currentPeriodStart,
        periodEnd: subscriptions.currentPeriodEnd,
      })
      .from(subscriptions)
      .where(eq(subscriptions.userId, effectiveId))
      .orderBy(desc(subscriptions.createdAt))
      .limit(1);

    if (activeSub?.periodStart && activeSub?.periodEnd) {
      const daysInPeriod =
        (activeSub.periodEnd.getTime() - activeSub.periodStart.getTime()) /
        (1000 * 60 * 60 * 24);
      const currentInterval = daysInPeriod > 180 ? "year" : "month";
      if (currentInterval === interval) {
        return { success: false, error: t("alreadySubscribedError") };
      }
    }
  }

  // Capture checkout URL outside try-catch because redirect() throws NEXT_REDIRECT
  // which must NOT be caught by the error handler.
  let checkoutUrl: string | undefined;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Get user profile (select only needed fields)
    const [profile] = await db
      .select({
        email: profiles.email,
        customerId: profiles.customerId,
      })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile) {
      return { success: false, error: t("profileNotFound") };
    }

    // Get price ID
    const providerType = getPaymentProviderType();
    const priceId = getPriceId(
      tierId,
      interval as BillingInterval,
      providerType,
    );

    if (!priceId) {
      return {
        success: false,
        error: t("priceNotConfigured", { tier: tierId, interval }),
      };
    }

    // Build URLs
    const finalSuccessUrl = buildSameOriginUrl(successUrl, {
      baseUrl: config.app.url,
      fallbackPath: `/checkout/success?plan=${tierId}&interval=${interval}`,
      allowedPathPrefixes: CHECKOUT_SUCCESS_PATHS,
    });
    const finalCancelUrl = buildSameOriginUrl(cancelUrl, {
      baseUrl: config.app.url,
      fallbackPath: "/pricing?checkout=cancelled",
      allowedPathPrefixes: CHECKOUT_CANCEL_PATHS,
    });

    if (!finalSuccessUrl || !finalCancelUrl) {
      return { success: false, error: t("invalidInput") };
    }

    // Read referral_id cookie for affiliate tracking
    let referralId: string | undefined;
    try {
      const cookieStore = await cookies();
      referralId = cookieStore.get("referral_id")?.value;
    } catch {
      // Cookie read failure is non-critical
    }

    // Create checkout session
    const provider = await getPaymentProvider();
    const result = await provider.createCheckoutSession({
      priceId,
      userId: effectiveUserId,
      email: user.email || profile.email,
      successUrl: finalSuccessUrl,
      cancelUrl: finalCancelUrl,
      customerId: profile.customerId || undefined,
      mode,
      quantity,
      referralId,
      metadata: { tierId },
    });

    if (!result.success || !result.checkoutUrl) {
      return {
        success: false,
        error: t("checkoutCreateError"),
      };
    }

    checkoutUrl = result.checkoutUrl;
  } catch (error) {
    captureError(error, "createCheckout");
    log.error("[createCheckout] Error:", error);
    return { success: false, error: t("checkoutSessionError") };
  }

  // Redirect outside try-catch — redirect() throws NEXT_REDIRECT internally
  redirect(checkoutUrl);
}

// -----------------------------------------------------------------------------
// BILLING PORTAL
// -----------------------------------------------------------------------------

/**
 * Creates a billing portal session for subscription management.
 * Redirects user to the payment provider's portal.
 */
export async function openBillingPortal(input?: PortalSessionInput) {
  const t = await getTranslations("Billing.serverActions");

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  // Validate input
  const parsed = billingSchemas.portalSession.safeParse(input || {});
  if (!parsed.success) {
    return { success: false, error: t("invalidInput") };
  }

  const { returnUrl } = parsed.data;

  // Capture portal URL outside try-catch because redirect() throws NEXT_REDIRECT
  // which must NOT be caught by the error handler.
  let portalUrl: string | undefined;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Get user profile (select only needed fields)
    const [profile] = await db
      .select({ customerId: profiles.customerId })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile?.customerId) {
      return { success: false, error: t("noBillingAccount") };
    }

    const finalReturnUrl = buildPortalReturnUrl(returnUrl);
    if (!finalReturnUrl) {
      return { success: false, error: t("invalidInput") };
    }

    // Create portal session
    const provider = await getPaymentProvider();
    const result = await provider.createBillingPortalSession(
      profile.customerId,
      finalReturnUrl,
    );

    if (!result.success || !result.portalUrl) {
      return { success: false, error: t("portalOpenError") };
    }

    portalUrl = result.portalUrl;
  } catch (error) {
    captureError(error, "openBillingPortal");
    log.error("[openBillingPortal] Error:", error);
    return { success: false, error: t("portalError") };
  }

  // Redirect outside try-catch — redirect() throws NEXT_REDIRECT internally
  redirect(portalUrl);
}

// -----------------------------------------------------------------------------
// PROVIDER RECONCILIATION
// -----------------------------------------------------------------------------

/**
 * Pulls the current subscription from the active provider and syncs it locally.
 *
 * This closes the race where a customer returns from the provider portal before
 * the webhook delivery has completed. Webhooks remain the source of truth; this
 * action is an authenticated, user-scoped reconciliation pass.
 */
export async function syncBillingFromProvider() {
  const t = await getTranslations("Billing.serverActions");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t("unauthorized"), synced: false };
  }

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [profile] = await db
      .select({
        subscriptionId: profiles.subscriptionId,
        customerId: profiles.customerId,
      })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile) {
      return { success: false, error: t("profileNotFound"), synced: false };
    }

    if (!profile.subscriptionId) {
      return { success: true, synced: false };
    }

    const provider = await getPaymentProvider();
    const subscription = await provider.getSubscription(profile.subscriptionId);

    if (!subscription) {
      log.warn(
        `[syncBillingFromProvider] Provider returned no subscription for ${profile.subscriptionId}`,
      );
      return { success: true, synced: false };
    }

    await syncSubscriptionToDb({
      userId: effectiveUserId,
      provider: getPaymentProviderType(),
      subscriptionId: subscription.id,
      customerId: subscription.customerId || profile.customerId || "",
      status: subscription.status,
      priceId: subscription.priceId,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      trialEnd: subscription.trialEnd,
    });

    return { success: true, synced: true };
  } catch (error) {
    captureError(error, "syncBillingFromProvider");
    log.error("[syncBillingFromProvider] Error:", error);
    return {
      success: false,
      error: t("billingDataFetchError"),
      synced: false,
    };
  }
}

// -----------------------------------------------------------------------------
// CANCEL SUBSCRIPTION
// -----------------------------------------------------------------------------

/**
 * Cancels the user's subscription.
 * Can cancel immediately or at the end of the billing period.
 */
export async function cancelSubscription(input?: CancelSubscriptionInput) {
  const t = await getTranslations("Billing.serverActions");

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  // Validate input
  const parsed = billingSchemas.cancelSubscription.safeParse(input || {});
  if (!parsed.success) {
    return { success: false, error: t("invalidInput") };
  }

  const { reason, feedback, immediate } = parsed.data;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Get user profile (select only needed fields)
    const [profile] = await db
      .select({ subscriptionId: profiles.subscriptionId })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile?.subscriptionId) {
      return { success: false, error: t("noActiveSubscription") };
    }

    // Cancel subscription
    const provider = await getPaymentProvider();
    await provider.cancelSubscription(profile.subscriptionId, immediate);

    // Update local subscription record
    await db
      .update(subscriptions)
      .set({
        cancelAtPeriodEnd: !immediate,
        status: immediate ? "canceled" : "active",
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.providerSubscriptionId, profile.subscriptionId));

    // Log cancellation for audit/impersonation
    await logActivity({
      userId: user.id,
      action: "subscription_cancelled",
      description: `Cancelled subscription${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        subscriptionId: profile.subscriptionId,
        immediate,
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "subscription_cancelled",
        description: `Subscription cancelled by administrator`,
        metadata: { subscriptionId: profile.subscriptionId },
      });
    }

    // Log cancellation reason to activity_logs for churn analysis
    if (reason || feedback) {
      void logActivity({
        userId: user.id,
        action: "subscription_cancelled",
        description: `Reason: ${reason || "none"} | Feedback: ${feedback || "none"}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
        metadata: {
          reason,
          feedback,
          targetUserId: effectiveUserId,
          isImpersonating: user.id !== effectiveUserId,
        },
      });

      if (user.id !== effectiveUserId) {
        void logActivity({
          userId: effectiveUserId,
          action: "subscription_cancelled",
          description: `Subscription cancelled by administrator`,
        });
      }
    }

    // Invalidate billing and dashboard caches
    revalidateTag(CACHE_TAGS.billing, "max");
    revalidateTag(CACHE_TAGS.dashboard, "max");

    return { success: true };
  } catch (error) {
    captureError(error, "cancelSubscription");
    log.error("[cancelSubscription] Error:", error);
    return { success: false, error: t("subscriptionCancelError") };
  }
}

// -----------------------------------------------------------------------------
// GET SUBSCRIPTION STATUS
// -----------------------------------------------------------------------------

/**
 * Gets the current user's subscription status.
 */
export async function getSubscriptionStatus() {
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  try {
    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Cache subscription status — invalidated by revalidateTag(CACHE_TAGS.billing)
    const getCachedStatus = cachedQuery(
      async () => {
        const [profile] = await db
          .select({
            tier: profiles.subscriptionTier,
            status: profiles.subscriptionStatus,
            subscriptionId: profiles.subscriptionId,
            customerId: profiles.customerId,
          })
          .from(profiles)
          .where(eq(profiles.id, effectiveUserId));

        return profile || null;
      },
      ["subscription-status", effectiveUserId],
      { tags: [CACHE_TAGS.billing], revalidate: CACHE_TTL.medium },
    );

    return getCachedStatus();
  } catch (error) {
    captureError(error, "getSubscriptionStatus");
    log.error("[getSubscriptionStatus] Error:", error);
    return null;
  }
}

// -----------------------------------------------------------------------------
// GET BILLING DATA (COMPREHENSIVE)
// -----------------------------------------------------------------------------

/**
 * Fetches comprehensive billing data for the billing page.
 * Combines subscription details, usage stats, and invoice history.
 *
 * @returns Billing data including plan, usage, and invoices
 */
export async function getBillingData() {
  const t = await getTranslations("Billing.serverActions");
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t("unauthorized"), data: null };
  }

  try {
    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Fetch profile with subscription data
    const [profile] = await db
      .select({
        fullName: profiles.fullName,
        email: profiles.email,
        subscriptionTier: profiles.subscriptionTier,
        subscriptionStatus: profiles.subscriptionStatus,
        subscriptionId: profiles.subscriptionId,
        customerId: profiles.customerId,
        ...(isCreditsEnabled() ? { creditsUsed: profiles.creditsUsed } : {}),
      })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile) {
      return { success: false, error: t("profileNotFound"), data: null };
    }

    // Fetch subscription details (if exists) — primary subscription for overview card
    let subscription = null;
    if (profile.subscriptionId) {
      const [sub] = await db
        .select({
          status: subscriptions.status,
          priceId: subscriptions.priceId,
          currentPeriodEnd: subscriptions.currentPeriodEnd,
          cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
        })
        .from(subscriptions)
        .where(
          eq(subscriptions.providerSubscriptionId, profile.subscriptionId),
        );
      subscription = sub || null;
    }

    // Fetch subscriptions, purchases, and invoices in parallel (no data dependency)
    const [allSubscriptions, allPurchases, recentInvoices] = await Promise.all([
      // Fetch ALL user subscriptions for the Active Subscriptions section
      db
        .select({
          id: subscriptions.id,
          provider: subscriptions.provider,
          status: subscriptions.status,
          priceId: subscriptions.priceId,
          currentPeriodStart: subscriptions.currentPeriodStart,
          currentPeriodEnd: subscriptions.currentPeriodEnd,
          cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
          trialEnd: subscriptions.trialEnd,
          createdAt: subscriptions.createdAt,
        })
        .from(subscriptions)
        .where(eq(subscriptions.userId, effectiveUserId))
        .orderBy(desc(subscriptions.createdAt)),
      // Fetch ALL user purchases for the Purchased Products section
      db
        .select({
          id: purchases.id,
          productName: purchases.productName,
          amount: purchases.amount,
          currency: purchases.currency,
          status: purchases.status,
          purchasedAt: purchases.purchasedAt,
          provider: purchases.provider,
          tierGranted: purchases.tierGranted,
          productId: purchases.productId,
          downloadToken: purchases.downloadToken,
          downloadExpiresAt: purchases.downloadExpiresAt,
        })
        .from(purchases)
        .where(eq(purchases.userId, effectiveUserId))
        .orderBy(desc(purchases.purchasedAt)),
      // Fetch recent invoices (last 10) — sorted descending by date
      db
        .select({
          id: invoices.id,
          invoiceNumber: invoices.invoiceNumber,
          amount: invoices.amount,
          status: invoices.status,
          invoiceDate: invoices.invoiceDate,
          description: invoices.description,
        })
        .from(invoices)
        .where(eq(invoices.userId, effectiveUserId))
        .orderBy(desc(invoices.invoiceDate))
        .limit(10),
    ]);

    // Fetch all payment methods from active provider (non-blocking)
    let paymentMethodsData: Array<{
      brand: string;
      last4: string;
      expMonth: number;
      expYear: number;
    }> = [];
    if (profile.customerId) {
      try {
        const provider = await getPaymentProvider();
        paymentMethodsData =
          (await provider.getPaymentMethods?.(profile.customerId)) ?? [];
      } catch (pmError) {
        log.error("[getBillingData] getPaymentMethods error:", pmError);
        // Non-critical — continue without payment methods
      }
    }

    // Get tier config from centralized PRICING_TIERS
    let tier = profile.subscriptionTier || getDefaultTierId();

    // Detect lifetime (tier-granting) purchase: completed purchase with no productId
    // (purchases WITH productId are digital product downloads, not tier grants)
    const lifetimePurchase = allPurchases.find(
      (p) => p.status === "completed" && !p.productId,
    );

    // Authoritative tier correction: if a lifetime purchase exists, its tierGranted
    // is the definitive source of truth (set by the webhook handler at purchase time).
    // Lifetime purchases ALWAYS take priority over recurring subscriptions, even when
    // a monthly/yearly subscription record still exists on the profile.
    if (lifetimePurchase?.tierGranted) {
      tier = lifetimePurchase.tierGranted;
    }

    const tierData = getPricingTier(tier) || getPricingTier(getDefaultTierId());

    if (!tierData) {
      return { success: false, error: "Billing configuration error" };
    }

    // Determine interval — lifetime purchase ALWAYS takes priority over subscription
    let interval: BillingInterval = "month";

    if (lifetimePurchase) {
      // Lifetime purchase supersedes any recurring subscription
      interval = "one_time";
    } else if (subscription?.priceId) {
      const providerType = getPaymentProviderType();
      if (subscription.priceId === getPriceId(tier, "year", providerType)) {
        interval = "year";
      } else if (
        subscription.priceId === getPriceId(tier, "one_time", providerType)
      ) {
        interval = "one_time";
      }
    }

    // Format price from cents based on the detected interval
    let priceInCents = tierData.monthlyPriceInCents;
    if (interval === "year") {
      priceInCents = tierData.yearlyPriceInCents;
    } else if (interval === "one_time") {
      priceInCents = tierData.lifetimePriceInCents || 0;
    }

    const priceDisplay =
      priceInCents === 0 ? "$0" : `$${(priceInCents / 100).toFixed(0)}`;

    // Get limits from tier configuration
    const apiLimit = tierData.limits?.apiRequestsPerDay || 100;
    const storageLimitMB = tierData.limits?.storageMB || 1024;
    const storageLimitGB = Math.round(storageLimitMB / 1024);
    const projectsLimit = tierData.limits?.projects || 1;
    const teamMembersLimit = tierData.limits?.teamMembers || 1;

    // Serialize data for client hydration
    const billingData = {
      currentPlan: tierData.name,
      price: priceDisplay,
      interval,
      status: profile.subscriptionStatus || "active",
      tierId: tierData.id,
      nextBillingDate: subscription?.currentPeriodEnd
        ? new Date(subscription.currentPeriodEnd).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : null,
      cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd || false,
      hasActiveSubscription: !!profile.subscriptionId,
      usage: isCreditsEnabled()
        ? {
            apiCalls: {
              current:
                ((profile as Record<string, unknown>).creditsUsed as number) ||
                0,
              limit: apiLimit,
            },
            storage: {
              current: Math.round(
                (((profile as Record<string, unknown>).creditsUsed as number) ||
                  0) / 100,
              ),
              limit: storageLimitGB,
              unit: "GB",
            },
            projects: { current: 0, limit: projectsLimit },
            teamMembers: { current: 1, limit: teamMembersLimit },
          }
        : {
            apiCalls: { current: 0, limit: null },
            storage: { current: 0, limit: null, unit: "GB" },
            projects: { current: 0, limit: null },
            teamMembers: { current: 0, limit: null },
          },
      invoices: recentInvoices.map((inv) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        date: inv.invoiceDate
          ? new Date(inv.invoiceDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "",
        amount: `$${((inv.amount || 0) / 100).toFixed(2)}`,
        description: inv.description || null,
        status:
          inv.status === "paid"
            ? "Paid"
            : inv.status === "void"
              ? "Failed"
              : "Pending",
      })),
      subscriptions: (() => {
        // When a lifetime purchase exists, it is the authoritative plan.
        // Show ONLY the lifetime synthetic entry — recurring subs for the
        // same tier are superseded and should not appear.
        if (lifetimePurchase) {
          const providerType = getPaymentProviderType();
          const lifetimePriceId =
            getPriceId(
              lifetimePurchase.tierGranted ?? getDefaultTierId(),
              "one_time",
              providerType,
            ) || "";
          return [
            {
              id: lifetimePurchase.id,
              provider: lifetimePurchase.provider,
              status: "active",
              priceId: lifetimePriceId,
              currentPeriodStart: lifetimePurchase.purchasedAt
                ? new Date(lifetimePurchase.purchasedAt).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    },
                  )
                : null,
              currentPeriodEnd: "Lifetime",
              cancelAtPeriodEnd: false,
              trialEnd: null,
              createdAt: lifetimePurchase.purchasedAt
                ? new Date(lifetimePurchase.purchasedAt).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    },
                  )
                : "",
            },
          ];
        }

        const mappedSubs = allSubscriptions.map((sub) => ({
          id: sub.id,
          provider: sub.provider,
          status: sub.status,
          priceId: sub.priceId,
          currentPeriodStart: sub.currentPeriodStart
            ? new Date(sub.currentPeriodStart).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : null,
          currentPeriodEnd: sub.currentPeriodEnd
            ? new Date(sub.currentPeriodEnd).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : null,
          cancelAtPeriodEnd: sub.cancelAtPeriodEnd ?? false,
          trialEnd: sub.trialEnd
            ? new Date(sub.trialEnd).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : null,
          createdAt: sub.createdAt
            ? new Date(sub.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "",
        }));

        // Sort by createdAt descending to get the latest subscription
        mappedSubs.sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
        });

        return mappedSubs.slice(0, 1);
      })(),
      // Only show digital product purchases (with productId), NOT tier-granting purchases
      purchases: allPurchases
        .filter((p) => p.productId !== null)
        .map((p) => ({
          id: p.id,
          productName: p.productName || null,
          amount: `$${((p.amount || 0) / 100).toFixed(2)}`,
          currency: p.currency,
          status: p.status,
          purchasedAt: p.purchasedAt
            ? new Date(p.purchasedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "",
          provider: p.provider,
          tierGranted: p.tierGranted,
          productId: p.productId || null,
          downloadToken: p.downloadToken || null,
          isExpired: p.downloadExpiresAt
            ? new Date() > new Date(p.downloadExpiresAt)
            : false,
        })),
      paymentMethods: paymentMethodsData,
      provider: getPaymentProviderType(),
      user: {
        name: profile.fullName || "User",
        email: profile.email,
      },
    };

    return { success: true, data: billingData };
  } catch (error) {
    captureError(error, "getBillingData");
    log.error("[getBillingData] Error:", error);
    return {
      success: false,
      error: t("billingDataFetchError"),
      data: null,
    };
  }
}

// -----------------------------------------------------------------------------
// SEAT-BASED BILLING
// -----------------------------------------------------------------------------

/**
 * Updates the seat count for an organization's subscription.
 * Adjusts the billing quantity and updates the local seat count.
 */
export async function updateSeats(input: UpdateSeatsInput) {
  const t = await getTranslations("Billing.serverActions");

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t("unauthorized") };
  }

  // Feature gate — seat billing requires organizations to be enabled
  if (!isSeatsEnabled()) {
    return { success: false, error: t("featureDisabled") };
  }

  // Validate input
  const parsed = billingSchemas.updateSeats.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: t("invalidInput") };
  }

  const { organizationId, newSeatCount } = parsed.data;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Get org + verify ownership
    const [org] = await db
      .select({
        ownerId: organizations.ownerId,
        seatPriceId: organizations.seatPriceId,
        seatCount: organizations.seatCount,
      })
      .from(organizations)
      .where(eq(organizations.id, organizationId));

    if (!org) {
      return { success: false, error: t("orgNotFound") };
    }

    // Verify ownership (or admin status implicit via effectiveUserId)
    if (org.ownerId !== effectiveUserId) {
      return {
        success: false,
        error: t("onlyOwnerManageSeats"),
      };
    }

    // Get subscription ID from profile
    const [profile] = await db
      .select({ subscriptionId: profiles.subscriptionId })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId));

    if (!profile?.subscriptionId) {
      return { success: false, error: t("noActiveSubscription") };
    }

    // Update seat count via payment provider
    const provider = await getPaymentProvider();
    if (provider.updateSeatCount) {
      await provider.updateSeatCount({
        subscriptionId: profile.subscriptionId,
        newQuantity: newSeatCount,
        prorate: true,
      });
    }

    // Update local seat count
    const { updateOrgSeatCount } = await import("@/lib/payments/db-sync");
    await updateOrgSeatCount(organizationId, newSeatCount);

    await logActivity({
      userId: user.id,
      action: "subscription_updated",
      description: `Updated seats to ${newSeatCount}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        orgId: organizationId,
        newSeatCount,
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "subscription_updated",
        description: `Seat count updated by administrator to ${newSeatCount}`,
        metadata: { orgId: organizationId, newSeatCount },
      });
    }

    revalidatePath("/dashboard/billing");
    revalidatePath("/dashboard/organization");
    revalidateTag(CACHE_TAGS.billing, "max");
    revalidateTag(CACHE_TAGS.organizations, "max");

    return { success: true, seatCount: newSeatCount };
  } catch (error) {
    captureError(error, "updateSeats");
    log.error("[updateSeats] Error:", error);
    return { success: false, error: t("seatUpdateError") };
  }
}
