/**
 * =============================================================================
 * DASHBOARD OVERVIEW PAGE
 * =============================================================================
 *
 * The central landing view for the authenticated user, summarizing key metrics.
 *
 * ARCHITECTURE:
 * - **Server-Side Data Fetching**: Uses shared server actions for data retrieval.
 * - **Parallel Data Loading**: Fetches all metrics concurrently for performance.
 * - **JSON Serialization**: Data is serialized in actions to prevent hydration issues.
 *
 * HOW TO CUSTOMIZE:
 * Content and data sources are managed in `app/actions/dashboard.ts`.
 *
 * 1. Edit `getOverviewMetrics` in `actions/dashboard.ts` for stat cards.
 * 2. Edit `getRevenueData` in `actions/dashboard.ts` for revenue charts.
 * 3. Edit `getActivityData` in `actions/dashboard.ts` for activity charts.
 * 4. Edit `getRecentSales` in `actions/dashboard.ts` for the sales table.
 *
 * @see app/actions/dashboard.ts - Shared server actions for data fetching
 * @see components/dashboard/ - Individual chart/card components
 */

import {
  DynamicOverviewChart,
  DynamicOverviewStats,
  DynamicRecentSales,
  DynamicActivityChart,
} from "@/components/dashboard/charts/dynamic-charts";

import { createClient } from "@/lib/auth/server";
import {
  getOverviewMetrics,
  getRevenueData,
  getActivityData,
  getRecentSales,
} from "@/app/actions/dashboard";
import { getTranslations } from "next-intl/server";

// =============================================================================
// PAGE COMPONENT
// =============================================================================

export default async function DashboardPage() {
  const t = await getTranslations("Dashboard.Overview");
  const supabase = await createClient();
  // Robust Auth Check
  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch (error) {
    console.error("Dashboard auth check failed:", error);
    // Let the flow continue; components will handle null user or redirects will happen via middleware
  }

  // Fetch all analytics data in parallel
  // All data is explicitly serialized to JSON-safe primitives
  // Auth is handled internally by each server action
  const [metrics, sales, activityData, revenueData] = user
    ? await Promise.all([
        getOverviewMetrics(),
        getRecentSales(),
        getActivityData(),
        getRevenueData(),
      ])
    : [undefined, undefined, undefined, undefined];

  return (
    <div className="flex-1 space-y-4 px-2 pt-3 pb-4 md:space-y-6 md:px-4 md:pt-4 md:pb-6">
      {/* Page Header */}
      <div className="flex flex-col items-start justify-between mb-2 md:mb-4">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-heading">
          {t("title")}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          {t("description")}
        </p>
      </div>

      {/* Row 1: Metrics (4 Cards) */}
      <DynamicOverviewStats data={metrics ?? []} />

      {/* Row 2: Charts (Split 5/3 cols) */}
      <div className="grid gap-3 md:gap-4 md:grid-cols-2 lg:grid-cols-8">
        <DynamicOverviewChart
          data={revenueData?.data}
          total={revenueData?.total}
          change={revenueData?.change}
          trend={revenueData?.trend}
        />
        <DynamicActivityChart data={activityData} />
      </div>

      {/* Row 3: Data Table (Full Width) */}
      <div className="grid gap-3 md:gap-4 grid-cols-1">
        <DynamicRecentSales sales={sales} />
      </div>
    </div>
  );
}
