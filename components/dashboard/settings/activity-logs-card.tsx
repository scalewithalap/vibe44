/**
 * =============================================================================
 * ACTIVITY LOGS CARD
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useTranslations, useFormatter } from "next-intl";
import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Activity } from "lucide-react";

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

interface ActivityLog {
  id: string;
  action: string;
  description: string | null;
  ipAddress: string | null;
  createdAt: string;
}

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * @component ActivityLogsCard
 * @description Displays a timeline of account actions for security auditing.
 *
 * Features:
 * - **Auto-Formatting**: formatAction() converts snake_case to Title Case.
 * - **Relative Time**: "Just now", "2 hours ago" helper.
 * - **Smart Badges**: "Crystal Pill" styled badges with status colors (Emerald/Rose).
 * - **Visuals**: "Crystal Prismatic" style with Emerald/Green theme.
 */
export function ActivityLogsCard() {
  const t = useTranslations("Dashboard.Security.ActivityLogs");
  const tCommon = useTranslations("Common");
  const format = useFormatter();
  // --- STATE ---
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch("/api/user/activity");
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (error) {
      console.error("Failed to fetch activity logs:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Format action for display
  const formatAction = (action: string) => {
    return action
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return tCommon("Time.justNow");
    if (diffMins < 60) return t("time.minutesAgo", { count: diffMins });
    if (diffHours < 24) return t("time.hoursAgo", { count: diffHours });
    if (diffDays < 7) return t("time.daysAgo", { count: diffDays });
    return format.dateTime(date, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Determine status from action type
  const getStatus = (action: string): "success" | "warning" => {
    const warningActions = [
      "failed_login",
      "password_reset_request",
      "api_key_deleted",
    ];
    return warningActions.includes(action) ? "warning" : "success";
  };

  if (loading) {
    return (
      <Card className="border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm h-full">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      className="rounded-3xl border border-white/80 p-6 backdrop-blur-2xl transition-all duration-500 hover:scale-[1.01] hover:bg-white/80 shadow-xl min-h-[500px] relative overflow-hidden group"
      style={{
        boxShadow: `0 8px 32px -8px rgba(16, 185, 129, 0.2)`,
        background: `linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.6) 60%, rgba(16, 185, 129, 0.1) 100%)`,
      }}
    >
      {/* Iridescent Shine Effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          background: `linear-gradient(105deg, transparent 40%, rgba(16, 185, 129, 0.1) 45%, white 50%, rgba(16, 185, 129, 0.1) 55%, transparent 60%)`,
          backgroundSize: "200% 100%",
          animation: "shimmer 2s infinite linear",
        }}
      />

      {/* Subtle Mesh Gradient Background */}
      <div
        className="absolute -top-20 -right-20 h-64 w-64 rounded-full opacity-20 blur-3xl transition-transform duration-700 group-hover:scale-150"
        style={{ background: "#10b981" }} // Emerald-500
      />

      <div className="flex items-center gap-4 mb-6 relative z-10">
        <div className="flex items-center justify-center p-3 rounded-2xl bg-white/50 shadow-sm border border-white/50 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
          <Activity className="size-6 text-emerald-600" strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-xl font-bold font-heading text-slate-900 tracking-tight">
            {t("title")}
          </h3>
          <p className="text-sm font-semibold tracking-wide text-slate-500 uppercase font-heading">
            {t("subtitle")}
          </p>
        </div>
      </div>
      <CardContent className="relative z-10 p-0">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Activity className="h-10 w-10 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground font-body">
              {t("empty.title")}
            </p>
            <p className="text-xs text-muted-foreground/70 font-body">
              {t("empty.description")}
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[250px] pr-4">
            <div className="space-y-4">
              {logs.map((log) => {
                const status = getStatus(log.action);
                return (
                  <div
                    key={log.id}
                    className="flex items-start justify-between pt-2 pb-4 border-b border-white/5 last:border-0 last:pb-0"
                  >
                    <div className="space-y-1">
                      <p className="text-md font-medium leading-none font-heading">
                        {formatAction(log.action)}
                      </p>
                      <div className="flex items-center font-body gap-2 text-sm text-muted-foreground">
                        {log.ipAddress && <span>{log.ipAddress}</span>}
                        {log.description && (
                          <>
                            {log.ipAddress && <span>•</span>}
                            <span className="truncate max-w-[150px] sm:max-w-[250px]">
                              {log.description}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 justify-between h-full">
                      <span className="text-sm text-muted-foreground font-body">
                        {formatRelativeTime(log.createdAt)}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-heading font-medium border backdrop-blur-md transition-colors ${
                          status === "warning"
                            ? "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
                            : "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            status === "warning"
                              ? "bg-rose-500"
                              : "bg-emerald-500"
                          }`}
                        />
                        {status === "warning"
                          ? t("status.warning")
                          : t("status.success")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </div>
  );
}
