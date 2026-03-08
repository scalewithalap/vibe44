/**
 * =============================================================================
 * COMPARISON SECTION (V2)
 * =============================================================================
 *
 * UI Component.
 * Multi-competitor feature comparison table. All data is sourced from official
 * competitor websites (verified Feb 2026). Partial support marked distinctly.
 *
 * Competitors:
 * - ShipFast  (shipfa.st) — Stripe/LS only, no multi-tenancy/AI/affiliate
 * - Supastarter (supastarter.dev) — solid, but subscription + no affiliate/voice
 * - MakerKit (makerkit.dev) — strong AI/multi-tenancy, mostly Stripe-only
 *
 * =============================================================================
 */

"use client";

import { Check, X, Minus, GitCompare } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionHeader } from "@/components/marketing/common/section-header";
import { cn } from "@/lib/utils";
import { config } from "@/lib/config";
import React from "react";

type Support = "yes" | "no" | "partial";

interface ComparisonFeature {
  category: string;
  name: string;
  agentNative: Support;
  shipfast: Support;
  supastarter: Support;
  makerkit: Support;
  note?: string;
}

function Cell({ value }: { value: Support }) {
  if (value === "yes") {
    return (
      <div className="flex justify-center">
        <div className="h-7 w-7 rounded-sm bg-primary shadow-[0_0_15px_-3px_var(--color-primary)] flex items-center justify-center transform transition-transform group-hover:scale-110">
          <Check className="h-4 w-4 text-primary-foreground" strokeWidth={3} />
        </div>
      </div>
    );
  }
  if (value === "partial") {
    return (
      <div className="flex justify-center">
        <div className="h-7 w-7 rounded-sm bg-amber-100 border border-amber-200/60 flex items-center justify-center">
          <Minus className="h-4 w-4 text-amber-600" strokeWidth={3} />
        </div>
      </div>
    );
  }
  return (
    <div className="flex justify-center">
      <X className="h-5 w-5 text-slate-300 font-light" strokeWidth={2} />
    </div>
  );
}

/**
 * @component ComparisonSection
 * @description Feature-by-feature comparison against 3 real competitors.
 * Data sourced from official competitor websites (Feb 2026).
 * ✅ = Full support · ⚠ = Partial/limited · ✗ = Not available
 */
