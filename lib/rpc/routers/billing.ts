/**
 * =============================================================================
 * oRPC — BILLING ROUTER
 * =============================================================================
 *
 * Subscription, checkout, portal, usage, and invoices via oRPC procedures.
 * =============================================================================
 */

import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { protectedProcedure } from "../server";
import { db } from "@/lib/db";
import { profiles, subscriptions, invoices } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getPaymentProvider, getPaymentProviderType } from "@/lib/payments";
import {
  getPriceId,
  type BillingInterval,
  config,
  getDefaultTierId,
  isDefaultTier,
  getTierZodEnum,
  isCreditsEnabled,
} from "@/lib/config";
import { getTranslations } from "next-intl/server";
import { buildSameOriginUrl } from "@/lib/security/redirects";

// -----------------------------------------------------------------------------
// SCHEMAS
// -----------------------------------------------------------------------------

const CheckoutInputSchema = z.object({
  tierId: z.enum(getTierZodEnum()),
  interval: z.enum(["month", "year", "one_time"]),
  successUrl: z.url().optional(),
  cancelUrl: z.url().optional(),
});

const PortalInputSchema = z.object({
  returnUrl: z.url().optional(),
});

const CHECKOUT_SUCCESS_PATHS = ["/checkout/success", "/dashboard"] as const;
const CHECKOUT_CANCEL_PATHS = ["/pricing"] as const;
const PORTAL_RETURN_PATHS = [
  "/dashboard/billing",
  "/dashboard/settings",
  "/dashboard/organization/settings",
] as const;

// -----------------------------------------------------------------------------
// PROCEDURES
// -----------------------------------------------------------------------------

/**
 * Get Subscription.
 */
export const getSubscription = protectedProcedure.handler(
  async ({ context }) => {
    const t = await getTranslations("Common.serverErrors");
    const [profile] = await db
      .select({
        subscriptionTier: profiles.subscriptionTier,
        subscriptionStatus: profiles.subscriptionStatus,
        customerId: profiles.customerId,
        subscriptionId: profiles.subscriptionId,
      })
      .from(profiles)
      .where(eq(profiles.id, context.user.effectiveUserId));

    if (!profile) {
      throw new ORPCError("NOT_FOUND", { message: t("profileNotFound") });
    }

    let subscription = null;
    if (profile.subscriptionId) {
      const [sub] = await db
        .select({
          id: subscriptions.id,
          userId: subscriptions.userId,
          provider: subscriptions.provider,
          providerSubscriptionId: subscriptions.providerSubscriptionId,
          providerCustomerId: subscriptions.providerCustomerId,
          status: subscriptions.status,
          priceId: subscriptions.priceId,
          currentPeriodStart: subscriptions.currentPeriodStart,
          currentPeriodEnd: subscriptions.currentPeriodEnd,
          cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
          trialStart: subscriptions.trialStart,
          trialEnd: subscriptions.trialEnd,
          createdAt: subscriptions.createdAt,
          updatedAt: subscriptions.updatedAt,
        })
        .from(subscriptions)
        .where(eq(subscriptions.providerSubscriptionId, profile.subscriptionId));
      subscription = sub || null;
    }

    return {
      tier: profile.subscriptionTier || getDefaultTierId(),
      status: profile.subscriptionStatus,
      customerId: profile.customerId,
      subscription,
    };
  },
);

/**
 * Create Checkout.
 */
