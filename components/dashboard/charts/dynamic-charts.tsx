/**
 * =============================================================================
 * DYNAMIC CHARTS
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * @fileoverview Dynamic chart component wrappers for bundle size optimization.
 * These components use next/dynamic to code-split Recharts (~200KB) and
 * heavy analytics cards from the initial bundle.
 *
 * @see https://nextjs.org/docs/app/building-your-application/optimizing/lazy-loading
 */

// Loading skeleton for charts
const ChartSkeleton = () => {
  const t = useTranslations("Dashboard.Components.chart");
  return (
    <div className="w-full h-[350px] rounded-xl bg-muted/20 border border-border/50 animate-pulse flex items-center justify-center">
      <div className="text-muted-foreground text-sm">{t("loading")}</div>
    </div>
  );
};

// Loading skeleton for stats grid
const StatsSkeleton = () => (
  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
    {/*
    {Array.from({ length: 4 }).map((_, i) => (
      <Skeleton key={i} className="h-32 rounded-xl" />
    ))}*/}
    <Skeleton className="h-32 rounded-xl" />
    <Skeleton className="h-32 rounded-xl" />
    <Skeleton className="h-32 rounded-xl" />
    <Skeleton className="h-32 rounded-xl" />
  </div>
);

// Loading skeleton for sales table
const SalesSkeleton = () => (
  <div className="w-full h-[400px] rounded-xl bg-muted/20 border border-border/50 animate-pulse" />
);

/**
 * Dynamically imported OverviewChart - reduces initial JS bundle by ~50KB
 */
export const DynamicOverviewChart = dynamic(
  () => import("./overview-chart").then((mod) => mod.OverviewChart),
  {
    loading: () => <ChartSkeleton />,
    ssr: false,
  },
);

/**
 * Dynamically imported ActivityChart - reduces initial JS bundle by ~30KB
 */
export const DynamicActivityChart = dynamic(
  () => import("./activity-chart").then((mod) => mod.ActivityChart),
  {
    loading: () => <ChartSkeleton />,
    ssr: false,
  },
);

/**
 * Dynamically imported OverviewStats - reduces initial JS bundle by ~40KB
 */
export const DynamicOverviewStats = dynamic(
  () => import("../stats/overview-stats").then((mod) => mod.OverviewStats),
  {
    loading: () => <StatsSkeleton />,
    ssr: false,
  },
);

/**
 * Dynamically imported RecentSales
 */
export const DynamicRecentSales = dynamic(
  () => import("../tables/recent-sales").then((mod) => mod.RecentSales),
  {
    loading: () => <SalesSkeleton />,
    ssr: false,
  },
);
// Analytics Cards
// Analytics Cards
/**
 * Dynamic Traffic Sources component.
 */
export const DynamicTrafficSources = dynamic(
  () => import("./analytics-cards").then((mod) => mod.TrafficSourcesCard),
  {
    ssr: false,
  },
);

/**
 * Dynamic User Growth component.
 */
export const DynamicUserGrowth = dynamic(
  () => import("./analytics-cards").then((mod) => mod.UserGrowthCard),
  {
    ssr: false,
  },
);
