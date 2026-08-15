/**
 * =============================================================================
 * ROI CALCULATOR (V2)
 * =============================================================================
 *
 * UI Component.
 * Multi-axis ROI calculator grounded in real-world value props:
 * - Feature complexity sliders (mapped to real engineering hours)
 * - Developer hourly rate
 * - Legal cost avoidance
 * - Agency arbitrage (price per client project)
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { Slider } from "@/components/ui/slider";
import { m, AnimatePresence } from "motion/react";
import { useTranslations } from "next-intl";
import {
  Calculator,
  Clock,
  DollarSign,
  Users,
  TrendingUp,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { SectionHeader } from "@/components/marketing/common/section-header";
import { cn } from "@/lib/utils";

// Hours to build each feature from scratch, based on README data
const FEATURE_HOURS = {
  auth: 40, // Multi-tenancy, RBAC, session management
  payments: 80, // Universal adapter (40h migration alone + initial build)
  ai: 160, // RAG pipeline, chat, embeddings (2–4 weeks)
  ui: 120, // Premium design system (months, conservatively 3 weeks)
  security: 60, // RLS, rate limiting, circuit breakers, audit
  admin: 40, // Admin dashboard + CMS
  affiliate: 20, // Affiliate + referral system
  i18n: 24, // Internationalization (3 languages)
  legal: 8, // AI legal generator (vs hours of research + $2-5K lawyer)
};

// Legal cost avoidance (from README: $2k-$5k legal fees)
const LEGAL_COST_SAVED = 3500;

// Base price (Starter tier base)
const BASE_PRICE = 197;

type Tab = "developer" | "agency";

function AnimatedNumber({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const [displayed, setDisplayed] = React.useState(value);
  const prev = React.useRef(value);

  React.useEffect(() => {
    const start = prev.current;
    const end = value;
    const diff = end - start;
    if (diff === 0) return;

    const duration = 600;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(start + diff * ease));
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
    prev.current = value;
  }, [value]);

  return (
    <span>
      {prefix}
      {displayed.toLocaleString()}
      {suffix}
    </span>
  );
}

/**
 * @component RoiCalculator
 * @description Multi-axis ROI calculator grounded in real-world value props.
 */
