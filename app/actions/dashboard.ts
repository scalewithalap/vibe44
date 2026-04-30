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
import { cachedQuery, CACHE_TAGS, CACHE_TTL } from "@/lib/config/cache";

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
 * MOCK DATA STRATEGY: Mock data is used as a graceful fallback when:
 * 1. The database is empty (new deployment / demo)
 * 2. A query fails (transient error)
 *
 * Fallback logic is consolidated in `withFallback()` below to keep
 * each data-fetching function focused on its core concern.
 *
 * @see app/(protected)/dashboard/page.tsx
 * @see app/(protected)/dashboard/analytics/page.tsx
 */

import { requireUser } from "@/lib/auth/server";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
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
// MOCK DATA PROVIDER
// =============================================================================

/**
 * Returns mock data when `USE_MOCK_DATA` is enabled, otherwise `null`.
 * Centralises the fallback decision so callers don't need inline
 * `if (USE_MOCK_DATA)` checks.
 */
function mockFallback<T>(mockData: T): T | null {
  return USE_MOCK_DATA ? mockData : null;
}

/**
 * Wraps an async data-fetching function with a try/catch that falls back
 * to `fallbackValue` on error (or when mock data is enabled).
 */
async function withFallback<T>(
  fetcher: () => Promise<T>,
  fallbackValue: T,
): Promise<T> {
  try {
    return await fetcher();
  } catch {
    return mockFallback(fallbackValue) ?? fallbackValue;
  }
}

// =============================================================================
// DATA FETCHING FUNCTIONS
// =============================================================================

/**
 * Fetches the 4 overview metric cards.
 */
export async function getOverviewMetrics(): Promise<MetricData[]> {
  const t = await getTranslations("Dashboard.serverActions.metrics");

  const emptyMetrics: MetricData[] = [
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

  const translatedMock = MOCK_METRICS.map((m) => ({
    ...m,
    title:
      m.title === "Revenue"
        ? t("revenue")
        : m.title === "Subscriptions"
          ? t("subscriptions")
          : m.title === "Sales"
            ? t("sales")
            : m.title === "Active Now"
              ? t("activeNow")
              : m.title,
  }));

  return withFallback(
    async () => {
      const { id: realUserId } = await requireUser();
      const userId = await getEffectiveUserId(realUserId);

      // Cache the expensive 6-query aggregation for 60s per user.
      // When cache is disabled (dev mode), runs fresh every request.
      const getCachedMetrics = cachedQuery(
        async () => {
          // Compute date boundaries inside the cache callback to avoid
          // stale closures when the cache TTL exceeds the useful period.
          const cacheNow = Date.now();
          const thirtyDaysAgo = new Date(cacheNow - 30 * 24 * 60 * 60 * 1000);
          const sixtyDaysAgo = new Date(cacheNow - 60 * 24 * 60 * 60 * 1000);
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
                  eq(invoices.userId, userId),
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
                  eq(invoices.userId, userId),
                  gte(invoices.createdAt, sixtyDaysAgo),
                  sql`${invoices.createdAt} < ${thirtyDaysAgo}`,
                ),
              ),
            db
              .select({ count: count() })
              .from(activityLogs)
              .where(
                and(
                  eq(activityLogs.userId, userId),
                  gte(activityLogs.createdAt, thirtyDaysAgo),
                ),
              ),
            db
              .select({ count: count() })
              .from(activityLogs)
              .where(
                and(
                  eq(activityLogs.userId, userId),
                  gte(activityLogs.createdAt, sixtyDaysAgo),
                  sql`${activityLogs.createdAt} < ${thirtyDaysAgo}`,
                ),
              ),
            db
              .select({ count: count() })
              .from(invoices)
              .where(
                and(
                  eq(invoices.userId, userId),
                  gte(invoices.createdAt, thirtyDaysAgo),
                ),
              ),
            db
              .select({ count: count() })
              .from(invoices)
              .where(
                and(
                  eq(invoices.userId, userId),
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
        [`dashboard-metrics`, userId],
        { tags: [CACHE_TAGS.dashboard], revalidate: CACHE_TTL.short },
      );

      const { rev, prevRev, act, prevAct, inv, prevInv } =
        await getCachedMetrics();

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
    },
    mockFallback(translatedMock) ?? emptyMetrics,
  );
}

/**
 * Fetches the recent sales/transactions table.
 */
export async function getRecentSales(): Promise<SaleData[]> {
  const t = await getTranslations("Dashboard.serverActions.sales");
  const tCommon = await getTranslations("Common");
  const format = await getFormatter();

  const translatedMock = MOCK_SALES.map((sale) => ({
    ...sale,
    status: (sale.status === "Success"
      ? t("status.success")
      : sale.status === "Processing"
        ? t("status.processing")
        : t("status.failed")) as "Success" | "Processing" | "Failed",
  }));

  return withFallback(
    async () => {
      const { id: realUserId } = await requireUser();
      const userId = await getEffectiveUserId(realUserId);

      const profile = await db
        .select({
          role: profiles.role,
        })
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

      return result.length > 0 ? result : (mockFallback(translatedMock) ?? []);
    },
    mockFallback(translatedMock) ?? [],
  );
}

/**
 * Fetches the weekly activity bar chart data.
 */
export async function getActivityData(): Promise<ChartDataPoint[]> {
  return withFallback(
    async () => {
      const { id: realUserId } = await requireUser();
      const userId = await getEffectiveUserId(realUserId);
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
      return hasData ? result : (mockFallback(MOCK_ACTIVITY) ?? result);
    },
    mockFallback(MOCK_ACTIVITY) ?? [],
  );
}

/**
 * Fetches the revenue area chart data.
 */
export async function getRevenueData(): Promise<RevenueData> {
  const emptyRevenue: RevenueData = {
    total: "$0",
    change: "0%",
    trend: "up",
    data: [],
  };

  return withFallback(
    async () => {
      const { id: realUserId } = await requireUser();
      const userId = await getEffectiveUserId(realUserId);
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
      const change =
        prev > 0 ? ((curr - prev) / prev) * 100 : curr > 0 ? 100 : 0;

      if (curr === 0 && dailyRevenue.length === 0) {
        return mockFallback(MOCK_REVENUE) ?? emptyRevenue;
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
    },
    mockFallback(MOCK_REVENUE) ?? emptyRevenue,
  );
}
