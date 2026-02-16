/**
 * =============================================================================
 * SYSTEM
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import {
  getSystemHealthAction,
  triggerUsageResetAction,
} from "@/app/actions/admin";
import { getTranslations } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Database,
  Radio,
  CreditCard,
  Clock,
  Activity,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { revalidatePath } from "next/cache";
import { AdminPageShell } from "@/components/super-admin/page-shell";

// Force dynamic rendering since getSystemHealthAction() uses authentication cookies
/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

// =============================================================================
// TYPES
// =============================================================================

type HealthStatus = "healthy" | "degraded" | "unhealthy";

interface DependencyInfo {
  status: string;
  latencyMs?: number;
  message?: string;
}

// =============================================================================
// HELPER COMPONENTS
// =============================================================================

function StatusIcon({ status }: { status: HealthStatus }) {
  switch (status) {
    case "healthy":
      return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
    case "degraded":
      return <AlertCircle className="h-5 w-5 text-amber-500" />;
    case "unhealthy":
      return <XCircle className="h-5 w-5 text-rose-500" />;
  }
}

function StatusBadge({ status }: { status: HealthStatus }) {
  const colors: Record<HealthStatus, string> = {
    healthy:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25",
    degraded:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25",
    unhealthy:
      "bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-500/25",
  };

  return (
    <Badge
      variant="outline"
      className={`capitalize border-0 ${colors[status]}`}
    >
      {status}
    </Badge>
  );
}

function DependencyCard({
  title,
  icon: Icon,
  dependency,
}: {
  title: string;
  icon: React.ElementType;
  dependency: DependencyInfo;
}) {
  const status = dependency.status as HealthStatus;
  return (
    <Card className="border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm transition-all hover:bg-white/60 dark:hover:bg-black/60">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium font-heading text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StatusIcon status={status} />
            <StatusBadge status={status} />
          </div>
          {dependency.latencyMs !== undefined && (
            <span className="text-sm text-muted-foreground">
              {dependency.latencyMs}ms
            </span>
          )}
        </div>
        {dependency.message && (
          <p className="mt-2 text-xs text-muted-foreground">
            {dependency.message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  parts.push(`${secs}s`);

  return parts.join(" ");
}

// =============================================================================
// SERVER ACTIONS
// =============================================================================

async function handleRefresh() {
  "use server";
  revalidatePath("/admin/system");
}

async function handleResetUsage() {
  "use server";
  const result = await triggerUsageResetAction();
  if (!result.success) {
    console.error("Failed to trigger usage reset:", result.error);
  }
  revalidatePath("/admin/system");
}

// =============================================================================
// PAGE COMPONENT
// =============================================================================

export default async function AdminSystemPage() {
  const t = await getTranslations("SuperAdmin.system");
  const result = await getSystemHealthAction();

  if (!result.success) {
    return (
      <AdminPageShell title={t("title")} description={t("description")}>
        <Card className="border-destructive/50 bg-destructive/10 backdrop-blur-xl">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <XCircle className="h-5 w-5" />
              <span>
                {t("error")} {result.error}
              </span>
            </div>
          </CardContent>
        </Card>
      </AdminPageShell>
    );
  }

  const health = result.data;

  // Since dependency titles are likely standard names (Database, Redis, etc), I might leave them as is or map them if we want strict localization. For now I'll use common names or mapped keys if I added them.
  // I added: database, redis, paymentProvider, qstash, overallHealth...

  return (
    <AdminPageShell
      title={t("title")}
      description={t("description")}
      headerAction={
        <form action={handleRefresh}>
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            {t("refresh")}
          </Button>
        </form>
      }
    >
      {/* Overall Status */}
      <Card className="border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading">
            <Activity className="h-5 w-5" />
            {t("overallHealth")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <StatusIcon status={health.status} />
              <div>
                <p className="text-2xl font-bold capitalize">{health.status}</p>
                <p className="text-sm text-muted-foreground">
                  {t("lastChecked")}:{" "}
                  {new Date(health.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">{t("uptime")}</p>
              <p className="font-mono text-lg">{formatUptime(health.uptime)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dependencies Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <DependencyCard
          title={t("dependencies.database")}
          icon={Database}
          dependency={health.dependencies.database}
        />
        <DependencyCard
          title={t("dependencies.redis")}
          icon={Radio}
          dependency={health.dependencies.redis}
        />
        <DependencyCard
          title={t("dependencies.paymentProvider")}
          icon={CreditCard}
          dependency={health.dependencies.paymentProvider}
        />
        <DependencyCard
          title={t("dependencies.backgroundJobs")}
          icon={Clock}
          dependency={health.dependencies.qstash}
        />
      </div>

      {/* Maintenance Actions */}
      <Card className="border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading">
            {t("maintenance.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-4">
            <div>
              <p className="font-medium">{t("maintenance.resetUsage")}</p>
              <p className="text-sm text-muted-foreground">
                {t("maintenance.resetUsageDesc")}
              </p>
            </div>
            <form action={handleResetUsage}>
              <Button variant="outline">
                <RefreshCw className="mr-2 h-4 w-4" />
                {t("maintenance.triggerReset")}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>

      {/* System Info */}
      <Card className="border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading">
            {t("systemInfo.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                {t("systemInfo.version")}
              </dt>
              <dd className="font-mono">{health.version}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                {t("systemInfo.environment")}
              </dt>
              <dd className="font-mono">{process.env.NODE_ENV}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </AdminPageShell>
  );
}
