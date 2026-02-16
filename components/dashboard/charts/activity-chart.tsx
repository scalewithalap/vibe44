/**
 * =============================================================================
 * ACTIVITY CHART
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { m } from "motion/react";
import { CHART_COLORS } from "@/lib/constants/chart-colors";

/**
 * Default fallback data when no real data is available.
 */
const defaultData = [
  { name: "Sun", total: 0 },
  { name: "Mon", total: 0 },
  { name: "Tue", total: 0 },
  { name: "Wed", total: 0 },
  { name: "Thu", total: 0 },
  { name: "Fri", total: 0 },
  { name: "Sat", total: 0 },
];

export interface ActivityDataPoint {
  name: string;
  total: number;
}

interface ActivityChartProps {
  data?: ActivityDataPoint[];
}

/**
 * @component ActivityChart
 * @description Displays daily activity/usage metrics using a bar chart. Redesigned with "Crystal Prismatic" aesthetic.
 *
 * @prop {ActivityDataPoint[]} data - Array of data points (default: defaultData)
 */
export function ActivityChart({ data = defaultData }: ActivityChartProps) {
  const chartColor = "#0ea5e9"; // sky-500

  return (
    <m.div
      initial={{ opacity: 0, x: 20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.2, duration: 0.6, type: "spring", stiffness: 50 }}
      className="col-span-3 rounded-3xl border border-white/80 bg-linear-to-br from-white/80 via-white/60 to-sky-100/50 backdrop-blur-2xl pt-6 px-6 pb-0 shadow-sm group relative overflow-hidden transition-all duration-500 hover:scale-[1.01]"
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

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-sky-100/50 text-sky-600">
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
                className="lucide lucide-activity h-5 w-5"
              >
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
                Weekly Activity
              </h3>
            </div>
          </div>
        </div>

        <div className="flex-1 w-full min-h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ bottom: 18 }}>
              <Tooltip
                cursor={{ fill: CHART_COLORS.slate[100], radius: 4 }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-2xl border border-white/50 bg-white/80 backdrop-blur-xl p-3 shadow-xl">
                        <span className="text-[0.65rem] uppercase text-muted-foreground font-semibold">
                          Activity
                        </span>
                        <span className="font-bold text-slate-900 block font-heading text-lg">
                          {payload[0].value}
                        </span>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <XAxis
                dataKey="name"
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                dy={-10}
              />
              <Bar
                dataKey="total"
                fill={chartColor}
                radius={[4, 4, 0, 0]}
                barSize={32}
                className="fill-sky-500 transition-all duration-300 hover:opacity-80"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </m.div>
  );
}
