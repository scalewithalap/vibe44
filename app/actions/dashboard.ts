/**
 * =============================================================================
 * DASHBOARD
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

import { formatCompactCurrency } from "@/lib/utils";

/**
 * =============================================================================
 * SHARED DASHBOARD DATA ACTIONS
 * =============================================================================
 *
 * Reusable SSR-safe data fetching functions for Dashboard and Analytics pages.
 * All functions return JSON-serializable data only.
 *
 * THIS IS THE SINGLE SOURCE OF TRUTH FOR DASHBOARD DATA FETCHING.
 * Edit these functions to customize data sources for both Dashboard and Analytics.
 *
 * SECURITY: All functions derive userId internally from supabase.auth.getUser()
 * to prevent IDOR attacks. Do NOT accept userId as a parameter.
 *
 * @see app/(protected)/dashboard/page.tsx
 * @see app/(protected)/dashboard/analytics/page.tsx
 */

import { requireUser } from "@/lib/auth/server";
import { getFormatter, getTranslations } from "next-intl/server";
import { db } from "@/lib/db/drizzle";
import { invoices, activityLogs, profiles } from "@/lib/db/schema";
import { and, eq, gte, desc, sql, count } from "drizzle-orm";
import {
  MOCK_METRICS,
  MOCK_ACTIVITY,
  MOCK_REVENUE,
  MOCK_SALES,
  USE_MOCK_DATA,
  type DashboardMetricData as MetricData,
  type DashboardChartDataPoint as ChartDataPoint,
  type DashboardRevenueData as RevenueData,
  type DashboardSaleData as SaleData,
} from "@/lib/constants/mock-data";

// =============================================================================
// DATA FETCHING FUNCTIONS
// =============================================================================

/**
 * Fetches the 4 overview metric cards.
 */
