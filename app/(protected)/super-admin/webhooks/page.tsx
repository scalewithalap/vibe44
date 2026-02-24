/**
 * =============================================================================
 * WEBHOOK LOGS DASHBOARD
 * =============================================================================
 *
 * Admin interface for monitoring system webhooks.
 *
 * ARCHITECTURE:
 * - **Real-Time Log**: Table of all webhook events with status and retry capabilities.
 * - **Glassmorphism 2.0**: Uses standard `bg-white/50` and `backdrop-blur-xl` cards.
 */
"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Webhook as WebhookIcon,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import {
  getWebhookLogsAction,
  getWebhookStatsAction,
  retryWebhookAction,
} from "@/app/actions/admin";
import { toast } from "sonner";
import { AdminPageShell } from "@/components/super-admin/page-shell";
import { AdminStatsCard } from "@/components/super-admin/stats-card";
import { useTranslations } from "next-intl";

/** Narrow type for dynamic translation keys (template literals not inferrable at compile time). */
type DynamicT = (key: string) => string;

// =============================================================================
// TYPES
// =============================================================================

interface WebhookLog {
  id: string;
  provider: string;
  eventType: string;
  eventId: string | null;
  status: string;
  httpStatus: number | null;
  errorMessage: string | null;
  attempts: number | null;
  maxAttempts: number | null;
  processingTimeMs: number | null;
  createdAt: Date | null;
  lastAttemptAt: Date | null;
  nextRetryAt: Date | null;
}

interface WebhookStats {
  totalWebhooks: number;
  successCount: number;
  failedCount: number;
  pendingCount: number;
  successRate: number;
  byProvider: { provider: string; count: number }[];
  byEventType: { eventType: string; count: number }[];
}

// =============================================================================
// STATUS BADGE COMPONENT
// =============================================================================

function StatusBadge({ status }: { status: string }) {
  const t = useTranslations("SuperAdmin.webhooks.status");
  const variants: Record<string, "default" | "secondary" | "destructive"> = {
    success: "default",
    pending: "secondary",
    processing: "secondary",
    failed: "destructive",
  };

  const icons: Record<string, React.ReactNode> = {
    success: <CheckCircle2 className="h-3 w-3" />,
    pending: <Clock className="h-3 w-3" />,
    processing: <Loader2 className="h-3 w-3 animate-spin" />,
    failed: <XCircle className="h-3 w-3" />,
  };

  return (
    <Badge variant={variants[status] || "secondary"} className="gap-1">
      {icons[status]}
      {(t as DynamicT)(status)}
    </Badge>
  );
}

// =============================================================================
// WEBHOOK LOG ROW
// =============================================================================

