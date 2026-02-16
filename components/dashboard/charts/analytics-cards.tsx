/**
 * =============================================================================
 * ANALYTICS CARDS - CLIENT COMPONENT
 * =============================================================================
 *
 * Specialized card components for the Analytics page that match the
 * "Crystal Prismatic" design system.
 *
 * Features:
 * - Glassmorphism effects with iridescent shine/gradients
 * - Framer Motion entry animations
 * - Specialized visual data representation (Traffic Sources & User Growth)
 *
 * @see app/(protected)/dashboard/analytics/page.tsx
 */

"use client";

import { m } from "motion/react";
import { PieChart, BarChart3, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { USE_MOCK_DATA } from "@/lib/constants/mock-data";
import { CHART_COLORS } from "@/lib/constants/chart-colors";

// =============================================================================
// TYPES
// =============================================================================

export interface TrafficSource {
  name: string;
  value: number;
  color: string;
}

export interface UserGrowthData {
  period: string;
  users: number;
  growth: number;
}

// =============================================================================
// TRAFFIC SOURCES CARD
// =============================================================================

/**
 * Traffic Sources Card component.
 */
export function TrafficSourcesCard({ data = [] }: { data?: TrafficSource[] }) {
  const chartColor = CHART_COLORS.indigo; // indigo-500
  const hasData = data.length > 0;

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.1, duration: 0.6, type: "spring", stiffness: 50 }}
      className="relative overflow-hidden rounded-3xl border border-white/80 bg-linear-to-br from-white/80 via-white/60 to-indigo-100/50 backdrop-blur-2xl p-6 shadow-sm group hover:scale-[1.01] transition-all duration-500"
      style={{
        boxShadow: `0 8px 32px -8px ${chartColor}20`,
      }}
    >
      {/* Iridescent Shine Effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          background: `linear-gradient(105deg, transparent 40%, ${chartColor}10 45%, white 50%, ${chartColor}10 55%, transparent 60%)`,
          backgroundSize: "200% 100%",
          animation: "shimmer 2s infinite linear",
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-6">
          <div className="p-2 rounded-xl bg-indigo-100/50 text-indigo-600">
            <PieChart className="h-4 w-4" />
          </div>
          <h3 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
            Traffic Sources
          </h3>
        </div>

        {!USE_MOCK_DATA && !hasData ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <PieChart className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              No traffic data
            </h3>
            <p className="max-w-xs text-sm text-slate-500">
              Traffic source analysis will appear here once data is available.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {data.map((source) => (
              <div
                key={source.name}
                className="flex items-center gap-4 group/item"
              >
                <div
                  className="h-3 w-3 rounded-full ring-2 ring-white shadow-sm"
                  style={{ backgroundColor: source.color }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-sm font-medium text-slate-700 truncate group-hover/item:text-indigo-600 transition-colors">
                      {source.name}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {source.value}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <m.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${source.value}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className="h-full rounded-full shadow-sm"
                      style={{
                        backgroundColor: source.color,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </m.div>
  );
}

// =============================================================================
// USER GROWTH CARD
// =============================================================================

/**
 * User Growth Card component.
 */
export function UserGrowthCard({ data = [] }: { data?: UserGrowthData[] }) {
  const chartColor = "#10b981"; // emerald-500
  const hasData = data.length > 0;

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.2, duration: 0.6, type: "spring", stiffness: 50 }}
      className="relative overflow-hidden rounded-3xl border border-white/80 bg-linear-to-br from-white/80 via-white/60 to-emerald-100/50 backdrop-blur-2xl p-6 shadow-sm group hover:scale-[1.01] transition-all duration-500"
      style={{
        boxShadow: `0 8px 32px -8px ${chartColor}20`,
      }}
    >
      {/* Iridescent Shine Effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          background: `linear-gradient(105deg, transparent 40%, ${chartColor}10 45%, white 50%, ${chartColor}10 55%, transparent 60%)`,
          backgroundSize: "200% 100%",
          animation: "shimmer 2s infinite linear",
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-6">
          <div className="p-2 rounded-xl bg-emerald-100/50 text-emerald-600">
            <BarChart3 className="h-4 w-4" />
          </div>
          <h3 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
            User Growth
          </h3>
        </div>

        {!USE_MOCK_DATA && !hasData ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <BarChart3 className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              No growth data
            </h3>
            <p className="max-w-xs text-sm text-slate-500">
              User growth metrics will appear here once data is collected.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {data.map((period, i) => (
              <m.div
                key={period.period}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * i }}
                className="flex items-center justify-between py-3 border-b border-black/5 last:border-0 hover:bg-white/40 px-3 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-slate-500 w-16">
                    {period.period}
                  </span>
                  <span className="text-lg font-bold font-heading text-slate-800">
                    {period.users}
                  </span>
                </div>
                <div
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border",
                    period.growth >= 20
                      ? "bg-emerald-100/50 text-emerald-700 border-emerald-200"
                      : "bg-blue-100/50 text-blue-700 border-blue-200",
                  )}
                >
                  {period.growth >= 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {period.growth.toFixed(1)}%
                </div>
              </m.div>
            ))}
          </div>
        )}
      </div>
    </m.div>
  );
}