export async function getOverviewMetrics(): Promise<MetricData[]> {
  const t = await getTranslations("Dashboard.serverActions.metrics");
  const now = Date.now();
  const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now - 60 * 24 * 60 * 60 * 1000);

  try {
    const { id: userId } = await requireUser();

    // Cache the expensive 6-query aggregation for 60s per user.
    // Mutations call revalidatePath("/dashboard") which busts this cache.
    const { unstable_cache } = await import("next/cache");
    const getCachedMetrics = unstable_cache(
      async (uid: string) => {

        const [
          currentRevenue,
          previousRevenue,
          currentActivity,
          previousActivity,
          currentInvoices,
          previousInvoices,
        ] = await Promise.all([
          db
            .select({
              total: sql<number>`COALESCE(SUM(${invoices.amount}), 0)`,
            })
            .from(invoices)
            .where(
              and(
                eq(invoices.userId, uid),
                gte(invoices.createdAt, thirtyDaysAgo),
              ),
            ),
          db
            .select({
              total: sql<number>`COALESCE(SUM(${invoices.amount}), 0)`,
            })
            .from(invoices)
            .where(
              and(
                eq(invoices.userId, uid),
                gte(invoices.createdAt, sixtyDaysAgo),
                sql`${invoices.createdAt} < ${thirtyDaysAgo}`,
              ),
            ),
          db
            .select({ count: count() })
            .from(activityLogs)
            .where(
              and(
                eq(activityLogs.userId, uid),
                gte(activityLogs.createdAt, thirtyDaysAgo),
              ),
            ),
          db
            .select({ count: count() })
            .from(activityLogs)
            .where(
              and(
                eq(activityLogs.userId, uid),
                gte(activityLogs.createdAt, sixtyDaysAgo),
                sql`${activityLogs.createdAt} < ${thirtyDaysAgo}`,
              ),
            ),
          db
            .select({ count: count() })
            .from(invoices)
            .where(
              and(
                eq(invoices.userId, uid),
                gte(invoices.createdAt, thirtyDaysAgo),
              ),
            ),
          db
            .select({ count: count() })
            .from(invoices)
            .where(
              and(
                eq(invoices.userId, uid),
                gte(invoices.createdAt, sixtyDaysAgo),
                sql`${invoices.createdAt} < ${thirtyDaysAgo}`,
              ),
            ),
        ]);

        return {
          rev: Number(currentRevenue[0]?.total || 0),
          prevRev: Number(previousRevenue[0]?.total || 0),
          act: currentActivity[0]?.count || 0,
          prevAct: previousActivity[0]?.count || 0,
          inv: currentInvoices[0]?.count || 0,
          prevInv: previousInvoices[0]?.count || 0,
        };
      },
      [`dashboard-metrics`],
      { revalidate: 60, tags: [`dashboard-metrics`] },
    );

    const { rev, prevRev, act, prevAct, inv, prevInv } =
      await getCachedMetrics(userId);

    const calcTrend = (curr: number, prev: number) =>
      prev > 0 ? ((curr - prev) / prev) * 100 : curr > 0 ? 100 : 0;

    return [
      {
        title: t("revenue"),
        value: `$${rev.toLocaleString()}`,
        change: `${calcTrend(rev, prevRev).toFixed(1)}%`,
        trend: rev >= prevRev ? "up" : "down",
        icon: "DollarSign",
        chartColor: "#4F46E5",
      },
      {
        title: t("activity"),
        value: String(act),
        change: `${calcTrend(act, prevAct).toFixed(1)}%`,
        trend: act >= prevAct ? "up" : "down",
        icon: "Activity",
        chartColor: "#10B981",
      },
      {
        title: t("transactions"),
        value: String(inv),
        change: `${calcTrend(inv, prevInv).toFixed(1)}%`,
        trend: inv >= prevInv ? "up" : "down",
        icon: "CreditCard",
        chartColor: "#3B82F6",
      },
      {
        title: t("avgOrder"),
        value: `$${inv > 0 ? (rev / inv).toFixed(0) : "0"}`,
        change: `${calcTrend(inv > 0 ? rev / inv : 0, prevInv > 0 ? prevRev / prevInv : 0).toFixed(1)}%`,
        trend:
          (inv > 0 ? rev / inv : 0) >= (prevInv > 0 ? prevRev / prevInv : 0)
            ? "up"
            : "down",
        icon: "ShoppingBag",
        chartColor: "#F59E0B",
      },
    ];
  } catch {
    if (USE_MOCK_DATA) {
      return MOCK_METRICS.map((m) => ({
        ...m,
        title:
          m.title === "Revenue"
            ? t("revenue")
            : m.title === "Subscriptions"
              ? t("subscriptions") // Need to ensure this key exists or use a mapping
              : m.title === "Sales"
                ? t("sales")
                : m.title === "Active Now"
                  ? t("activeNow") // Need to verify keys
                  : m.title,
      }));
    }
    return [
      {
        title: t("revenue"),
        value: "$0",
        change: "0%",
        trend: "up",
        icon: "DollarSign",
        chartColor: "#4F46E5",
      },
      {
        title: t("activity"),
        value: "0",
        change: "0%",
        trend: "up",
        icon: "Activity",
        chartColor: "#10B981",
      },
      {
        title: t("transactions"),
        value: "0",
        change: "0%",
        trend: "up",
        icon: "CreditCard",
        chartColor: "#3B82F6",
      },
      {
        title: t("avgOrder"),
        value: "$0",
        change: "0%",
        trend: "up",
        icon: "ShoppingBag",
        chartColor: "#F59E0B",
      },
    ];
  }
}

/**
 * Fetches the recent sales/transactions table.
 */
export async function getRecentSales(): Promise<SaleData[]> {
  const t = await getTranslations("Dashboard.serverActions.sales");
  const tCommon = await getTranslations("Common");
  const format = await getFormatter();
  try {
    const { id: userId } = await requireUser();

    const profile = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, userId))
      .limit(1);
    const isAdmin = profile[0]?.role === "super-admin";

    const recentInvoices = await db
      .select({
        id: invoices.id,
        amount: invoices.amount,
        status: invoices.status,
        description: invoices.description,
        createdAt: invoices.createdAt,
        userEmail: profiles.email,
        userName: profiles.fullName,
      })
      .from(invoices)
      .leftJoin(profiles, eq(invoices.userId, profiles.id))
      .where(isAdmin ? undefined : eq(invoices.userId, userId))
      .orderBy(desc(invoices.createdAt))
      .limit(10);

    const result = recentInvoices.map((inv) => ({
      name: inv.userName || inv.userEmail?.split("@")[0] || t("unknown"),
      email: inv.userEmail || "",
      product: inv.description || tCommon("subscription"),
      amount: `${inv.amount && inv.amount > 0 ? "+" : ""}$${Math.abs(inv.amount || 0).toFixed(2)}`,
      status: (inv.status === "paid"
        ? t("status.success")
        : inv.status === "pending"
          ? t("status.processing")
          : t("status.failed")) as "Success" | "Processing" | "Failed",
      date: inv.createdAt ? format.relativeTime(inv.createdAt) : t("unknown"),
    }));

    return result.length > 0 ? result : USE_MOCK_DATA ? MOCK_SALES : [];
  } catch {
    if (USE_MOCK_DATA) {
      return MOCK_SALES.map((sale) => ({
        ...sale,
        status: (sale.status === "Success"
          ? t("status.success")
          : sale.status === "Processing"
            ? t("status.processing")
            : t("status.failed")) as "Success" | "Processing" | "Failed",
      }));
    }
    return [];
  }
}

