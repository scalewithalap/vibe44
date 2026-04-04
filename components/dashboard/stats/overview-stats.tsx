/**
 * =============================================================================
 * OVERVIEW STATS
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

// =============================================================================
// IMPORTS
// =============================================================================
import { m } from "motion/react";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Eye,
  Users,
  MousePointerClick,
  ShoppingBag,
  DollarSign,
  Activity,
  CreditCard,
  LucideIcon,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";

const sparklineData = [
  { value: 400 },
  { value: 300 },
  { value: 500 },
  { value: 280 },
  { value: 590 },
  { value: 320 },
  { value: 600 },
  { value: 400 },
  { value: 500 },
  { value: 700 },
];

const iconMap: Record<string, LucideIcon> = {
  Eye,
  Users,
  MousePointerClick,
  ShoppingBag,
  DollarSign,
  Activity,
  CreditCard,
};

export interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: string;
  chartColor: string;
}

// Fixed: Define Icon rendering component outside
const DynamicIcon = ({
  name,
  className,
  style,
  strokeWidth,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
  strokeWidth?: number;
}) => {
  const Icon = iconMap[name] || Eye;
  return <Icon className={className} style={style} strokeWidth={strokeWidth} />;
};

function CrystalCard({
  stat,
  index,
}: {
  stat: MetricCardProps;
  index: number;
}) {
  const isPositive = stat.trend === "up";

  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        delay: index * 0.1,
        duration: 0.6,
        type: "spring",
        stiffness: 50,
      }}
      className="group relative overflow-hidden rounded-3xl border border-border/40 p-4 md:p-6 backdrop-blur-2xl transition-all duration-500 hover:scale-[1.02] bg-white/80 dark:bg-card/5 hover:bg-white/10 dark:hover:bg-card/20"
      style={{
        boxShadow: mounted
          ? `0 8px 32px -8px ${stat.chartColor}${isDark ? "20" : "40"}`
          : undefined,
        background: mounted
          ? isDark
            ? `linear-gradient(135deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.01) 60%, ${stat.chartColor}15 100%)`
            : `linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.6) 60%, ${stat.chartColor}40 100%)`
          : undefined,
      }}
    >
      {/* Iridescent Shine Effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(105deg, transparent 40%, ${stat.chartColor}20 45%, white 50%, ${stat.chartColor}20 55%, transparent 60%)`,
          backgroundSize: "200% 100%",
          animation: "shimmer 2s infinite linear",
        }}
      />

      {/* Subtle Mesh Gradient Background */}
      <div
        className="absolute -top-20 -right-20 h-64 w-64 rounded-full opacity-20 blur-3xl transition-transform duration-700 group-hover:scale-150"
        style={{ background: stat.chartColor }}
      />

      <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
        {/* Header content */}
        <div className="flex justify-between items-start">
          <div className="flex flex-col space-y-1">
            <span className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
              {stat.title}
            </span>
            <h3 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight font-heading">
              {stat.value}
            </h3>
          </div>

          <div className="flex items-center justify-center p-3 rounded-2xl bg-muted/20 dark:bg-white/5 shadow-sm border border-border/20 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
            <DynamicIcon
              name={stat.icon}
              className="size-6"
              style={{ color: stat.chartColor }}
              strokeWidth={2.5}
            />
          </div>
        </div>

        {/* Sparkline & Trend */}
        <div className="flex items-end justify-between gap-4">
          {/* Trend Badge */}
          <div className="flex flex-col justify-end pb-1">
            <div
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border backdrop-blur-sm transition-colors duration-300",
                isPositive
                  ? "bg-emerald-100/50 text-emerald-700 border-emerald-200"
                  : "bg-rose-100/50 text-rose-700 border-rose-200",
              )}
            >
              {isPositive ? (
                <ArrowUpRight className="size-3.5" strokeWidth={3} />
              ) : (
                <ArrowDownRight className="size-3.5" strokeWidth={3} />
              )}
              {stat.change}
            </div>
            <span className="text-[10px] font-medium text-muted-foreground/60 mt-1.5 ml-1">
              vs last month
            </span>
          </div>

          {/* Chart */}
          <div className="h-14 w-28 -mr-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData}>
                <defs>
                  <linearGradient
                    id={`gradient-crystal-${index}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={stat.chartColor}
                      stopOpacity={0.5}
                    />
                    <stop
                      offset="100%"
                      stopColor={stat.chartColor}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={stat.chartColor}
                  strokeWidth={3}
                  fill={`url(#gradient-crystal-${index})`}
                  isAnimationActive={true}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </m.div>
  );
}

/**
 * @component OverviewStats
 * @description Displays a grid of key metrics cards with sparkline charts.
 *
 * Design:
 * - **Crystal Prismatic**: Glassmorphism with colored ambient shadows.
 * - **Animations**: Staggered entry validation and hover "shine" effects.
 *
 * @prop {MetricCardProps[]} data - Array of metric data to display.
 */
export function OverviewStats({ data }: { data: MetricCardProps[] }) {
  return (
    <div className="grid gap-3 md:gap-6 md:grid-cols-2 lg:grid-cols-4">
      {data.map((stat, index) => (
        <CrystalCard key={index} stat={stat} index={index} />
      ))}
    </div>
  );
}
