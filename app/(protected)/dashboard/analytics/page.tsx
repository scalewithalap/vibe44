/**
 * =============================================================================
 * ANALYTICS PAGE - SERVER COMPONENT
 * =============================================================================
 *
 * Deep-dive analytics view with extended visualizations.
 * Aligns with the main Dashboard architecture using:
 * - Server-side data fetching via shared actions
 * - Dynamic chart imports for bundle optimization
 * - Glassmorphism 2.0 design system
 *
 * @see app/actions/dashboard.ts - Shared data fetching logic
 * @see components/dashboard/dynamic-charts.tsx - Lazy-loaded chart components
 */

import { getTranslations } from "next-intl/server";
import {
  DynamicOverviewChart,
  DynamicOverviewStats,
  DynamicRecentSales,
  DynamicActivityChart,
  DynamicTrafficSources,
  DynamicUserGrowth,
} from "@/components/dashboard/charts/dynamic-charts";
import { createClient } from "@/lib/auth/server";
import {
  USE_MOCK_DATA,
  MOCK_TRAFFIC_SOURCES,
  MOCK_USER_GROWTH,
} from "@/lib/constants/mock-data";
import {
  getOverviewMetrics,
  getRevenueData,
  getActivityData,
  getRecentSales,
} from "@/app/actions/dashboard";
import { generatePageMetadata } from "@/lib/seo";

/**
 * Metadata.
 */
export const metadata = generatePageMetadata({
  title: "Analytics",
  description: "Detailed performance analytics and insights",
  noIndex: true,
});

/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

// =============================================================================
// PAGE COMPONENT
// =============================================================================

export default async function AnalyticsPage() {
  const t = await getTranslations("Dashboard.Analytics");
  const tCommon = await getTranslations("Common");
  const supabase = await createClient();
  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch (error) {
    console.error("Analytics auth check failed:", error);
  }

  // Fetch all analytics data in parallel (server-side)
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
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-heading">
            {tCommon("nav.analytics")}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            {t("description")}
          </p>
        </div>
      </div>

      {/* Row 1: Metrics (4 Cards) - Reusing Dashboard Component */}
      <DynamicOverviewStats data={metrics ?? []} />

      {/* Row 2: Charts (Split 5/3 cols) - Reusing Dashboard Components */}
      <div className="grid gap-3 md:gap-4 md:grid-cols-2 lg:grid-cols-8">
        <DynamicOverviewChart
          data={revenueData?.data}
          total={revenueData?.total}
          change={revenueData?.change}
          trend={revenueData?.trend}
        />
        <DynamicActivityChart data={activityData} />
      </div>

      {/* Row 3: Additional Analytics Cards (NEW - Distinct from Dashboard) */}
      <div className="grid gap-3 md:gap-4 md:grid-cols-2">
        <DynamicTrafficSources
          data={USE_MOCK_DATA ? MOCK_TRAFFIC_SOURCES : []}
        />
        <DynamicUserGrowth data={USE_MOCK_DATA ? MOCK_USER_GROWTH : []} />
      </div>

      {/* Row 4: Recent Sales Table (Full Width) */}
      <div className="grid gap-3 md:gap-4 grid-cols-1">
        <DynamicRecentSales sales={sales} />
      </div>
    </div>
  );
}