/**
 * Fetches the weekly activity bar chart data.
 */
export async function getActivityData(): Promise<ChartDataPoint[]> {
  try {
    const { id: userId } = await requireUser();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const dailyActivity = await db
      .select({
        dayOfWeek: sql<number>`EXTRACT(DOW FROM ${activityLogs.createdAt})`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(activityLogs)
      .where(
        and(
          eq(activityLogs.userId, userId),
          gte(activityLogs.createdAt, sevenDaysAgo),
        ),
      )
      .groupBy(sql`EXTRACT(DOW FROM ${activityLogs.createdAt})`);

    const tDays = await getTranslations("Dashboard.serverActions.days");
    const dayNames = [
      tDays("sun"),
      tDays("mon"),
      tDays("tue"),
      tDays("wed"),
      tDays("thu"),
      tDays("fri"),
      tDays("sat"),
    ];
    const activityMap = new Map<number, number>();
    dailyActivity.forEach((d) => activityMap.set(d.dayOfWeek, d.count));

    const result = dayNames.map((name, index) => ({
      name,
      total: activityMap.get(index) || 0,
    }));

    const hasData = result.some((d) => d.total > 0);
    return hasData ? result : USE_MOCK_DATA ? MOCK_ACTIVITY : result;
  } catch {
    if (USE_MOCK_DATA) {
      const tDays = await getTranslations("Dashboard.serverActions.days");
      const dayMap: Record<string, string> = {
        Sun: tDays("sun"),
        Mon: tDays("mon"),
        Tue: tDays("tue"),
        Wed: tDays("wed"),
        Thu: tDays("thu"),
        Fri: tDays("fri"),
        Sat: tDays("sat"),
      };
      return MOCK_ACTIVITY.map((a) => ({
        ...a,
        name: dayMap[a.name] || a.name,
      }));
    }
    return [];
  }
}

/**
 * Fetches the revenue area chart data.
 */
export async function getRevenueData(): Promise<RevenueData> {
  try {
    const { id: userId } = await requireUser();
    const now = Date.now();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now - 60 * 24 * 60 * 60 * 1000);

    const [dailyRevenue, currentTotal, previousTotal] = await Promise.all([
      db
        .select({
          date: sql<string>`TO_CHAR(${invoices.createdAt}, 'Mon DD')`,
          total: sql<number>`COALESCE(SUM(${invoices.amount}), 0)`,
        })
        .from(invoices)
        .where(
          and(
            eq(invoices.userId, userId),
            gte(invoices.createdAt, thirtyDaysAgo),
          ),
        )
        .groupBy(sql`TO_CHAR(${invoices.createdAt}, 'Mon DD')`)
        .orderBy(sql`MIN(${invoices.createdAt})`),
      db
        .select({ total: sql<number>`COALESCE(SUM(${invoices.amount}), 0)` })
        .from(invoices)
        .where(
          and(
            eq(invoices.userId, userId),
            gte(invoices.createdAt, thirtyDaysAgo),
          ),
        ),
      db
        .select({ total: sql<number>`COALESCE(SUM(${invoices.amount}), 0)` })
        .from(invoices)
        .where(
          and(
            eq(invoices.userId, userId),
            gte(invoices.createdAt, sixtyDaysAgo),
            sql`${invoices.createdAt} < ${thirtyDaysAgo}`,
          ),
        ),
    ]);

    const curr = Number(currentTotal[0]?.total || 0);
    const prev = Number(previousTotal[0]?.total || 0);
    const change = prev > 0 ? ((curr - prev) / prev) * 100 : curr > 0 ? 100 : 0;

    if (USE_MOCK_DATA && curr === 0 && dailyRevenue.length === 0) {
      return MOCK_REVENUE;
    }

    return {
      total: formatCompactCurrency(curr),
      change: `${change.toFixed(1)}%`,
      trend: change >= 0 ? "up" : "down",
      data: dailyRevenue.map((d) => ({
        name: d.date,
        total: Number(d.total),
      })),
    };
  } catch {
    return USE_MOCK_DATA
      ? MOCK_REVENUE
      : { total: "$0", change: "0%", trend: "up", data: [] };
  }
}
