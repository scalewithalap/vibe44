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
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.id, profile.subscriptionId));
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
      .select()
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

    const baseUrl = config.app.url;
    const successUrl =
      input.successUrl || `${baseUrl}/dashboard?checkout=success`;
    const cancelUrl =
      input.cancelUrl || `${baseUrl}/pricing?checkout=cancelled`;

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
    const result = await provider.createBillingPortalSession(
      profile.customerId,
      input.returnUrl || `${config.app.url}/dashboard/settings`,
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
    .select()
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
