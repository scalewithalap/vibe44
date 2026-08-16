"use server";

/**
 * Admin — Transaction Management
 * Server actions for viewing all platform transactions (subscriptions + purchases).
 *
 * Unifies the `subscriptions` and `purchases` tables into a single
 * `AdminTransaction[]` view for the super-admin transactions page.
 */

import { getTranslations } from "next-intl/server";
import type { ActionResult } from "@/lib/types/action-result";
import { requireAdmin } from "./_shared";
import { db } from "@/lib/db";
import {
  subscriptions,
  purchases,
  profiles,
  invoices,
} from "@/lib/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import {
  PRICING_TIERS,
  getPricingTier,
  type PricingTierConfig,
} from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Unified admin transaction record.
 * Merges subscription payments and one-time purchases into a single shape.
 */
export interface AdminTransaction {
  id: string;
  type: "subscription" | "product_purchase";
  status: string;
  customerName: string | null;
  customerEmail: string;
  amount: number;
  currency: string;
  date: Date | null;
  provider: string;
  productName: string | null;
}

/**
 * Aggregate stats for the admin transactions dashboard.
 */
export interface AdminTransactionStats {
  totalTransactions: number;
  paidCompleted: number;
  failedRefunded: number;
  subscriptionCount: number;
  purchaseCount: number;
}

// =============================================================================
// HELPERS — PRODUCT NAME RESOLUTION
// =============================================================================

/**
 * Lazily-initialized reverse lookup: priceId → { tierName, interval }.
 * Built once from PRICING_TIERS for O(1) lookups.
 */
let _priceIdToProductMap: Map<string, string> | null = null;

function getPriceIdToProductMap(): Map<string, string> {
  if (_priceIdToProductMap) return _priceIdToProductMap;

  const map = new Map<string, string>();

  for (const [, tierConfig] of Object.entries(PRICING_TIERS)) {
    const name = tierConfig.name;

    // Build entries for every provider × interval combination
    const providerEntries: Array<{
      ids: (string | undefined)[];
      interval: string;
    }> = [
      {
        ids: [
          tierConfig.stripe?.monthlyPriceId,
          tierConfig.polar?.monthlyProductId,
          tierConfig.lemonSqueezy?.monthlyVariantId,
          tierConfig.dodo?.monthlyProductId,
          tierConfig.creem?.monthlyProductId,
        ],
        interval: "monthly",
      },
      {
        ids: [
          tierConfig.stripe?.yearlyPriceId,
          tierConfig.polar?.yearlyProductId,
          tierConfig.lemonSqueezy?.yearlyVariantId,
          tierConfig.dodo?.yearlyProductId,
          tierConfig.creem?.yearlyProductId,
        ],
        interval: "yearly",
      },
      {
        ids: [
          tierConfig.stripe?.lifetimePriceId,
          tierConfig.polar?.lifetimeProductId,
          tierConfig.lemonSqueezy?.lifetimeVariantId,
          tierConfig.dodo?.lifetimeProductId,
          tierConfig.creem?.lifetimeProductId,
        ],
        interval: "lifetime",
      },
    ];

    for (const entry of providerEntries) {
      for (const id of entry.ids) {
        if (id) {
          map.set(id, `${name}/${entry.interval}`);
        }
      }
    }
  }

  _priceIdToProductMap = map;
  return map;
}

/**
 * Resolves a subscription priceId to a human-readable product name.
 * Example: "price_xxx" → "Starter Tier/monthly"
 */
function resolveSubscriptionProductName(priceId: string | null): string | null {
  if (!priceId) return null;
  return getPriceIdToProductMap().get(priceId) ?? null;
}

/**
 * Resolves a purchase to a human-readable product name.
 * Uses tierGranted for lifetime tier purchases, or the stored productName for digital products.
 */
function resolvePurchaseProductName(
  tierGranted: string | null,
  productName: string | null,
  productId: string | null,
): string | null {
  // Digital product purchase — use stored product name directly
  if (productId && productName) {
    return productName;
  }

  // Tier-granting lifetime purchase — resolve from pricing config
  if (tierGranted) {
    const tier: PricingTierConfig | undefined = getPricingTier(tierGranted);
    if (tier) {
      return `${tier.name}/lifetime`;
    }
    // Fallback: capitalize the tier ID
    return `${tierGranted}/lifetime`;
  }

  // Fallback to stored productName
  return productName;
}

