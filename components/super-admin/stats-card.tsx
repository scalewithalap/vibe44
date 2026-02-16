/**
 * =============================================================================
 * STATS CARD
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface AdminStatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  loading?: boolean;
  className?: string;
}

/**
 * Admin Stats Card component.
 */
export function AdminStatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  loading,
  className,
}: AdminStatsCardProps) {
  return (
    <Card
      className={cn(
        "border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm hover:bg-white/60 dark:hover:bg-black/60 transition-all duration-300",
        className,
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium font-heading text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            <div className="h-8 w-24 bg-muted/50 rounded animate-pulse" />
            <div className="h-3 w-16 bg-muted/50 rounded animate-pulse" />
          </div>
        ) : (
          <div className="space-y-1">
            <div className="text-2xl font-bold tracking-tight">{value}</div>
            {(subtitle || trendValue) && (
              <div className="flex items-center text-xs">
                {trendValue && (
                  <span
                    className={cn(
                      "mr-2 font-medium",
                      trend === "up" && "text-emerald-500",
                      trend === "down" && "text-rose-500",
                      trend === "neutral" && "text-muted-foreground",
                    )}
                  >
                    {trendValue}
                  </span>
                )}
                {subtitle && (
                  <span className="text-muted-foreground">{subtitle}</span>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
