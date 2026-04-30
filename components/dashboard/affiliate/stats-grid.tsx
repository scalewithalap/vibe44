/**
 * =============================================================================
 * STATS GRID
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

import { DollarSign, MousePointer, Users, TrendingUp } from "lucide-react";
import { GlowCard } from "@/components/ui/glow-card";
import { useTranslations } from "next-intl";
import { config } from "@/lib/config";

interface StatsGridProps {
  stats: {
    totalClicks: number;
    totalConversions: number;
    totalEarnings: number;
    pendingEarnings: number;
    conversionRate: number;
  };
}

/**
 * Stats Grid component.
 */
export function StatsGrid({ stats }: StatsGridProps) {
  const t = useTranslations("Dashboard.Affiliate");
  const minimumPayoutThreshold =
    config.affiliate.minimumPayoutThresholdInCents;
  const minimumPayoutAmount = minimumPayoutThreshold / 100;

  return (
    <div className="grid gap-6 md:grid-cols-4">
      {/* TOTAL CLICKS (Blue) */}
      <GlowCard color="blue">
        <div className="flex flex-col justify-between h-full space-y-4">
          <div className="flex justify-between items-start">
            <div className="flex flex-col space-y-1">
              <span className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
                {t("stats.totalClicks")}
              </span>
              <div className="text-3xl font-bold text-slate-900 tracking-tight font-heading">
                {stats?.totalClicks?.toLocaleString() ?? 0}
              </div>
            </div>
            <div className="flex items-center justify-center p-3 rounded-2xl bg-white/50 dark:bg-white/5 shadow-sm border border-white/50 dark:border-white/10 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
              <MousePointer
                className="size-6 text-blue-500"
                strokeWidth={2.5}
              />
            </div>
          </div>
        </div>
      </GlowCard>

      {/* CONVERSIONS (Green) */}
      <GlowCard color="green">
        <div className="flex flex-col justify-between h-full space-y-4">
          <div className="flex justify-between items-start">
            <div className="flex flex-col space-y-1">
              <span className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
                {t("stats.conversions")}
              </span>
              <div className="text-3xl font-bold text-slate-900 tracking-tight font-heading">
                {stats?.totalConversions ?? 0}
              </div>
            </div>
            <div className="flex items-center justify-center p-3 rounded-2xl bg-white/50 dark:bg-white/5 shadow-sm border border-white/50 dark:border-white/10 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
              <Users className="size-6 text-green-500" strokeWidth={2.5} />
            </div>
          </div>
          <div className="text-xs font-medium text-slate-500">
            {t("stats.conversionRate", { rate: stats?.conversionRate ?? 0 })}
          </div>
        </div>
      </GlowCard>

      {/* TOTAL EARNINGS (Emerald) */}
      <GlowCard color="emerald">
        <div className="flex flex-col justify-between h-full space-y-4">
          <div className="flex justify-between items-start">
            <div className="flex flex-col space-y-1">
              <span className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
                {t("stats.totalEarnings")}
              </span>
              <div className="text-3xl font-bold text-slate-900 tracking-tight font-heading">
                ${((stats?.totalEarnings ?? 0) / 100).toFixed(2)}
              </div>
            </div>
            <div className="flex items-center justify-center p-3 rounded-2xl bg-white/50 dark:bg-white/5 shadow-sm border border-white/50 dark:border-white/10 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
              <DollarSign
                className="size-6 text-emerald-500"
                strokeWidth={2.5}
              />
            </div>
          </div>
        </div>
      </GlowCard>

      {/* PENDING EARNINGS (Amber) */}
      <GlowCard color="amber">
        <div className="flex flex-col justify-between h-full space-y-4">
          <div className="flex justify-between items-start">
            <div className="flex flex-col space-y-1">
              <span className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
                {t("stats.pendingEarnings")}
              </span>
              <div className="text-3xl font-bold text-slate-900 tracking-tight font-heading">
                ${((stats?.pendingEarnings ?? 0) / 100).toFixed(2)}
              </div>
            </div>
            <div className="flex items-center justify-center p-3 rounded-2xl bg-white/50 dark:bg-white/5 shadow-sm border border-white/50 dark:border-white/10 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
              <TrendingUp className="size-6 text-amber-500" strokeWidth={2.5} />
            </div>
          </div>
          <div className="text-xs font-medium text-slate-500">
            {(stats?.pendingEarnings ?? 0) >= minimumPayoutThreshold
              ? t("stats.readyForPayout")
              : t("stats.minPayout", { amount: minimumPayoutAmount })}
          </div>
        </div>
      </GlowCard>
    </div>
  );
}