// =============================================================================
// SUBSCRIPTION STATUS → TRANSACTION STATUS MAPPING
// =============================================================================

/** Active-like subscription statuses that represent "paid" state */
const PAID_SUBSCRIPTION_STATUSES = new Set([
  "active",
  "trialing",
  "paused",
]);

/** Failed/problematic subscription statuses */
const FAILED_SUBSCRIPTION_STATUSES = new Set([
  "past_due",
  "unpaid",
  "incomplete",
  "incomplete_expired",
]);

// =============================================================================
// GET ADMIN TRANSACTIONS
// =============================================================================

/**
 * Fetches all platform transactions (subscriptions + purchases) for admin view.
 *
 * For subscriptions, joins with the `invoices` table (via userId) to get
 * the actual paid amount from the most recent invoice for that user.
 *
 * For purchases, uses the stored `amount` column directly.
 */
export async function getAdminTransactionsAction(options?: {
  status?: string;
  type?: "subscription" | "product_purchase";
  limit?: number;
  offset?: number;
}): Promise<
  ActionResult<{ transactions: AdminTransaction[]; total: number }>
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return { success: false, error: adminCheck.error };
    }

    const pageSize = Math.min(Math.max(1, options?.limit ?? 50), 200);
    const skip = Math.max(0, options?.offset ?? 0);
    const statusFilter = options?.status;
    const typeFilter = options?.type;

    const results: AdminTransaction[] = [];

    // -----------------------------------------------------------------------
    // QUERY 1: Subscriptions (joined with profiles + latest invoice amount)
    // -----------------------------------------------------------------------
    if (!typeFilter || typeFilter === "subscription") {
      // Subquery: latest invoice per user for amount resolution
      const latestInvoiceSq = db
        .select({
          userId: invoices.userId,
          amount: invoices.amount,
          currency: invoices.currency,
        })
        .from(invoices)
        .where(eq(invoices.status, "paid"))
        .orderBy(desc(invoices.invoiceDate))
        .as("latest_invoice");

      const subRows = await db
        .select({
          id: subscriptions.id,
          status: subscriptions.status,
          priceId: subscriptions.priceId,
          provider: subscriptions.provider,
          createdAt: subscriptions.createdAt,
          customerName: profiles.fullName,
          customerEmail: profiles.email,
          invoiceAmount: latestInvoiceSq.amount,
          invoiceCurrency: latestInvoiceSq.currency,
          userId: subscriptions.userId,
        })
        .from(subscriptions)
        .innerJoin(profiles, eq(subscriptions.userId, profiles.id))
        .leftJoin(
          latestInvoiceSq,
          eq(subscriptions.userId, latestInvoiceSq.userId),
        )
        .orderBy(desc(subscriptions.createdAt));

      // Deduplicate: the LEFT JOIN may produce multiple rows per subscription
      // when a user has multiple invoices. We only want the first (latest) match.
      const seenSubIds = new Set<string>();

      for (const row of subRows) {
        if (seenSubIds.has(row.id)) continue;
        seenSubIds.add(row.id);

        // Apply status filter
        if (statusFilter) {
          if (statusFilter === "paid" && !PAID_SUBSCRIPTION_STATUSES.has(row.status)) continue;
          if (statusFilter === "failed" && !FAILED_SUBSCRIPTION_STATUSES.has(row.status)) continue;
          if (statusFilter === "canceled" && row.status !== "canceled") continue;
          if (
            statusFilter !== "paid" &&
            statusFilter !== "failed" &&
            statusFilter !== "canceled" &&
            row.status !== statusFilter
          ) continue;
        }

        const productName = resolveSubscriptionProductName(row.priceId);

        results.push({
          id: row.id,
          type: "subscription",
          status: row.status,
          customerName: row.customerName,
          customerEmail: row.customerEmail,
          amount: row.invoiceAmount ?? 0,
          currency: row.invoiceCurrency ?? "usd",
          date: row.createdAt,
          provider: row.provider,
          productName,
        });
      }
    }

    // -----------------------------------------------------------------------
    // QUERY 2: Purchases (joined with profiles)
    // -----------------------------------------------------------------------
    if (!typeFilter || typeFilter === "product_purchase") {
      const purchaseRows = await db
        .select({
          id: purchases.id,
          status: purchases.status,
          amount: purchases.amount,
          currency: purchases.currency,
          productName: purchases.productName,
          tierGranted: purchases.tierGranted,
          productId: purchases.productId,
          provider: purchases.provider,
          purchasedAt: purchases.purchasedAt,
          customerName: profiles.fullName,
          customerEmail: profiles.email,
          buyerEmail: purchases.buyerEmail,
        })
        .from(purchases)
        .leftJoin(profiles, eq(purchases.userId, profiles.id))
        .orderBy(desc(purchases.purchasedAt));

      for (const row of purchaseRows) {
        // Apply status filter
        if (statusFilter) {
          if (statusFilter === "paid" && row.status !== "completed") continue;
          if (statusFilter === "failed" && row.status !== "refunded") continue;
          if (statusFilter === "completed" && row.status !== "completed") continue;
          if (statusFilter === "refunded" && row.status !== "refunded") continue;
          if (
            statusFilter !== "paid" &&
            statusFilter !== "failed" &&
            statusFilter !== "completed" &&
            statusFilter !== "refunded" &&
            row.status !== statusFilter
          ) continue;
        }

        const productName = resolvePurchaseProductName(
          row.tierGranted,
          row.productName,
          row.productId,
        );

        results.push({
          id: row.id,
          type: "product_purchase",
          status: row.status,
          customerName: row.customerName,
          // Fallback to buyerEmail for guest purchases with no linked profile
          customerEmail: row.customerEmail ?? row.buyerEmail ?? "unknown",
          amount: row.amount,
          currency: row.currency,
          date: row.purchasedAt,
          provider: row.provider,
          productName,
        });
      }
    }

    // -----------------------------------------------------------------------
    // SORT + PAGINATE
    // -----------------------------------------------------------------------

    // Sort merged results by date descending
    results.sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateB - dateA;
    });

    const total = results.length;
    const paginated = results.slice(skip, skip + pageSize);

    return { success: true, data: { transactions: paginated, total } };
  } catch (error) {
    captureError(error, "getAdminTransactionsAction");
    log.error("[getAdminTransactionsAction] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchTransactionsError") };
  }
}

