/**
 * =============================================================================
 * ANALYTICS
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import {
  Activity,
  CheckCircle2,
  Clock,
  AlertTriangle,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getApiUsageStatsAction } from "@/app/actions/admin";
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import { AdminStatsCard } from "@/components/super-admin/common/stats-card";
import { useTranslations } from "next-intl";

// =============================================================================
// TYPES
// =============================================================================

interface ApiUsageStats {
  totalRequests: number;
  successRate: number;
  avgResponseTime: number;
  errorCount: number;
  requestsByEndpoint: { endpoint: string; count: number }[];
  requestsByMethod: { method: string; count: number }[];
  requestsByDay: { date: string; count: number }[];
  topUsers: { userId: string; count: number }[];
}

// =============================================================================
// MAIN PAGE
// =============================================================================

/**
 * Analytics Dashboard Page component.
 */
export default function AnalyticsDashboardPage() {
  const t = useTranslations("SuperAdmin.analytics");
  const [stats, setStats] = useState<ApiUsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Chart config moved inside component to access translations if needed (though labels here are usually static or managed via t)
  // modifying chartConfig to use t if we want localized tooltips labels
  const chartConfig = {
    requests: {
      label: t("charts.requests"),
      color: "hsl(var(--chart-1))",
    },
    count: {
      label: t("charts.count"),
      color: "hsl(var(--chart-2))",
    },
  };

  useEffect(() => {
    async function fetchStats() {
      try {
        const result = await getApiUsageStatsAction();
        if (result.success) {
          setStats(result.data!);
        } else {
          setError(t("table.loadError"));
        }
      } catch {
        setError(t("table.loadError"));
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [t]);

  if (loading) {
    return (
      <AdminPageShell
        title={t("title")}
        description={t("description")}
        headerAction={
          <Badge variant="outline" className="gap-1">
            <Activity className="h-3 w-3" />
            {t("live")}
          </Badge>
        }
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse bg-background/20 border-border/50">
              <CardHeader className="space-y-0 pb-2">
                <div className="h-4 w-24 bg-muted rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </AdminPageShell>
    );
  }

  if (error) {
    return (
      <AdminPageShell title={t("title")}>
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      </AdminPageShell>
    );
  }

  if (!stats) return null;

  return (
    <AdminPageShell
      title={t("title")}
      description={t("description")}
      headerAction={
        <Badge variant="outline" className="gap-1">
          <Activity className="h-3 w-3" />
          {t("live")}
        </Badge>
      }
    >
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AdminStatsCard
          title={t("stats.totalRequests")}
          value={stats.totalRequests.toLocaleString()}
          subtitle={t("stats.allTime")}
          icon={TrendingUp}
        />
        <AdminStatsCard
          title={t("stats.successRate")}
          value={`${stats.successRate.toFixed(1)}%`}
          subtitle={
            stats.successRate > 95
              ? t("stats.healthy")
              : t("stats.needsAttention")
          }
          icon={CheckCircle2}
          trend={stats.successRate > 95 ? "up" : "down"}
          trendValue={
            stats.successRate > 95 ? t("stats.healthy") : t("stats.issues")
          }
        />
        <AdminStatsCard
          title={t("stats.avgResponseTime")}
          value={`${stats.avgResponseTime}ms`}
          subtitle={
            stats.avgResponseTime < 200 ? t("stats.fast") : t("stats.slow")
          }
          icon={Clock}
          trend={stats.avgResponseTime < 200 ? "up" : "down"}
          trendValue={
            stats.avgResponseTime < 200 ? t("stats.good") : t("stats.degraded")
          }
        />
        <AdminStatsCard
          title={t("stats.errors")}
          value={stats.errorCount.toLocaleString()}
          subtitle={t("stats.failedRequests")}
          icon={AlertTriangle}
          trend={stats.errorCount > 0 ? "down" : "neutral"}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Requests Over Time */}
        <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm">
          <CardHeader>
            <CardTitle>{t("charts.requestsOverTime")}</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.requestsByDay.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-[300px]">
                {mounted && (
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                    <LineChart data={stats.requestsByDay}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(value) =>
                          new Date(value).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })
                        }
                      />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="var(--color-requests)"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </ChartContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                {t("charts.noData")}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Endpoints */}
        <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm">
          <CardHeader>
            <CardTitle>{t("charts.topEndpoints")}</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.requestsByEndpoint.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-[300px]">
                {mounted && (
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                    <BarChart
                      data={stats.requestsByEndpoint.slice(0, 5)}
                      layout="vertical"
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis
                        type="category"
                        dataKey="endpoint"
                        width={150}
                        tickFormatter={(value) =>
                          value.length > 20 ? `${value.slice(0, 20)}...` : value
                        }
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar
                        dataKey="count"
                        fill="var(--color-count)"
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                {t("charts.noData")}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Users Table */}
      <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {t("table.topUsers")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.topUsers.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-border/50">
                  <TableHead>{t("table.rank")}</TableHead>
                  <TableHead>{t("table.userId")}</TableHead>
                  <TableHead className="text-right">
                    {t("table.requests")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.topUsers.map((user, index) => (
                  <TableRow
                    key={user.userId}
                    className="hover:bg-muted/50 border-border/50 transition-colors"
                  >
                    <TableCell className="font-medium">{index + 1}</TableCell>
                    <TableCell className="font-mono text-sm">
                      {user.userId.slice(0, 8)}...
                    </TableCell>
                    <TableCell className="text-right">
                      {user.count.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              {t("table.noData")}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminPageShell>
  );
}
