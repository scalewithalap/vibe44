/**
 * =============================================================================
 * OVERVIEW CHART
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

// =============================================================================
// IMPORTS
// =============================================================================
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { m } from "motion/react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { CHART_COLORS } from "@/lib/constants/chart-colors";

// Fallback data
const defaultData = [
  { name: "Day 1", total: 0 },
  { name: "Day 7", total: 0 },
  { name: "Day 14", total: 0 },
  { name: "Day 21", total: 0 },
  { name: "Day 28", total: 0 },
];

export interface RevenueDataPoint {
  name: string;
  total: number;
}

interface OverviewChartProps {
  data?: RevenueDataPoint[];
  total?: string;
  change?: string;
  trend?: "up" | "down";
}

/**
 * @component OverviewChart
 * @description Displays Total Revenue with a gradient area chart.
 *
 * Features:
 * - **Crystal Prismatic**: Glassmorphism with colored ambient shadows.
 * - **Animations**: Entry animation using Framer Motion.
 * - **Interactive**: Custom Tooltip for detailed data points.
 *
 * @prop {RevenueDataPoint[]} data - Chart data
 * @prop {string} total - Total revenue string
 * @prop {string} change - Percentage change string
 * @prop {string} trend - Trend direction ("up" | "down")
 */

export function OverviewChart({
  data = defaultData,
  total = "$0",
  change = "0%",
  trend = "up",
}: OverviewChartProps) {
  const isPositive = trend === "up";
  const chartColor = isPositive ? CHART_COLORS.success : CHART_COLORS.danger; // emerald-500 or rose-500

  return (
    <m.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, type: "spring", stiffness: 50 }}
      className="col-span-4 lg:col-span-5 relative overflow-hidden rounded-3xl border border-white/80 bg-linear-to-br from-white/80 via-white/60 to-emerald-100/50 backdrop-blur-2xl p-6 shadow-sm group hover:scale-[1.01] transition-all duration-500"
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
        <div className="mb-6 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-emerald-100/50 text-emerald-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-dollar-sign h-5 w-5"
              >
                <line x1="12" x2="12" y1="2" y2="22" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
                Total Revenue
              </h3>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-bold font-heading tracking-tight text-slate-900">
                  {total}
                </span>
              </div>
            </div>
          </div>
          <div
            className={cn(
              "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-sm",
              isPositive
                ? "bg-emerald-100/50 text-emerald-700 border-emerald-200"
                : "bg-rose-100/50 text-rose-700 border-rose-200",
            )}
          >
            {isPositive ? (
              <TrendingUp className="size-3.5" />
            ) : (
              <TrendingDown className="size-3.5" />
            )}
            {change}
            <span className="text-slate-400 font-medium ml-1">
              vs last period
            </span>
          </div>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="name"
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value}`}
                tickMargin={10}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-2xl border border-white/50 bg-white/80 backdrop-blur-xl p-3 shadow-xl">
                        <div className="flex flex-col">
                          <span className="text-[0.65rem] uppercase text-muted-foreground font-semibold">
                            Revenue
                          </span>
                          <span className="text-lg font-bold text-slate-900 font-heading">
                            ${Number(payload[0].value).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke={chartColor}
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorTotal)"
                activeDot={{
                  r: 6,
                  strokeWidth: 4,
                  stroke: "#fff",
                  fill: chartColor,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </m.div>
  );
}
