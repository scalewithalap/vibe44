"use client";

import { m, type Variants } from "motion/react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ShieldAlert,
  Ban,
  Gauge,
  KeyRound,
  Webhook,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

// FadeInStagger pattern (required for grids — frontend SKILL)
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50 } },
};

// Extracted from backend Action result types
interface SecurityStat {
  current: number;
  delta: number;
}

interface SecurityOverview {
  failedLogins: SecurityStat;
  bruteForce: SecurityStat;
  rateLimitViolations: SecurityStat;
  mfaChanges: SecurityStat;
  webhookFailures: SecurityStat;
}

export function SecurityStats({
  overview,
}: {
  overview: SecurityOverview | undefined;
}) {
  const t = useTranslations("SuperAdmin.security");

  const stats = [
    { key: "failedLogins", icon: ShieldAlert, data: overview?.failedLogins },
    { key: "bruteForce", icon: Ban, data: overview?.bruteForce },
    {
      key: "rateLimitViolations",
      icon: Gauge,
      data: overview?.rateLimitViolations,
    },
    { key: "mfaChanges", icon: KeyRound, data: overview?.mfaChanges },
    { key: "webhookFailures", icon: Webhook, data: overview?.webhookFailures },
  ] as const;

  return (
    <m.div
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-5"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {stats.map(({ key, icon: Icon, data }) => (
        <m.div key={key} variants={itemVariants}>
          {/* Glass 2.0 card — matches system/page.tsx DependencyCard */}
          <Card className="border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm transition-all hover:bg-white/60 dark:hover:bg-black/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-heading text-muted-foreground">
                {t(`stats.${key}`)}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-heading">
                {data?.current ?? 0}
              </div>
              <DeltaIndicator delta={data?.delta ?? 0} />
            </CardContent>
          </Card>
        </m.div>
      ))}
    </m.div>
  );
}

function DeltaIndicator({ delta }: { delta: number }) {
  const t = useTranslations("SuperAdmin.security");
  if (delta === 0)
    return (
      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
        <Minus className="h-3 w-3" /> {t("stats.noChange")}
      </p>
    );

  // For security metrics, increase = bad (red), decrease = good (green)
  const isNegative = delta > 0;
  return (
    <p
      className={`text-xs flex items-center gap-1 mt-1 ${isNegative ? "text-rose-500" : "text-emerald-500"}`}
    >
      {isNegative ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
      )}
      {Math.abs(delta)}% {t("stats.vsPrevious")}
    </p>
  );
}