export function RoiCalculator() {
  const t = useTranslations("Roi");
  const tLanding = useTranslations("LandingPage");

  const [tab, setTab] = React.useState<Tab>("developer");
  const [hourlyRate, setHourlyRate] = React.useState([150]);
  const [developers, setDevelopers] = React.useState([1]);
  const [clientProjects, setClientProjects] = React.useState([3]);
  const [projectRate, setProjectRate] = React.useState([5000]);
  const [includeLegal, setIncludeLegal] = React.useState(true);

  // All features enabled by default; user can toggle
  const [features, setFeatures] = React.useState<
    Record<keyof typeof FEATURE_HOURS, boolean>
  >({
    auth: true,
    payments: true,
    ai: true,
    ui: true,
    security: true,
    admin: true,
    affiliate: false,
    i18n: false,
    legal: true,
  });

  const toggleFeature = (key: keyof typeof FEATURE_HOURS) => {
    setFeatures((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const totalHoursSaved = Object.entries(features).reduce(
    (acc, [key, enabled]) => {
      return (
        acc + (enabled ? FEATURE_HOURS[key as keyof typeof FEATURE_HOURS] : 0)
      );
    },
    0,
  );

  const devValue = totalHoursSaved * hourlyRate[0] * developers[0];
  const legalValue = includeLegal && features.legal ? LEGAL_COST_SAVED : 0;
  const agencyValue = clientProjects[0] * projectRate[0];

  const totalROI =
    tab === "developer"
      ? devValue + legalValue - BASE_PRICE
      : agencyValue - BASE_PRICE;

  const roiMultiple =
    tab === "developer"
      ? Math.max(0, Math.round((devValue + legalValue) / BASE_PRICE))
      : Math.max(0, Math.round(agencyValue / BASE_PRICE));

  const costPerHour =
    totalHoursSaved > 0 ? (BASE_PRICE / totalHoursSaved).toFixed(2) : "—";

  const ALL_FEATURES = Object.keys(FEATURE_HOURS) as Array<
    keyof typeof FEATURE_HOURS
  >;

  return (
    <section
      id="roi"
      className="py-24 bg-slate-50 dark:bg-slate-950 relative overflow-hidden"
    >
      {/* Decorative background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 md:px-8 max-w-7xl relative z-10">
        <SectionHeader
          icon={Calculator}
          pill={t("calculatorPill")}
          title={tLanding("roiTitle")}
          description={tLanding("roiDescription")}
        />

        {/* Tab Toggle */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-1 shadow-sm gap-1">
            {(["developer", "agency"] as Tab[]).map((t_) => (
              <button
                key={t_}
                onClick={() => setTab(t_)}
                className={cn(
                  "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                  tab === t_
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t_ === "developer" ? (
                  <Users className="w-4 h-4" />
                ) : (
                  <TrendingUp className="w-4 h-4" />
                )}
                {t_ === "developer" ? t("tabDeveloper") : t("tabAgency")}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-[1.3fr_1fr] gap-8 items-start">
          {/* === LEFT: Controls === */}
          <div className="bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 space-y-8">
            <AnimatePresence mode="wait">
              {tab === "developer" ? (
                <m.div
                  key="dev"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-8"
                >
                  {/* Hourly Rate */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="font-medium text-sm text-foreground flex items-center gap-2">
                        <Clock className="w-4 h-4 text-primary" />
                        {t("rateLabel")}
                      </label>
                      <span className="font-mono font-bold text-primary text-sm bg-primary/10 px-2.5 py-1 rounded-lg">
                        ${hourlyRate[0]}/hr
                      </span>
                    </div>
                    <Slider
                      value={hourlyRate}
                      onValueChange={setHourlyRate}
                      min={20}
                      max={500}
                      step={10}
                      className="py-2"
                    />
                    <p className="text-xs text-muted-foreground">
                      {t("rateDesc")}
                    </p>
                  </div>

                  {/* Team Size */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="font-medium text-sm text-foreground flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" />
                        {t("devLabel")}
                      </label>
                      <span className="font-mono font-bold text-primary text-sm bg-primary/10 px-2.5 py-1 rounded-lg">
                        {developers[0]}{" "}
                        {developers[0] === 1
                          ? t("devSingular")
                          : t("devPlural")}
                      </span>
                    </div>
                    <Slider
                      value={developers}
                      onValueChange={setDevelopers}
                      min={1}
                      max={12}
                      step={1}
                      className="py-2"
                    />
                    <p className="text-xs text-muted-foreground">
                      {t("devDesc")}
                    </p>
                  </div>

                  {/* Feature Toggles */}
                  <div className="space-y-3">
                    <label className="font-medium text-sm text-foreground flex items-center gap-2">
                      <Zap className="w-4 h-4 text-primary" />
                      {t("featuresLabel")}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ALL_FEATURES.map((key) => (
                        <button
                          key={key}
                          onClick={() => toggleFeature(key)}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-all duration-200 text-left min-w-0",
                            features[key]
                              ? "border-primary/30 bg-primary/5 text-primary"
                              : "border-slate-200/60 dark:border-slate-800/60 bg-slate-50 dark:bg-slate-900 text-muted-foreground",
                          )}
                        >
                          <div
                            className={cn(
                              "w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0",
                              features[key]
                                ? "border-primary bg-primary"
                                : "border-slate-300 dark:border-slate-700",
                            )}
                          >
                            {features[key] && (
                              <div className="w-1.5 h-1.5 bg-white rounded-full" />
                            )}
                          </div>
                          <span className="truncate">
                            {t(`feature_${key}`)}
                          </span>
                          <span className="ml-auto font-mono text-[10px] opacity-60 shrink-0">
                            {FEATURE_HOURS[key]}h
                          </span>
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {t("featuresDesc")}
                    </p>
                  </div>
                </m.div>
              ) : (
                <m.div
                  key="agency"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-8"
                >
                  {/* Client Projects */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="font-medium text-sm text-foreground flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-primary" />
                        {t("projectsLabel")}
                      </label>
                      <span className="font-mono font-bold text-primary text-sm bg-primary/10 px-2.5 py-1 rounded-lg">
                        {clientProjects[0]}{" "}
                        {clientProjects[0] === 1
                          ? t("projectSingular")
                          : t("projectPlural")}
                      </span>
                    </div>
                    <Slider
                      value={clientProjects}
                      onValueChange={setClientProjects}
                      min={1}
                      max={20}
                      step={1}
                      className="py-2"
                    />
                    <p className="text-xs text-muted-foreground">
                      {t("projectsDesc")}
                    </p>
                  </div>

                  {/* Project Rate */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="font-medium text-sm text-foreground flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-primary" />
                        {t("projectRateLabel")}
                      </label>
                      <span className="font-mono font-bold text-primary text-sm bg-primary/10 px-2.5 py-1 rounded-lg">
                        ${projectRate[0].toLocaleString()}
                      </span>
                    </div>
                    <Slider
                      value={projectRate}
                      onValueChange={setProjectRate}
                      min={1000}
                      max={50000}
                      step={500}
                      className="py-2"
                    />
                    <p className="text-xs text-muted-foreground">
                      {t("projectRateDesc")}
                    </p>
                  </div>

                  {/* Agency context card */}
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60 p-5 space-y-3">
                    <p className="text-sm font-medium text-foreground">
                      {t("agencyContextTitle")}
                    </p>
                    <ul className="space-y-2">
                      {[
                        t("agencyContext0"),
                        t("agencyContext1"),
                        t("agencyContext2"),
                      ].map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs text-muted-foreground"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>

          {/* === RIGHT: Results === */}
          <div className="space-y-4">
            {/* Main result */}
            <m.div
              key={`${tab}-${Math.round(totalROI / 100)}`}
              initial={{ scale: 0.97, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 text-center"
            >
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-2">
                {t("roiLabel")}
              </div>
              <div className="text-4xl sm:text-5xl md:text-6xl font-heading font-black text-transparent bg-clip-text bg-linear-to-br from-primary to-indigo-600 mb-1">
                <AnimatedNumber
                  value={Math.max(0, Math.round(totalROI))}
                  prefix="$"
                />
              </div>
              <div className="text-sm text-muted-foreground mb-6">
                {t("roiSavedDesc")}
              </div>

              {/* ROI multiple pill */}
              <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 rounded-full px-4 py-1.5 text-sm font-medium">
                <TrendingUp className="w-3.5 h-3.5" />
                {roiMultiple}× {t("roiMultiple")}
              </div>
            </m.div>

            {/* Breakdown cards */}
            <AnimatePresence mode="wait">
              {tab === "developer" ? (
                <m.div
                  key="dev-breakdown"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-2 gap-4"
                >
                  <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
                    <div className="text-xs text-muted-foreground mb-1">
                      {t("hoursLabel")}
                    </div>
                    <div className="text-2xl font-heading font-black text-foreground">
                      <AnimatedNumber value={totalHoursSaved} suffix="h" />
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {t("hoursSubLabel")}
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
                    <div className="text-xs text-muted-foreground mb-1">
                      {t("costPerHourLabel")}
                    </div>
                    <div className="text-2xl font-heading font-black text-foreground">
                      ${costPerHour}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {t("costPerHourSubLabel")}
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
                    <div className="text-xs text-muted-foreground mb-1">
                      {t("devValueLabel")}
                    </div>
                    <div className="text-2xl font-heading font-black text-foreground">
                      <AnimatedNumber value={devValue} prefix="$" />
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {t("devValueSubLabel")}
                    </div>
                  </div>
                  <div
                    onClick={() => setIncludeLegal(!includeLegal)}
                    className={cn(
                      "rounded-2xl border p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] cursor-pointer transition-all duration-200",
                      includeLegal && features.legal
                        ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200/60 dark:border-emerald-900/50"
                        : "bg-white dark:bg-slate-900/30 border-slate-200/60 dark:border-slate-800/60 opacity-50",
                    )}
                  >
                    <div className="text-xs text-muted-foreground mb-1">
                      {t("legalLabel")}
                    </div>
                    <div className="text-2xl font-heading font-black text-foreground">
                      ${LEGAL_COST_SAVED.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {t("legalSubLabel")}
                    </div>
                  </div>
                </m.div>
              ) : (
                <m.div
                  key="agency-breakdown"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-2 gap-4"
                >
                  <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
                    <div className="text-xs text-muted-foreground mb-1">
                      {t("revenueLabel")}
                    </div>
                    <div className="text-2xl font-heading font-black text-foreground">
                      <AnimatedNumber value={agencyValue} prefix="$" />
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {t("revenueSubLabel")}
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
                    <div className="text-xs text-muted-foreground mb-1">
                      {t("licenceCostLabel")}
                    </div>
                    <div className="text-2xl font-heading font-black text-foreground">
                      ${BASE_PRICE + 800}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {t("licenceCostSubLabel")}
                    </div>
                  </div>
                </m.div>
              )}
            </AnimatePresence>

            {/* Fine print */}
            <p className="text-xs text-muted-foreground text-center px-4">
              {t("disclaimer")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