export function ComparisonSection() {
  const t = useTranslations("Comparison");
  const tLanding = useTranslations("LandingPage");

  const features: ComparisonFeature[] = [
    // Payments & Billing
    {
      category: t("categoryPayments"),
      name: t("feature_paymentProviders"),
      agentNative: "yes",
      shipfast: "partial",
      supastarter: "yes",
      makerkit: "partial",
      note: t("note_paymentProviders", { company: config.app.shortName }),
    },
    {
      category: t("categoryPayments"),
      name: t("feature_swapViaEnvVar"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "no",
      makerkit: "no",
    },
    {
      category: t("categoryPayments"),
      name: t("feature_webhookSecurity"),
      agentNative: "yes",
      shipfast: "partial",
      supastarter: "partial",
      makerkit: "partial",
    },
    {
      category: t("categoryPayments"),
      name: t("feature_guestCheckout"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "no",
      makerkit: "no",
    },
    // AI & Intelligence
    {
      category: t("categoryAI"),
      name: t("feature_aiChat"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "partial",
      makerkit: "partial",
      note: t("note_aiChat", { company: config.app.shortName }),
    },
    {
      category: t("categoryAI"),
      name: t("feature_ragPipeline"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "no",
      makerkit: "no",
    },
    {
      category: t("categoryAI"),
      name: t("feature_voiceChat"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "no",
      makerkit: "no",
      note: t("note_voiceChat", { company: config.app.shortName }),
    },
    {
      category: t("categoryAI"),
      name: t("feature_aiLegal"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "no",
      makerkit: "no",
    },
    {
      category: t("categoryAI"),
      name: t("feature_agentArchitecture"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "no",
      makerkit: "partial",
      note: t("note_agentArchitecture", { company: config.app.shortName }),
    },
    // Auth & Security
    {
      category: t("categorySecurity"),
      name: t("feature_multiTenancy"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "yes",
      makerkit: "yes",
    },
    {
      category: t("categorySecurity"),
      name: t("feature_rls"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "yes",
      makerkit: "yes",
    },
    {
      category: t("categorySecurity"),
      name: t("feature_rateLimiting"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "partial",
      makerkit: "no",
      note: t("note_rateLimiting", { company: config.app.shortName }),
    },
    {
      category: t("categorySecurity"),
      name: t("feature_securityAudit"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "no",
      makerkit: "no",
    },
    // Dev Experience
    {
      category: t("categoryDX"),
      name: t("feature_e2eTests"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "yes",
      makerkit: "yes",
    },
    {
      category: t("categoryDX"),
      name: t("feature_i18n"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "yes",
      makerkit: "yes",
    },
    {
      category: t("categoryDX"),
      name: t("feature_adminPanel"),
      agentNative: "yes",
      shipfast: "partial",
      supastarter: "yes",
      makerkit: "yes",
    },
    {
      category: t("categoryDX"),
      name: t("feature_affiliateSystem"),
      agentNative: "yes",
      shipfast: "no",
      supastarter: "no",
      makerkit: "no",
    },
    {
      category: t("categoryDX"),
      name: t("feature_analyticsAdapter"),
      agentNative: "yes",
      shipfast: "partial",
      supastarter: "partial",
      makerkit: "partial",
      note: t("note_analyticsAdapter", { company: config.app.shortName }),
    },
    // Licensing
    {
      category: t("categoryLicensing"),
      name: t("feature_oneTimePurchase"),
      agentNative: "yes",
      shipfast: "yes",
      supastarter: "no",
      makerkit: "yes",
    },
    {
      category: t("categoryLicensing"),
      name: t("feature_unlimitedProjects"),
      agentNative: "yes",
      shipfast: "yes",
      supastarter: "no",
      makerkit: "yes",
    },
  ];

  // Group features by category
  const categories = features.reduce<Record<string, ComparisonFeature[]>>(
    (acc, f) => {
      if (!acc[f.category]) acc[f.category] = [];
      acc[f.category].push(f);
      return acc;
    },
    {},
  );

  const cols = [
    {
      label: config.app.shortName,
      key: "agentNative" as const,
      highlight: true,
    },
    { label: "ShipFast", key: "shipfast" as const, highlight: false },
    { label: "Supastarter", key: "supastarter" as const, highlight: false },
    { label: "MakerKit", key: "makerkit" as const, highlight: false },
  ];

  return (
    <section
      id="comparison"
      className="py-24 bg-slate-50/30 dark:bg-slate-900/10 w-full relative overflow-hidden"
    >
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <SectionHeader
          icon={GitCompare}
          pill={t("pill")}
          title={tLanding("comparisonTitle")}
          description={tLanding("comparisonDescription")}
        />

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mb-10 text-xs text-muted-foreground font-medium flex-wrap">
          <span className="flex items-center gap-2 bg-white/50 dark:bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-200/50 dark:border-slate-800/50 shadow-sm backdrop-blur-sm">
            <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center">
              <Check className="h-3.5 w-3.5 text-primary" strokeWidth={3} />
            </span>
            {t("legendFull")}
          </span>
          <span className="flex items-center gap-2 bg-white/50 dark:bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-200/50 dark:border-slate-800/50 shadow-sm backdrop-blur-sm">
            <span className="h-5 w-5 rounded-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center border border-amber-200/60 dark:border-amber-900/50">
              <Minus className="h-3.5 w-3.5 text-amber-500" strokeWidth={3} />
            </span>
            {t("legendPartial")}
          </span>
          <span className="flex items-center gap-2 bg-white/50 dark:bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-200/50 dark:border-slate-800/50 shadow-sm backdrop-blur-sm">
            <span className="h-5 w-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <X className="h-3.5 w-3.5 text-slate-400" />
            </span>
            {t("legendNone")}
          </span>
        </div>

        <div className="relative overflow-x-auto rounded-4xl border border-white/60 dark:border-white/10 bg-white/40 dark:bg-slate-950/40 backdrop-blur-3xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)]">
          {/* Iridescent Shine Overlay */}
          <div className="absolute inset-0 bg-linear-to-br from-white/60 dark:from-white/5 via-transparent to-transparent opacity-50 pointer-events-none" />
          <table className="w-full text-left border-collapse relative z-10 min-w-[760px]">
            <thead className="sticky top-0 z-20">
              <tr className="border-b border-white/40 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
                <th className="p-5 font-bold text-foreground w-[40%] font-heading text-sm">
                  {t("featureHeader")}
                </th>
                {cols.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      "p-5 font-bold text-center font-heading text-sm relative",
                      col.highlight
                        ? "text-primary bg-primary/5 border-t-2 border-primary"
                        : "text-muted-foreground",
                    )}
                  >
                    {/* Vertical highlight for AgentNative column */}
                    {col.highlight && (
                      <div className="absolute inset-y-0 left-0 w-px bg-primary/10" />
                    )}
                    {col.highlight && (
                      <div className="absolute inset-y-0 right-0 w-px bg-primary/10" />
                    )}
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(categories).map(
                ([category, categoryFeatures]) => (
                  <React.Fragment key={`cat-group-${category}`}>
                    {/* Category header row */}
                    <tr
                      key={`cat-${category}`}
                      className="bg-slate-50/80 dark:bg-slate-900/80 border-t border-b border-slate-200/50 dark:border-slate-800/50 backdrop-blur-sm"
                    >
                      <td
                        colSpan={5}
                        className="px-5 py-3 text-xs font-bold uppercase tracking-widest text-slate-500 font-heading"
                      >
                        {category}
                      </td>
                    </tr>
                    {/* Feature rows */}
                    {categoryFeatures.map((feature, i) => (
                      <tr
                        key={`${category}-${i}`}
                        className="border-b border-white/20 dark:border-white/5 hover:bg-white/60 dark:hover:bg-white/5 transition-colors duration-300 group"
                      >
                        <td className="px-5 py-4 font-medium text-sm text-foreground transition-colors font-body group-hover:text-primary">
                          <span>{feature.name}</span>
                          {feature.note && (
                            <span className="block text-xs text-muted-foreground/80 mt-1 font-normal leading-relaxed">
                              {feature.note}
                            </span>
                          )}
                        </td>
                        {cols.map((col) => (
                          <td
                            key={col.key}
                            className={cn(
                              "px-5 py-4 relative transition-colors duration-300",
                              col.highlight
                                ? "bg-primary/5 group-hover:bg-primary/10 border-l border-r border-primary/5"
                                : "",
                            )}
                          >
                            <Cell value={feature[col.key]} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </React.Fragment>
                ),
              )}
            </tbody>
          </table>
        </div>

        {/* Data footnote */}
        <p className="text-center text-xs text-muted-foreground/60 mt-5">
          {t("dataNote")}
        </p>
      </div>
    </section>
  );
}
