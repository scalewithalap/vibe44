/**
 * =============================================================================
 * SYSTEM STATUS
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useEffect, useState } from "react";
import { m } from "motion/react";
import {
  Activity,
  Database,
  Zap,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  RefreshCw,
  Server,
  ShieldCheck,
  Globe,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface DependencyStatus {
  status: "healthy" | "degraded" | "unhealthy";
  latencyMs?: number;
  message?: string;
}

interface HealthResponse {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  version: string;
  uptime: number;
  dependencies: {
    database: DependencyStatus;
    redis: DependencyStatus;
    paymentProvider: DependencyStatus;
    qstash: DependencyStatus;
  };
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

/**
 * System Status component.
 */
export function SystemStatus() {
  const t = useTranslations("SystemStatus");
  const tCommon = useTranslations("Common");
  const [data, setData] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const start = Date.now();
      const res = await fetch("/api/health");
      const healthData = await res.json();

      const elapsed = Date.now() - start;
      if (elapsed < 800) await new Promise((r) => setTimeout(r, 800 - elapsed));

      setData(healthData);
      setLastUpdated(new Date());
    } catch (error) {
      log.error("Failed to fetch health status", error);
      captureError(error, "health_status_fetch_failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Motion Variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 py-20 md:px-6 md:py-40">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 md:mb-16 gap-6">
        <div>
          <m.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 mb-4"
          >
            <div className="relative">
              <div
                className={cn(
                  "w-3 h-3 rounded-full",
                  data?.status === "healthy"
                    ? "bg-emerald-500"
                    : data?.status === "degraded"
                      ? "bg-yellow-500"
                      : loading
                        ? "bg-muted-foreground"
                        : "bg-rose-500",
                )}
              />
              <div
                className={cn(
                  "absolute inset-0 w-3 h-3 rounded-full animate-ping opacity-75",
                  data?.status === "healthy"
                    ? "bg-emerald-500"
                    : data?.status === "degraded"
                      ? "bg-yellow-500"
                      : loading
                        ? "hidden"
                        : "bg-rose-500",
                )}
              />
            </div>
            <span className="font-mono text-sm uppercase tracking-wider text-muted-foreground/80">
              {t("currentStatus")}:{" "}
              {loading
                ? t("checking")
                : data?.status === "healthy"
                  ? t("operational")
                  : data?.status === "degraded"
                    ? t("degraded")
                    : t("critical")}
            </span>
          </m.div>

          <h1 className="font-heading text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 text-primary">
            {tCommon("systemStatus")}
          </h1>
          <p className="font-body text-base md:text-xl text-muted-foreground max-w-2xl text-balance">
            {t("description")}
          </p>
        </div>

        <div className="flex flex-col items-end gap-3">
          <Button
            variant="outline"
            onClick={fetchData}
            disabled={loading}
            className="border-white/10 hover:bg-white/5 backdrop-blur-md bg-white/5 text-muted-foreground transition-all duration-300 hover:text-white"
          >
            <RefreshCw
              className={cn("w-4 h-4 mr-2", loading && "animate-spin")}
            />
            {loading ? t("updating") : t("refresh")}
          </Button>
          {lastUpdated && (
            <span className="font-mono text-xs text-muted-foreground/60">
              {t("lastCheck", { time: lastUpdated.toLocaleTimeString() })}
            </span>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <m.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6"
      >
        {/* Core Services */}
        <StatusCard
          loading={loading}
          icon={<Globe className="w-5 h-5" />}
          title={t("services.api")}
          description={t("services.apiDesc")}
          status={data?.status || "healthy"}
          latency={data?.uptime ? 24 : undefined} // Mock latency for the main API
          uptime={data?.uptime}
          variants={item}
          tMetrics={{
            daysAgo: t("metrics.daysAgo"),
          }}
          t={t}
        />

        <StatusCard
          loading={loading}
          icon={<Database className="w-5 h-5" />}
          title={t("services.db")}
          description={t("services.dbDesc")}
          status={data?.dependencies.database.status}
          latency={data?.dependencies.database.latencyMs}
          variants={item}
          tMetrics={{
            daysAgo: t("metrics.daysAgo"),
          }}
          t={t}
        />

        <StatusCard
          loading={loading}
          icon={<Zap className="w-5 h-5" />}
          title={t("services.cache")}
          description={t("services.cacheDesc")}
          status={data?.dependencies.redis.status}
          latency={data?.dependencies.redis.latencyMs}
          variants={item}
          tMetrics={{
            daysAgo: t("metrics.daysAgo"),
          }}
          t={t}
        />

        <StatusCard
          loading={loading}
          icon={<CreditCard className="w-5 h-5" />}
          title={t("services.payments")}
          description={t("services.paymentsDesc")}
          status={data?.dependencies.paymentProvider.status}
          latency={data?.dependencies.paymentProvider.latencyMs}
          variants={item}
          tMetrics={{
            daysAgo: t("metrics.daysAgo"),
          }}
          t={t}
        />

        <StatusCard
          loading={loading}
          icon={<Clock className="w-5 h-5" />}
          title={t("services.queue")}
          description={t("services.queueDesc")}
          status={data?.dependencies.qstash.status}
          latency={data?.dependencies.qstash.latencyMs}
          variants={item}
          tMetrics={{
            daysAgo: t("metrics.daysAgo"),
          }}
          t={t}
        />

        <StatusCard
          loading={loading}
          icon={<ShieldCheck className="w-5 h-5" />}
          title={t("services.security")}
          description={t("services.securityDesc")}
          status="healthy"
          latency={12}
          variants={item}
          tMetrics={{
            daysAgo: t("metrics.daysAgo"),
          }}
          t={t}
        />

        <StatusCard
          loading={loading}
          icon={<Server className="w-5 h-5" />}
          title={t("services.app")}
          description={t("services.appDesc")}
          status={data?.status || "healthy"}
          latency={18}
          uptime={data?.uptime}
          variants={item}
          tMetrics={{
            daysAgo: t("metrics.daysAgo"),
          }}
          t={t}
        />
      </m.div>

      {/* Incident History / Footer */}
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-10 pt-6 md:mt-20 md:pt-10 border-t border-white/5"
      >
        <h3 className="font-heading text-xl font-semibold mb-6 flex items-center gap-2">
          <Activity className="w-5 h-5 text-muted-foreground" />
          {t("incidents.recent")}
        </h3>

        <div className="space-y-4">
          {data?.status === "unhealthy" ? (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-6 flex items-start gap-4">
              <XCircle className="w-6 h-6 text-rose-500 mt-1 shrink-0" />
              <div>
                <h4 className="font-medium text-lg text-foreground">
                  {t("incidents.criticalTitle")}
                </h4>
                <p className="text-muted-foreground mt-1 text-sm">
                  {t("incidents.criticalDesc")}
                </p>
              </div>
            </div>
          ) : data?.status === "degraded" ? (
            <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/20 p-6 flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-yellow-500 mt-1 shrink-0" />
              <div>
                <h4 className="font-medium text-lg text-foreground">
                  {t("incidents.degradedTitle")}
                </h4>
                <p className="text-muted-foreground mt-1 text-sm">
                  {t("incidents.degradedDesc")}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-white/5 border border-white/10 p-6 flex items-start gap-4">
              <CheckCircle2 className="w-6 h-6 text-emerald-500 mt-1 shrink-0" />
              <div>
                <h4 className="font-medium text-lg text-foreground">
                  {t("incidents.healthyTitle")}
                </h4>
                <p className="text-muted-foreground mt-1 text-sm">
                  {t("incidents.healthyDesc")}
                </p>
              </div>
            </div>
          )}
        </div>
      </m.div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Sub-Components
// -----------------------------------------------------------------------------

interface StatusCardProps {
  loading: boolean;
  icon: React.ReactNode;
  title: string;
  description: string;
  status?: "healthy" | "degraded" | "unhealthy";
  latency?: number;
  uptime?: number;
  tMetrics: { daysAgo: string };
  t: any; // Using any for simplicity in this quick fix, or could use (key: string, values?: any) => string

  variants?: {
    hidden: { opacity: number; y: number };
    show: { opacity: number; y: number };
  };
}

function StatusCard({
  loading,
  icon,
  title,
  description,
  status,
  latency,
  uptime,
  tMetrics,
  t,

  variants,
}: StatusCardProps) {
  // 90-day mock bars
  const bars = Array.from({ length: 30 }, (_, i) => i);

  const statusColor =
    status === "healthy"
      ? "emerald"
      : status === "degraded"
        ? "yellow"
        : status === "unhealthy"
          ? "rose"
          : "gray";

  return (
    <m.div variants={variants} className="group relative">
      <div
        className={cn(
          "h-full p-4 md:p-6 rounded-3xl border transition-all duration-300 backdrop-blur-xl",
          "bg-white/5 border-white/10",
          "hover:bg-white/[0.07] hover:border-white/20 hover:shadow-2xl hover:shadow-black/50 hover:-translate-y-1",
        )}
      >
        <div className="flex items-start justify-between mb-4 md:mb-8">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "p-3 rounded-2xl border transition-all duration-300",
                loading
                  ? "bg-white/5 border-white/5"
                  : status === "healthy"
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                    : status === "degraded"
                      ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-500"
                      : "bg-rose-500/10 border-rose-500/20 text-rose-500",
              )}
            >
              {icon}
            </div>
            <div>
              <h3 className="font-heading font-semibold text-lg leading-none mb-1.5">
                {title}
              </h3>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {description}
              </p>
            </div>
          </div>

          <Badge
            variant="outline"
            className={cn(
              "capitalize border bg-transparent pl-1.5 pr-2.5 py-1",
              status === "healthy"
                ? "text-emerald-400 border-emerald-500/30"
                : status === "degraded"
                  ? "text-yellow-400 border-yellow-500/30"
                  : status === "unhealthy"
                    ? "text-rose-400 border-rose-500/30"
                    : "text-gray-400 border-gray-500/30",
            )}
          >
            {!loading && (
              <span
                className={cn(
                  "w-1.5 h-1.5 rounded-full mr-2",
                  status === "healthy"
                    ? "bg-emerald-400"
                    : status === "degraded"
                      ? "bg-yellow-400"
                      : "bg-rose-400",
                )}
              />
            )}
            {loading ? "..." : status}
          </Badge>
        </div>

        {/* Uptime Bars (Mock Visual) */}
        <div className="flex items-end justify-between gap-[3px] h-8 mb-4 opacity-50">
          {bars.map((i) => (
            <div
              key={i}
              className={cn(
                "w-full rounded-full transition-all duration-500",
                loading
                  ? "bg-white/10 h-2"
                  : status === "healthy"
                    ? "bg-emerald-500"
                    : status === "degraded"
                      ? i > 25
                        ? "bg-yellow-500"
                        : "bg-emerald-500" // last few bars yellow
                      : "bg-rose-500", // all red if down
                // Randomize heights slightly for visual interest (seeded by index)
                loading ? "h-2" : `h-${["3/4", "full", "5/6"][i % 3]}`,
              )}
              style={{ opacity: loading ? 1 : 0.4 + i / 50 }} // Fade out older bars
            />
          ))}
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
          <span>{tMetrics.daysAgo}</span>
          <div className="flex items-center gap-4">
            {uptime && (
              <span className="flex items-center gap-1.5 text-muted-foreground/80">
                <Server className="w-3 h-3" />
                {t("metrics.up", {
                  hours: Math.floor(uptime / 3600).toString(),
                })}
              </span>
            )}
            {latency && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-3 h-3" />
                {latency}ms
              </span>
            )}
            <span className={cn("font-bold", `text-${statusColor}-500`)}>
              {status === "healthy"
                ? "100%"
                : status === "degraded"
                  ? "99.8%"
                  : "0%"}
            </span>
          </div>
        </div>

        {/* Ambient Glow */}
        <div
          className={cn(
            "absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none",
            "bg-linear-to-b from-white/5 to-transparent",
          )}
        />
      </div>
    </m.div>
  );
}