// =============================================================================
// GET ADMIN TRANSACTION STATS
// =============================================================================

/**
 * Returns aggregate statistics for the admin transactions dashboard.
 *
 * Uses raw SQL aggregation to count subscriptions and purchases in a
 * single database roundtrip.
 */
export async function getAdminTransactionStatsAction(): Promise<
  ActionResult<AdminTransactionStats>
> {
  try {
    const adminCheck = await requireAdmin();
    if (!adminCheck.success) {
      return { success: false, error: adminCheck.error };
    }

    const [statsResult] = await db.execute<{
      subscription_count: number;
      sub_paid: number;
      sub_failed: number;
      purchase_count: number;
      purchase_completed: number;
      purchase_refunded: number;
    }>(sql`
      SELECT
        (SELECT count(*)::int FROM ${subscriptions}) as subscription_count,
        (SELECT count(*)::int FROM ${subscriptions}
         WHERE ${subscriptions.status} IN ('active', 'trialing', 'paused')) as sub_paid,
        (SELECT count(*)::int FROM ${subscriptions}
         WHERE ${subscriptions.status} IN ('past_due', 'unpaid', 'canceled', 'incomplete', 'incomplete_expired')) as sub_failed,
        (SELECT count(*)::int FROM ${purchases}) as purchase_count,
        (SELECT count(*)::int FROM ${purchases}
         WHERE ${purchases.status} = 'completed') as purchase_completed,
        (SELECT count(*)::int FROM ${purchases}
         WHERE ${purchases.status} = 'refunded') as purchase_refunded
    `);

    const subCount = statsResult?.subscription_count ?? 0;
    const subPaid = statsResult?.sub_paid ?? 0;
    const subFailed = statsResult?.sub_failed ?? 0;
    const purchaseCount = statsResult?.purchase_count ?? 0;
    const purchaseCompleted = statsResult?.purchase_completed ?? 0;
    const purchaseRefunded = statsResult?.purchase_refunded ?? 0;

    return {
      success: true,
      data: {
        totalTransactions: subCount + purchaseCount,
        paidCompleted: subPaid + purchaseCompleted,
        failedRefunded: subFailed + purchaseRefunded,
        subscriptionCount: subCount,
        purchaseCount: purchaseCount,
      },
    };
  } catch (error) {
    captureError(error, "getAdminTransactionStatsAction");
    log.error("[getAdminTransactionStatsAction] Error:", error);
    const t = await getTranslations("SuperAdmin.serverActions");
    return { success: false, error: t("fetchTransactionStatsError") };
  }
}
