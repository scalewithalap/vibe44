/**
 * =============================================================================
 * BILLING
 * =============================================================================
 *
 * Server Action.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use server";

import { captureError } from "@/lib/system/sentry";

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
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles, subscriptions, organizations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getPaymentProvider, getPaymentProviderType } from "@/lib/payments";
import {
  getPriceId,
  getPricingTier,
  type PricingTierId,
  type BillingInterval,
} from "@/lib/config";
import {
  billingSchemas,
  type CheckoutInput,
  type CancelSubscriptionInput,
  type PortalSessionInput,
  type UpdateSeatsInput,
} from "@/lib/validations";

// -----------------------------------------------------------------------------
// CHECKOUT
// -----------------------------------------------------------------------------

/**
 * Creates a checkout session for subscription purchase.
 * Redirects user to the payment provider's checkout page.
 */
export async function createCheckout(input: CheckoutInput) {
  // Validate input
  const parsed = billingSchemas.checkout.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const { tierId, interval, successUrl, cancelUrl, quantity } = parsed.data;

  // Determine checkout mode: one_time → "payment", everything else → "subscription"
  const mode =
    interval === "one_time" ? ("payment" as const) : ("subscription" as const);

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  // Can't checkout for free tier
  if (tierId === "free") {
    return { success: false, error: "Cannot create checkout for free tier" };
  }

  try {
    // Get user profile (select only needed fields)
    const [profile] = await db
      .select({
        email: profiles.email,
        customerId: profiles.customerId,
      })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile) {
      return { success: false, error: "Profile not found" };
    }

    // Get price ID
    const providerType = getPaymentProviderType();
    const priceId = getPriceId(
      tierId as PricingTierId,
      interval as BillingInterval,
      providerType,
    );

    if (!priceId) {
      return {
        success: false,
        error: `Price not configured for ${tierId} ${interval}`,
      };
    }

    // Build URLs
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
    const finalSuccessUrl =
      successUrl || `${baseUrl}/checkout/success?plan=${tierId}`;
    const finalCancelUrl = cancelUrl || `${baseUrl}/pricing?checkout=cancelled`;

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
      userId: user.id,
      email: user.email || profile.email,
      successUrl: finalSuccessUrl,
      cancelUrl: finalCancelUrl,
      customerId: profile.customerId || undefined,
      mode,
      quantity,
      referralId,
    });

    if (!result.success || !result.checkoutUrl) {
      return {
        success: false,
        error: result.error || "Failed to create checkout",
      };
    }

    // Redirect to checkout
    redirect(result.checkoutUrl);
  } catch (error) {
    captureError(error, "createCheckout");
    console.error("[createCheckout] Error:", error);
    return { success: false, error: "Failed to create checkout session" };
  }
}

// -----------------------------------------------------------------------------
// BILLING PORTAL
// -----------------------------------------------------------------------------

/**
 * Creates a billing portal session for subscription management.
 * Redirects user to the payment provider's portal.
 */