function WebhookLogRow({
  log,
  onRetry,
}: {
  log: WebhookLog;
  onRetry: (id: string) => void;
}) {
  const t = useTranslations("SuperAdmin.webhooks.table");
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleRetry = () => {
    startTransition(async () => {
      onRetry(log.id);
    });
  };

  return (
    <>
      <TableRow className="hover:bg-muted/50">
        <TableCell>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        </TableCell>
        <TableCell>
          <Badge variant="outline" className="capitalize">
            {log.provider}
          </Badge>
        </TableCell>
        <TableCell className="font-mono text-sm">{log.eventType}</TableCell>
        <TableCell>
          <StatusBadge status={log.status} />
        </TableCell>
        <TableCell className="text-sm">
          {log.attempts ?? 1}/{log.maxAttempts ?? 3}
        </TableCell>
        <TableCell className="text-sm text-muted-foreground">
          {log.processingTimeMs ? `${log.processingTimeMs}ms` : "-"}
        </TableCell>
        <TableCell className="text-sm text-muted-foreground">
          {log.createdAt ? new Date(log.createdAt).toLocaleString() : "-"}
        </TableCell>
        <TableCell>
          {log.status === "failed" && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRetry}
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>
          )}
        </TableCell>
      </TableRow>
      {isOpen && (
        <TableRow className="bg-muted/30 hover:bg-muted/30 transition-none">
          <TableCell colSpan={8} className="p-0 border-b">
            <div className="p-4 space-y-2">
              {log.errorMessage && (
                <div className="rounded border border-destructive/50 bg-destructive/10 p-3">
                  <p className="text-sm font-medium text-destructive">
                    {t("errorMessage")}
                  </p>
                  <p className="text-sm">{log.errorMessage}</p>
                </div>
              )}
              {log.eventId && (
                <div>
                  <p className="text-sm font-medium">{t("eventId")}</p>
                  <p className="font-mono text-sm text-muted-foreground">
                    {log.eventId}
                  </p>
                </div>
              )}
              {log.lastAttemptAt && (
                <div>
                  <p className="text-sm font-medium">{t("lastAttempt")}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(log.lastAttemptAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

// =============================================================================
// MAIN PAGE
// =============================================================================

/**
 * Webhook Logs Page
 *
 * Displays a log of all webhook events with status and retry capabilities.
 *
 * DESIGN:
 * Uses standard Glassmorphism for StatsCards, Filter Cards, and the main Log Table.
 */
export default function WebhookLogsPage() {
  const t = useTranslations("SuperAdmin.webhooks");
  const tCommon = useTranslations("Common");
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [stats, setStats] = useState<WebhookStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [provider, setProvider] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [logsResult, statsResult] = await Promise.all([
        getWebhookLogsAction({
          provider: provider === "all" ? undefined : provider,
          status:
            status === "all"
              ? undefined
              : (status as "pending" | "processing" | "success" | "failed"),
          limit: 50,
        }),
        getWebhookStatsAction(),
      ]);

      if (logsResult.success) {
        setLogs(logsResult.data!);
      } else {
        setError(t("loadError"));
      }

      if (statsResult.success) {
        setStats(statsResult.data!);
      }
    } catch {
      setError(t("loadError"));
    } finally {
      setLoading(false);
    }
  }, [provider, status, t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRetry = async (webhookLogId: string) => {
    const result = await retryWebhookAction(webhookLogId);
    if (result.success) {
      toast.success(t("retryInitiated"));
      fetchData();
    } else {
      toast.error(result.error || t("retryError"));
    }
  };

  if (error) {
    return (
      <AdminPageShell title={t("title")}>
        <Card className="border-destructive/50 bg-destructive/10 backdrop-blur-xl">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      </AdminPageShell>
    );
  }

  return (
    <AdminPageShell
      title={t("title")}
      description={t("description")}
      headerAction={
        <Button variant="outline" onClick={fetchData} disabled={loading}>
          <RefreshCw
            className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          {tCommon("refresh")}
        </Button>
      }
    >
      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <AdminStatsCard
            title={t("stats.total")}
            value={stats.totalWebhooks}
            icon={WebhookIcon}
            className="text-muted-foreground"
          />
          <AdminStatsCard
            title={tCommon("Status.success")}
            value={stats.successCount}
            icon={CheckCircle2}
            className="text-emerald-500"
          />
          <AdminStatsCard
            title={tCommon("Status.failed")}
            value={stats.failedCount}
            icon={XCircle}
            className="text-rose-500"
          />
          <AdminStatsCard
            title={tCommon("Status.pending")}
            value={stats.pendingCount}
            icon={Clock}
            className="text-amber-500"
          />
        </div>
      )}

      {/* Logs Table with Filters */}
      <Card className="border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm overflow-hidden">
        <CardHeader className="flex -mt-3 flex-col sm:flex-row sm:items-center justify-between gap-4 space-y-0">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            {t("table.recent")}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={provider} onValueChange={setProvider}>
              <SelectTrigger className="w-fit gap-2 bg-transparent border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-transparent text-xs font-medium focus:outline-none">
                <SelectValue placeholder={t("filters.provider")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("filters.allProviders")}</SelectItem>
                <SelectItem value="stripe">{t("providers.stripe")}</SelectItem>
                <SelectItem value="polar">{t("providers.polar")}</SelectItem>
                <SelectItem value="lemonsqueezy">
                  {t("providers.lemonsqueezy")}
                </SelectItem>
                <SelectItem value="creem">{t("providers.creem")}</SelectItem>
                <SelectItem value="dodo">{t("providers.dodo")}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-fit gap-2 bg-transparent border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-transparent text-xs font-medium focus:outline-none">
                <SelectValue placeholder={tCommon("Labels.status")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("filters.allStatuses")}</SelectItem>
                <SelectItem value="success">
                  {tCommon("Status.success")}
                </SelectItem>
                <SelectItem value="failed">
                  {tCommon("Status.failed")}
                </SelectItem>
                <SelectItem value="pending">
                  {tCommon("Status.pending")}
                </SelectItem>
                <SelectItem value="processing">
                  {tCommon("Status.processing")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : logs.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10" />
                  <TableHead>{t("table.provider")}</TableHead>
                  <TableHead>{t("table.eventType")}</TableHead>
                  <TableHead>{tCommon("Labels.status")}</TableHead>
                  <TableHead>{t("table.attempts")}</TableHead>
                  <TableHead>{t("table.duration")}</TableHead>
                  <TableHead>{t("table.created")}</TableHead>
                  <TableHead>{tCommon("Labels.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <WebhookLogRow key={log.id} log={log} onRetry={handleRetry} />
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              {t("table.empty")}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminPageShell>
  );
}
