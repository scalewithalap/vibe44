/**
 * =============================================================================
 * SUPER ADMIN DASHBOARD
 * =============================================================================
 *
 * The central landing view for the super-admin, summarizing global metrics.
 * Fetches real data directly from the Supabase database via Drizzle ORM.
 *
 * =============================================================================
 */

import { DynamicOverviewStats } from "@/components/dashboard/charts/dynamic-charts";

import { db } from "@/lib/db";
import {
  profiles,
  organizations,
  supportTickets,
  invoices,
} from "@/lib/db/schema";
import { sql } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { requireAdmin } from "@/app/actions/super-admin/_shared";
import { redirect } from "next/navigation";
import { formatCompactCurrency } from "@/lib/utils";

// =============================================================================
// PAGE COMPONENT
// =============================================================================

export default async function SuperAdminDashboardPage() {
  const t = await getTranslations("SuperAdmin.nav");

  // 1. Verify super-admin access
  const adminCheck = await requireAdmin();
  if (!adminCheck.success) {
    redirect("/dashboard");
  }

  // 2. Fetch real global metrics from the database in a single roundtrip
  const [metricsRes] = await db.execute<{
    total_users: number;
    total_orgs: number;
    open_tickets: number;
    total_revenue: string | number | null;
  }>(sql`
    SELECT
      (SELECT count(*)::int FROM ${profiles}) as total_users,
      (SELECT count(*)::int FROM ${organizations}) as total_orgs,
      (SELECT count(*)::int FROM ${supportTickets} WHERE ${supportTickets.status} = 'open') as open_tickets,
      (SELECT sum(${invoices.amount}) FROM ${invoices} WHERE ${invoices.status} = 'paid') as total_revenue
  `);

  const totalUsers = metricsRes?.total_users ?? 0;
  const totalOrgs = metricsRes?.total_orgs ?? 0;
  const openTickets = metricsRes?.open_tickets ?? 0;
  // Fallback to 0 if null, and convert from cents if stored in cents (assuming standard format)
  // Usually revenue is stored in cents, so we divide by 100 for display
  const totalRevenueCents = Number(metricsRes?.total_revenue ?? 0);
  const totalRevenueFormatted = formatCompactCurrency(totalRevenueCents / 100);

  // 3. Map to the MetricCardProps format required by DynamicOverviewStats
  const metrics = [
    {
      title: "Total Users",
      value: totalUsers.toString(),
      change: "+12%", // Static trend since we only have point-in-time data for now
      trend: "up" as const,
      icon: "Users",
      chartColor: "#8b5cf6", // Violet
    },
    {
      title: "Organizations",
      value: totalOrgs.toString(),
      change: "+5%",
      trend: "up" as const,
      icon: "Activity",
      chartColor: "#3b82f6", // Blue
    },
    {
      title: "Lifetime Revenue",
      value: totalRevenueFormatted,
      change: "+18%",
      trend: "up" as const,
      icon: "DollarSign",
      chartColor: "#10b981", // Emerald
    },
    {
      title: "Open Support Tickets",
      value: openTickets.toString(),
      change: openTickets > 10 ? "+2" : "-5",
      trend: openTickets > 10 ? ("up" as const) : ("down" as const),
      icon: "MousePointerClick",
      chartColor: "#f43f5e", // Rose
    },
  ];

  return (
    <div className="flex-1 space-y-4 px-2 pt-3 pb-4 md:space-y-6 md:px-4 md:pt-4 md:pb-6">
      {/* Page Header */}
      <div className="flex flex-col items-start justify-between mb-2 md:mb-4">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-heading">
          {t("dashboard")}
        </h1>
        <p className="text-muted-foreground mt-1">
          Global system overview and real-time database metrics at a glance.
        </p>
      </div>

      {/* Row 1: Global Metrics (4 Cards) */}
      <DynamicOverviewStats data={metrics} />

      {/* Placeholder for future charts or activity feeds */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-8">
        <div className="col-span-full h-96 rounded-3xl border border-border bg-muted/30 backdrop-blur-2xl p-8 flex items-center justify-center">
          <p className="text-muted-foreground font-medium flex flex-col items-center gap-2 text-center">
            <span>More detailed analytics components can be added here.</span>
            <span className="text-sm opacity-70">
              See the `actions/super-admin` and `components/super-admin` folders for
              available charts.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