export async function openBillingPortal(input?: PortalSessionInput) {
  // Validate input
  const parsed = billingSchemas.portalSession.safeParse(input || {});
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const { returnUrl } = parsed.data;

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Get user profile (select only needed fields)
    const [profile] = await db
      .select({ customerId: profiles.customerId })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile?.customerId) {
      return { success: false, error: "No billing account found" };
    }

    // Build return URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
    const finalReturnUrl = returnUrl || `${baseUrl}/billing`;

    // Create portal session
    const provider = await getPaymentProvider();
    const result = await provider.createBillingPortalSession(
      profile.customerId,
      finalReturnUrl,
    );

    if (!result.success || !result.portalUrl) {
      return { success: false, error: result.error || "Failed to open portal" };
    }

    // Redirect to portal
    redirect(result.portalUrl);
  } catch (error) {
    captureError(error, "openBillingPortal");
    console.error("[openBillingPortal] Error:", error);
    return { success: false, error: "Failed to open billing portal" };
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
  // Validate input
  const parsed = billingSchemas.cancelSubscription.safeParse(input || {});
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const { reason, feedback, immediate } = parsed.data;

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Get user profile (select only needed fields)
    const [profile] = await db
      .select({ subscriptionId: profiles.subscriptionId })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile?.subscriptionId) {
      return { success: false, error: "No active subscription found" };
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

    // Log cancellation reason (optional - could store in activity_logs)
    if (reason || feedback) {
      console.log(`[Cancel] User ${user.id}: ${reason} - ${feedback}`);
    }

    return { success: true };
  } catch (error) {
    captureError(error, "cancelSubscription");
    console.error("[cancelSubscription] Error:", error);
    return { success: false, error: "Failed to cancel subscription" };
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
    const [profile] = await db
      .select({
        tier: profiles.subscriptionTier,
        status: profiles.subscriptionStatus,
        subscriptionId: profiles.subscriptionId,
        customerId: profiles.customerId,
      })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    return profile || null;
  } catch (error) {
    captureError(error, "getSubscriptionStatus");
    console.error("[getSubscriptionStatus] Error:", error);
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
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized", data: null };
  }

  try {
    // Fetch profile with subscription data
    const [profile] = await db
      .select({
        fullName: profiles.fullName,
        email: profiles.email,
        subscriptionTier: profiles.subscriptionTier,
        subscriptionStatus: profiles.subscriptionStatus,
        subscriptionId: profiles.subscriptionId,
        customerId: profiles.customerId,
        creditsUsed: profiles.creditsUsed,
      })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile) {
      return { success: false, error: "Profile not found", data: null };
    }

    // Fetch subscription details (if exists)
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

    // Fetch recent invoices (last 10)
    const { invoices: invoiceTable } = await import("@/lib/db/schema");
    const recentInvoices = await db
      .select({
        id: invoiceTable.id,
        invoiceNumber: invoiceTable.invoiceNumber,
        amount: invoiceTable.amount,
        status: invoiceTable.status,
        invoiceDate: invoiceTable.invoiceDate,
        description: invoiceTable.description,
      })
      .from(invoiceTable)
      .where(eq(invoiceTable.userId, user.id))
      .orderBy(invoiceTable.invoiceDate)
      .limit(10);

    // Get tier config from centralized PRICING_TIERS
    const tier = (profile.subscriptionTier || "free") as PricingTierId;
    const tierData = getPricingTier(tier) || getPricingTier("free");

    // Format price from cents
    const priceInCents = tierData.monthlyPriceInCents;
    const priceDisplay =
      priceInCents === 0 ? "$0" : `$${(priceInCents / 100).toFixed(0)}`;

    // Get limits from tier configuration
    const apiLimit = tierData.limits?.apiRequestsPerDay || 100;
    const storageLimitMB = tierData.limits?.storageMB || 1024;
    const storageLimitGB = Math.round(storageLimitMB / 1024);

    // Serialize data for client hydration
    const billingData = {
      currentPlan: tierData.name,
      price: priceDisplay,
      interval: "month",
      status: profile.subscriptionStatus || "active",
      nextBillingDate: subscription?.currentPeriodEnd
        ? new Date(subscription.currentPeriodEnd).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : null,
      cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd || false,
      hasActiveSubscription: !!profile.subscriptionId,
      usage: {
        apiCalls: {
          current: profile.creditsUsed || 0,
          limit: apiLimit,
        },
        storage: {
          current: Math.round((profile.creditsUsed || 0) / 100), // Simulated storage
          limit: storageLimitGB,
          unit: "GB",
        },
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
        status:
          inv.status === "paid"
            ? "Paid"
            : inv.status === "void"
              ? "Failed"
              : "Pending",
      })),
      user: {
        name: profile.fullName || "User",
        email: profile.email,
      },
    };

    return { success: true, data: billingData };
  } catch (error) {
    captureError(error, "getBillingData");
    console.error("[getBillingData] Error:", error);
    return {
      success: false,
      error: "Failed to fetch billing data",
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
  // Validate input
  const parsed = billingSchemas.updateSeats.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const { organizationId, newSeatCount } = parsed.data;

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  try {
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
      return { success: false, error: "Organization not found" };
    }

    if (org.ownerId !== user.id) {
      return {
        success: false,
        error: "Only the organization owner can manage seats",
      };
    }

    // Get subscription ID from profile
    const [profile] = await db
      .select({ subscriptionId: profiles.subscriptionId })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    if (!profile?.subscriptionId) {
      return { success: false, error: "No active subscription found" };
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

    return { success: true, seatCount: newSeatCount };
  } catch (error) {
    captureError(error, "updateSeats");
    console.error("[updateSeats] Error:", error);
    return { success: false, error: "Failed to update seats" };
  }
}
