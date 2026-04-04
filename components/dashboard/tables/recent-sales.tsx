/**
 * =============================================================================
 * RECENT SALES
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
import { useTranslations } from "next-intl";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { m } from "motion/react";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import {
  DashboardSaleData,
  MOCK_SALES,
  USE_MOCK_DATA,
} from "@/lib/constants/mock-data";
import {
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Clock,
  PackageOpen,
  AlertCircle,
  Package,
} from "lucide-react";
import { CHART_COLORS } from "@/lib/constants/chart-colors";

/**
 * @component RecentSales
 * @description A dense list/table of recent transactions. Redesigned with "Crystal Prismatic" aesthetic.
 *
 * Features:
 * - **Stock Status Indicators**: Visual cues for inventory levels.
 * - **Trend Analysis**: Percent changes with up/down arrows.
 * - **Glassmorphism**: Distinctive row styling on hover.
 *
 * @prop {DashboardSaleData[]} sales - Sales data to display
 */
export function RecentSales({
  sales: salesProp,
}: {
  sales?: DashboardSaleData[];
}) {
  const t = useTranslations("Dashboard.RecentSales");
  const tCommon = useTranslations("Common");
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = theme === "dark" || theme === "system";
  const chartColor = CHART_COLORS.primary; // violet-500
  const sales = salesProp ?? (USE_MOCK_DATA ? MOCK_SALES : []);

  const getStockStatus = (status: string) => {
    switch (status) {
      case "in_stock":
        return {
          icon: CheckCircle2,
          color: "text-emerald-500",
          bg: "bg-emerald-100/50 dark:bg-emerald-500/10",
          label: t("stockStatus.inStock"),
        };
      case "low_stock":
        return {
          icon: Clock,
          color: "text-amber-500",
          bg: "bg-amber-100/50 dark:bg-amber-500/10",
          label: t("stockStatus.lowStock"),
        };
      case "out_of_stock":
        return {
          icon: AlertCircle,
          color: "text-rose-500",
          bg: "bg-rose-100/50 dark:bg-rose-500/10",
          label: t("stockStatus.outOfStock"),
        };
      default:
        return {
          icon: Package,
          color: "text-slate-500",
          bg: "bg-slate-100 dark:bg-slate-800/50",
          label: t("stockStatus.unknown"),
        };
    }
  };

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.2, duration: 0.6, type: "spring", stiffness: 50 }}
      className="col-span-3 rounded-3xl border border-border/40 bg-white/80 dark:bg-card/5 backdrop-blur-2xl shadow-sm overflow-hidden group relative transition-all duration-500 hover:scale-[1.005]"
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

      <div className="relative z-10">
        <div className="p-6 border-b border-border/40 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-violet-100/50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <PackageOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                {t("title")}
              </h3>
              <p className="text-sm text-muted-foreground/80 mt-1">
                {t("description", { count: sales.length })}
              </p>
            </div>
          </div>
          <div className="px-3 py-1 rounded-full bg-white/50 dark:bg-white/5 border border-white/60 dark:border-white/10 text-xs font-medium text-violet-600 dark:text-violet-400 cursor-pointer hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-colors backdrop-blur-sm">
            {tCommon("viewAll")}
          </div>
        </div>
        <div className="p-0">
          <div className="flex flex-col">
            {sales.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-card/20">
                  <PackageOpen className="h-8 w-8 text-slate-400 dark:text-muted-foreground/40" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  {t("noSalesTitle")}
                </h3>
                <p className="max-w-xs text-sm text-muted-foreground">
                  {t("noSalesDescription")}
                </p>
              </div>
            ) : (
              <>
                {/* Header Row */}
                <div className="hidden lg:flex items-center justify-between px-6 py-3 bg-slate-50/50 dark:bg-white/5 text-xs font-semibold text-muted-foreground/60 border-b border-border/40 uppercase tracking-wider">
                  <div className="w-[30%]">{tCommon("nav.product")}</div>
                  <div className="w-[15%]">{tCommon("Labels.category")}</div>
                  <div className="w-[15%]">{t("headers.stock")}</div>
                  <div className="w-[15%]">{t("headers.trend")}</div>
                  <div className="w-[15%] text-right">{t("headers.price")}</div>
                  <div className="w-[10%] text-right">
                    {tCommon("Labels.date")}
                  </div>
                </div>

                {sales.slice(0, 8).map((sale, i) => {
                  const stock = getStockStatus(sale.stock ?? "in_stock");
                  const isTrendingUp = (sale.trend ?? 0) > 0;

                  return (
                    <div
                      key={i}
                      className="flex flex-col lg:flex-row lg:items-center justify-between p-4 px-6 hover:bg-white/40 dark:hover:bg-white/5 transition-colors border-b last:border-0 border-border/40 dark:border-white/5 group/row gap-4 lg:gap-0"
                    >
                      {/* Product Info */}
                      <div className="flex items-center gap-4 w-full lg:w-[30%]">
                        <Avatar className="h-10 w-10 border-2 border-border/50 dark:border-white/10 shadow-sm transition-transform duration-300 group-hover/row:scale-110">
                          <AvatarImage
                            src={`https://avatar.vercel.sh/${sale.product}`}
                            alt={t("altAvatar")}
                          />
                          <AvatarFallback className="bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 font-bold">
                            {sale.product[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="grid gap-1 overflow-hidden">
                          <p className="text-sm font-bold text-foreground leading-none truncate group-hover/row:text-violet-600 dark:group-hover/row:text-violet-400 transition-colors">
                            {sale.product}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {sale.email}
                          </p>
                        </div>
                      </div>

                      {/* Category */}
                      <div className="hidden lg:flex items-center w-[15%]">
                        <Badge
                          variant="secondary"
                          className="bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-muted-foreground/80 hover:bg-slate-200/80 dark:hover:bg-white/10 backdrop-blur-sm font-medium border-slate-200 dark:border-white/10"
                        >
                          {sale.category ?? t("categoryFallback")}
                        </Badge>
                      </div>

                      {/* Stock Status */}
                      <div className="flex items-center gap-2 lg:w-[15%]">
                        <div
                          className={cn(
                            "flex items-center justify-center p-1 rounded-full",
                            stock.bg,
                          )}
                        >
                          <stock.icon
                            className={cn("w-3.5 h-3.5", stock.color)}
                          />
                        </div>
                        <span className="text-xs font-medium text-muted-foreground lg:hidden">
                          {stock.label}
                        </span>
                      </div>

                      {/* Trend */}
                      <div className="flex items-center gap-2 w-full lg:w-[15%]">
                        <div
                          className={cn(
                            "flex items-center gap-1 text-xs font-bold",
                            isTrendingUp ? "text-emerald-600" : "text-rose-600",
                          )}
                        >
                          {isTrendingUp ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                          {Math.abs(sale.trend ?? 0)}%
                        </div>
                      </div>

                      {/* Price/Amount */}
                      <div className="flex items-center justify-end lg:w-[15%]">
                        <span className="text-sm font-bold text-foreground font-mono">
                          {sale.amount}
                        </span>
                      </div>

                      {/* Date */}
                      <div className="flex items-center justify-end lg:w-[10%] text-xs font-medium text-muted-foreground/60">
                        {sale.date}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      </div>
    </m.div>
  );
}
