/**
 * =============================================================================
 * ACTIVITY CHART
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { m } from "motion/react";
import { CHART_COLORS } from "@/lib/constants/chart-colors";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";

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
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const chartColor = CHART_COLORS.sky[500];

  return (
    <m.div
      initial={{ opacity: 0, x: 20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.2, duration: 0.6, type: "spring", stiffness: 50 }}
      className="col-span-3 rounded-3xl border border-border/40 bg-white/80 dark:bg-card/5 backdrop-blur-2xl pt-6 px-6 pb-0 shadow-sm group relative overflow-hidden transition-all duration-500 hover:scale-[1.01]"
      style={{
        boxShadow: mounted
          ? `0 8px 32px -8px ${chartColor}${isDark ? "20" : "40"}`
          : undefined,
      }}
    >
      {/* Iridescent Shine Effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          backgroundImage: mounted
            ? `linear-gradient(105deg, transparent 40%, ${chartColor}${isDark ? "05" : "10"} 45%, ${isDark ? "rgba(255,255,255,0.05)" : "white"} 50%, ${chartColor}${isDark ? "05" : "10"} 55%, transparent 60%)`
            : undefined,
          backgroundSize: "200% 100%",
          animation: "shimmer 2s infinite linear",
        }}
      />

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-500">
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
              <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                Weekly Activity
              </h3>
            </div>
          </div>
        </div>

        <div className="flex-1 w-full min-h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ bottom: 18 }}>
              <Tooltip
                cursor={{
                  fill: isDark
                    ? "rgba(255,255,255,0.05)"
                    : CHART_COLORS.slate[100],
                  radius: 4,
                }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-2xl border border-border/50 bg-background/95 backdrop-blur-xl p-3 shadow-xl">
                        <span className="text-[0.65rem] uppercase text-muted-foreground font-semibold">
                          Activity
                        </span>
                        <span className="font-bold text-foreground block font-heading text-lg">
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
                stroke={isDark ? "#475569" : "#94a3b8"}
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