export const createCheckout = protectedProcedure
  .input(CheckoutInputSchema)
  .handler(async ({ input, context }) => {
    const t = await getTranslations("Common.serverErrors");

    if (isDefaultTier(input.tierId)) {
      throw new ORPCError("BAD_REQUEST", {
        message: t("checkoutFreeTier"),
      });
    }

    const [profile] = await db
      .select({
        email: profiles.email,
        customerId: profiles.customerId,
      })
      .from(profiles)
      .where(eq(profiles.id, context.user.effectiveUserId));

    if (!profile) {
      throw new ORPCError("NOT_FOUND", { message: t("profileNotFound") });
    }

    const providerType = getPaymentProviderType();
    const priceId = getPriceId(
      input.tierId,
      input.interval as BillingInterval,
      providerType,
    );

    if (!priceId) {
      throw new ORPCError("BAD_REQUEST", {
        message: `${t("priceNotConfigured")} (${input.tierId} ${input.interval} ${providerType})`,
      });
    }

    const successUrl = buildSameOriginUrl(input.successUrl, {
      baseUrl: config.app.url,
      fallbackPath: "/dashboard?checkout=success",
      allowedPathPrefixes: CHECKOUT_SUCCESS_PATHS,
    });
    const cancelUrl = buildSameOriginUrl(input.cancelUrl, {
      baseUrl: config.app.url,
      fallbackPath: "/pricing?checkout=cancelled",
      allowedPathPrefixes: CHECKOUT_CANCEL_PATHS,
    });

    if (!successUrl || !cancelUrl) {
      throw new ORPCError("BAD_REQUEST", {
        message: t("invalidInput"),
      });
    }

    const provider = await getPaymentProvider();
    const result = await provider.createCheckoutSession({
      priceId,
      userId: context.user.effectiveUserId,
      email: profile.email || context.user.email,
      successUrl,
      cancelUrl,
      customerId: profile.customerId || undefined,
    });

    if (!result.success) {
      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: t("checkoutCreateFailed"),
      });
    }

    return {
      checkoutUrl: result.checkoutUrl,
      sessionId: result.sessionId,
    };
  });

/**
 * Create Portal.
 */
export const createPortal = protectedProcedure
  .input(PortalInputSchema)
  .handler(async ({ input, context }) => {
    const t = await getTranslations("Common.serverErrors");
    const [profile] = await db
      .select({ customerId: profiles.customerId })
      .from(profiles)
      .where(eq(profiles.id, context.user.effectiveUserId));

    if (!profile?.customerId) {
      throw new ORPCError("BAD_REQUEST", {
        message: t("noSubscription"),
      });
    }

    const provider = await getPaymentProvider();
    const returnUrl = buildSameOriginUrl(input.returnUrl, {
      baseUrl: config.app.url,
      fallbackPath: "/dashboard/settings",
      allowedPathPrefixes: PORTAL_RETURN_PATHS,
    });

    if (!returnUrl) {
      throw new ORPCError("BAD_REQUEST", {
        message: t("invalidInput"),
      });
    }

    const result = await provider.createBillingPortalSession(
      profile.customerId,
      returnUrl,
    );

    if (!result.success) {
      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: t("portalCreateFailed"),
      });
    }

    return { url: result.portalUrl };
  });

/**
 * Get Usage.
 */
export const getUsage = protectedProcedure.handler(async ({ context }) => {
  // When credits are disabled, return zeroes without querying
  if (!isCreditsEnabled()) {
    return {
      used: 0,
      tier: getDefaultTierId(),
    };
  }

  const t = await getTranslations("Common.serverErrors");

  const [profile] = await db
    .select({
      subscriptionTier: profiles.subscriptionTier,
      creditsUsed: profiles.creditsUsed,
    })
    .from(profiles)
    .where(eq(profiles.id, context.user.effectiveUserId));

  if (!profile) {
    throw new ORPCError("NOT_FOUND", { message: t("profileNotFound") });
  }

  const used = profile.creditsUsed ?? 0;
  const tier = profile.subscriptionTier || getDefaultTierId();

  return {
    used,
    tier,
  };
});

/**
 * List Invoices.
 */
export const listInvoices = protectedProcedure.handler(async ({ context }) => {
  const results = await db
    .select({
      id: invoices.id,
      userId: invoices.userId,
      invoiceNumber: invoices.invoiceNumber,
      amount: invoices.amount,
      currency: invoices.currency,
      status: invoices.status,
      providerInvoiceId: invoices.providerInvoiceId,
      providerCustomerId: invoices.providerCustomerId,
      description: invoices.description,
      lineItems: invoices.lineItems,
      billingName: invoices.billingName,
      billingEmail: invoices.billingEmail,
      billingAddress: invoices.billingAddress,
      invoiceDate: invoices.invoiceDate,
      dueDate: invoices.dueDate,
      paidAt: invoices.paidAt,
      createdAt: invoices.createdAt,
      updatedAt: invoices.updatedAt,
    })
    .from(invoices)
    .where(eq(invoices.userId, context.user.effectiveUserId))
    .orderBy(desc(invoices.createdAt));

  return results;
});

// -----------------------------------------------------------------------------
// ROUTER
// -----------------------------------------------------------------------------

/**
 * Billing Router.
 */
export const billingRouter = {
  getSubscription,
  createCheckout,
  createPortal,
  getUsage,
  listInvoices,
};
