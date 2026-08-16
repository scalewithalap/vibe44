/**
 * =============================================================================
 * PRICING SECTION
 * =============================================================================
 *
 * Highly converting B2B SaaS pricing section with Glassmorphism 2.0 styling.
 * Client Component — uses dynamic segmented toggles and `motion/react` animations.
 *
 * USAGE:
 * ```tsx
 * <PricingSection />
 * ```
 *
 * DESIGN: Glassmorphism 2.0 — bg-white/50 (light) / bg-white/5 (dark), backdrop-blur-2xl, border-white/20
 *
 * @see lib/config.ts PRICING_TIERS for tier definitions
 * =============================================================================
 */

"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import {
  Check,
  Sparkles,
  CreditCard,
  Layers,
  Infinity,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { m, AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations, useFormatter } from "next-intl";
import { createCheckout } from "@/app/actions/billing";
import { SectionHeader } from "@/components/marketing/common/section-header";
import {
  getAvailableTiers,
  type PricingTierConfig,
  type BillingInterval,
  isLifetimePurchasesEnabled,
} from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { GuestCheckoutModal } from "@/components/marketing/interactive/guest-checkout-modal";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

interface PricingSectionProps {
  title?: string;
  description?: string;
  tiers?: PricingTierConfig[];
}

type BillingMode = "monthly" | "yearly" | "lifetime";

interface PricingBillingContext {
  userTier: string | null;
  userInterval: BillingMode | null;
  hasLifetimePurchase: boolean;
}

const EMPTY_BILLING_CONTEXT: PricingBillingContext = {
  userTier: null,
  userInterval: null,
  hasLifetimePurchase: false,
};

function readStringProperty(value: unknown, key: string): string | null {
  if (value === null || typeof value !== "object") {
    return null;
  }

  const property = (value as Record<string, unknown>)[key];
  return typeof property === "string" ? property : null;
}

function resolveSubscriptionInterval(subscription: unknown): BillingMode | null {
  const currentPeriodStart = readStringProperty(
    subscription,
    "current_period_start",
  );
  const currentPeriodEnd = readStringProperty(subscription, "current_period_end");

  if (!currentPeriodStart || !currentPeriodEnd) {
    return null;
  }

  const start = new Date(currentPeriodStart).getTime();
  const end = new Date(currentPeriodEnd).getTime();
  const daysInPeriod = (end - start) / (1000 * 60 * 60 * 24);

  return daysInPeriod > 180 ? "yearly" : "monthly";
}

/**
 * Animated capsule toggle for billing intervals.
 */
function PricingToggle({
  mode,
  setMode,
  hasLifetime,
  savingsPercent,
}: {
  mode: BillingMode;
  setMode: (mode: BillingMode) => void;
  hasLifetime: boolean;
  savingsPercent: number;
}) {
  const t = useTranslations("Pricing");
  const MODES: { key: BillingMode; label: string }[] = [
    { key: "monthly", label: t("Section.monthly") },
    { key: "yearly", label: t("Section.yearly") },
    ...(hasLifetime
      ? [{ key: "lifetime" as BillingMode, label: t("lifetime") }]
      : []),
  ];

  return (
    <div className="flex justify-center mb-10 sm:mb-16 relative z-20 px-2 sm:px-0">
      <div className="w-full sm:w-auto inline-flex items-center bg-slate-100/50 dark:bg-slate-800/50 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 rounded-2xl sm:rounded-full p-1.5 shadow-inner overflow-x-auto snap-x hide-scrollbar">
        {MODES.map((mItem) => {
          const isActive = mode === mItem.key;
          return (
            <button
              key={mItem.key}
              onClick={() => setMode(mItem.key)}
              className={cn(
                "relative flex-1 sm:flex-none flex items-center justify-center px-3 sm:px-6 py-2.5 text-xs sm:text-sm font-medium transition-colors font-heading tracking-wide rounded-xl sm:rounded-full overflow-hidden whitespace-nowrap snap-center min-w-[100px] sm:min-w-0",
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {isActive && (
                <m.div
                  layoutId="active-pricing-toggle"
                  className="absolute inset-0 bg-white dark:bg-slate-900 rounded-xl sm:rounded-full shadow-sm border border-slate-200/50 dark:border-slate-700/50"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center">
                {mItem.key === "lifetime" && (
                  <Infinity className="inline w-4 h-4 mr-1.5" />
                )}
                {mItem.label}
                {mItem.key === "yearly" && (
                  <span
                    className={cn(
                      "ml-1.5 sm:ml-2 text-[10px] sm:text-xs font-mono font-bold px-1.5 py-0.5 rounded-full transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary dark:bg-primary/20"
                        : "bg-slate-200 text-slate-500 dark:bg-slate-800",
                    )}
                  >
                    {t("Section.discountBadge", { percent: savingsPercent })}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Pricing Section component.
 */
export function PricingSection({
  title,
  description,
  tiers = getAvailableTiers(),
}: PricingSectionProps) {
  const t = useTranslations("Pricing");
  const tCommon = useTranslations("Common");
  const tTiers = useTranslations("Pricing.Tiers");
  const format = useFormatter();

  const displayTitle = title || t("title");
  const displayDescription = description || t("description");

  const [billingMode, setBillingMode] = useState<BillingMode>("yearly");
  const [isPending, startTransition] = useTransition();
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const router = useRouter();

  // Auth & Guest Checkout State
  const [user, setUser] = useState<User | null>(null);
  const [billingContext, setBillingContext] = useState<PricingBillingContext>(
    EMPTY_BILLING_CONTEXT,
  );
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<{
    id: string;
    interval: BillingInterval;
  } | null>(null);
  const { userTier, userInterval, hasLifetimePurchase } = billingContext;

  React.useEffect(() => {
    let isActive = true;
    const supabase = createClient();

    async function loadBillingContext() {
      try {
        const { data } = await supabase.auth.getUser();
        const authUser = data.user;

        if (!isActive) return;

        setUser(authUser);

        if (!authUser) {
          setBillingContext(EMPTY_BILLING_CONTEXT);
          return;
        }

        const [
          profileResult,
          lifetimePurchaseResult,
          subscriptionResult,
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select("subscription_tier")
            .eq("id", authUser.id)
            .single(),
          supabase
            .from("purchases")
            .select("tier_granted")
            .eq("user_id", authUser.id)
            .eq("status", "completed")
            .is("product_id", null)
            .limit(1),
          supabase
            .from("subscriptions")
            .select("current_period_start, current_period_end")
            .eq("user_id", authUser.id)
            .eq("status", "active")
            .order("created_at", { ascending: false })
            .limit(1)
            .single(),
        ]);

        if (!isActive) return;

        const profileTier = readStringProperty(
          profileResult.data,
          "subscription_tier",
        );
        const lifetimePurchase = Array.isArray(lifetimePurchaseResult.data)
          ? lifetimePurchaseResult.data[0]
          : null;
        const lifetimeTier = readStringProperty(
          lifetimePurchase,
          "tier_granted",
        );
        const subscriptionInterval = resolveSubscriptionInterval(
          subscriptionResult.data,
        );

        setBillingContext({
          userTier: lifetimeTier ?? profileTier,
          userInterval: lifetimeTier ? "lifetime" : subscriptionInterval,
          hasLifetimePurchase: Boolean(lifetimeTier),
        });
      } catch (error) {
        log.error("[PricingSection] Billing context error:", error);
        captureError(error, "pricing_billing_context_failed");
      }
    }

    void loadBillingContext();

    return () => {
      isActive = false;
    };
  }, []);

  const savingsPercent = 17;
  const hasLifetime = isLifetimePurchasesEnabled();

  const handleCheckout = (tier: PricingTierConfig) => {
    if (tier.monthlyPriceInCents === 0) {
      router.push("/signup");
      return;
    }

    let interval: BillingInterval;
    if (billingMode === "lifetime") {
      interval = "one_time";
    } else if (billingMode === "yearly") {
      interval = "year";
    } else {
      interval = "month";
    }

    // Guest Checkout Logic
    if (!user) {
      setSelectedTier({
        id: tier.id,
        interval,
      });
      setGuestModalOpen(true);
      return;
    }

    setLoadingTier(tier.id);

    startTransition(async () => {
      try {
        const result = await createCheckout({
          tierId: tier.id,
          interval,
        });

        if (!result.success) {
          toast.error(result.error || t("errorCheckout"));
          setLoadingTier(null);
        }
      } catch (error) {
        if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) {
          return;
        }
        log.error("[PricingSection] Checkout error:", error);
        captureError(error, "pricing_checkout_failed");
        toast.error(tCommon("errorGeneric"));
        setLoadingTier(null);
      }
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <section className="py-24 relative overflow-hidden" id="pricing">
      {/* Ambient Background Glows */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[120px] mix-blend-screen" />
      </div>

      <div className="container mx-auto relative z-10 px-4 md:px-8 max-w-7xl">
        <SectionHeader
          icon={CreditCard}
          pill={t("title")}
          title={displayTitle}
          description={displayDescription}
        />

        <PricingToggle
          mode={billingMode}
          setMode={setBillingMode}
          hasLifetime={hasLifetime}
          savingsPercent={savingsPercent}
        />

        <m.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto"
        >
          {tiers.map((tier) => {
            const isPopular = tier.isPopular;
            const isFree = tier.monthlyPriceInCents === 0;
            const isLoading = loadingTier === tier.id;
            const isLifetimeMode = billingMode === "lifetime";
            const hasLifetimePrice = !!tier.lifetimePriceInCents;

            // Determine if this is the user's current plan
            // Lifetime purchasers: show "Current Plan" on ALL tabs for their tier
            // Recurring subscribers: show "Current Plan" only on matching interval tab
            const isCurrentPlan = !!user && userTier === tier.id && !isFree && (
              hasLifetimePurchase || userInterval === billingMode
            );

            // Block paid users from "downgrading" to the free tier
            // They must cancel their subscription instead
            const isPaidUser = !!user && !!userTier && userTier !== tier.id && isFree && (userInterval !== null);

            let priceInCents: number;
            if (isLifetimeMode && hasLifetimePrice) {
              priceInCents = tier.lifetimePriceInCents!;
            } else if (billingMode === "yearly") {
              priceInCents = tier.yearlyPriceInCents;
            } else {
              priceInCents = tier.monthlyPriceInCents;
            }

            const priceDisplay =
              priceInCents === 0
                ? format.number(0, { style: "currency", currency: "USD" })
                : format.number(priceInCents / 100, {
                    style: "currency",
                    currency: "USD",
                    maximumFractionDigits: 0,
                  });

            const priceSuffix = isFree
              ? null
              : isLifetimeMode && hasLifetimePrice
                ? t("oneTime")
                : billingMode === "yearly"
                  ? t("perYear")
                  : t("perMonth");

            // In lifetime mode, tiers without a lifetime price are unavailable
            const unavailableInLifetime =
              isLifetimeMode && !hasLifetimePrice && !isFree;

            return (
              <m.div
                key={tier.id}
                variants={itemVariants}
                className={cn(
                  "relative flex flex-col p-6 sm:p-10 rounded-3xl sm:rounded-[2.5rem] transition-all duration-500",
                  "backdrop-blur-2xl bg-white/50 dark:bg-black/40",
                  isPopular
                    ? "border-[1.5px] border-primary/50 shadow-2xl shadow-primary/10 lg:scale-105 z-20"
                    : "border border-white/20 dark:border-white/10 shadow-xl hover:bg-white/60 dark:hover:bg-white/5 hover:border-white/30 hover:-translate-y-1",
                  (unavailableInLifetime || isPaidUser) &&
                    "opacity-50 grayscale pointer-events-none",
                )}
              >
                {/* Iridescent Shine Overlay */}
                <div className="absolute inset-0 rounded-3xl sm:rounded-[2.5rem] bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none mix-blend-overlay" />

                {isPopular && (
                  <div className="absolute -top-4 left-0 right-0 flex justify-center z-30">
                    <m.div
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.5, type: "spring" }}
                      className="bg-linear-to-r from-primary to-indigo-500 text-primary-foreground text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg flex items-center gap-1.5 font-mono"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {t("Section.mostPopular")}
                    </m.div>
                  </div>
                )}

                <div className="mb-8 relative z-10">
                  <div
                    className={cn(
                      "inline-flex p-3.5 rounded-2xl mb-6 shadow-sm border",
                      isPopular
                        ? "bg-primary/10 text-primary border-primary/20"
                        : "bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/50 dark:border-slate-700",
                    )}
                  >
                    {isLifetimeMode && hasLifetimePrice ? (
                      <Infinity className="w-6 h-6 shrink-0" />
                    ) : (
                      <Layers className="w-6 h-6 shrink-0" />
                    )}
                  </div>

                  <h3 className="text-2xl font-bold font-heading mb-3 text-foreground">
                    {tTiers(`${tier.id}.name`)}
                  </h3>

                  <div className="flex items-baseline gap-1 mt-4">
                    <span className="text-5xl font-black font-heading tracking-tighter text-foreground drop-shadow-sm">
                      {priceDisplay}
                    </span>
                    {priceSuffix && (
                      <span className="text-muted-foreground text-sm font-medium font-body ml-1">
                        {priceSuffix}
                      </span>
                    )}
                  </div>

                  {/* Lifetime savings callout */}
                  <AnimatePresence>
                    {isLifetimeMode && hasLifetimePrice && !isFree && (
                      <m.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-xs text-primary font-semibold mt-3 font-mono bg-primary/10 inline-block px-2 py-1 rounded-md"
                      >
                        {t("Section.lifetimeAccess")}
                      </m.p>
                    )}
                  </AnimatePresence>

                  <p className="text-[15px] text-muted-foreground mt-5 leading-relaxed font-body">
                    {tTiers(`${tier.id}.description`)}
                  </p>
                </div>

                {/* Features List */}
                <m.ul className="space-y-4 mb-10 flex-1 relative z-10">
                  {tier.features.map((_, i) => (
                    <li key={i} className="flex items-start gap-3 text-[15px]">
                      <div className="mt-0.5 h-6 w-6 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center shrink-0">
                        <Check
                          className="h-3.5 w-3.5 text-primary"
                          strokeWidth={3}
                        />
                      </div>
                      <span className="font-body text-slate-700 dark:text-slate-300 leading-snug">
                        {tTiers(`${tier.id}.features.${i}`)}
                      </span>
                    </li>
                  ))}
                </m.ul>

                {/* CTA Button */}
                <div className="mt-auto relative z-10">
                  <button
                    onClick={() => handleCheckout(tier)}
                    disabled={isLoading || isPending || unavailableInLifetime || isCurrentPlan || isPaidUser}
                    className={cn(
                      "group relative w-full h-14 rounded-2xl font-bold text-lg transition-all duration-300 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed",
                      isPopular
                        ? "bg-linear-to-r from-primary to-indigo-600 text-primary-foreground shadow-xl shadow-indigo-500/20 hover:shadow-2xl hover:shadow-indigo-500/40 hover:-translate-y-1 border border-white/20"
                        : "backdrop-blur-xl bg-white/60 dark:bg-white/5 border-[1.5px] border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-white/10 hover:border-slate-300 dark:hover:border-white/20 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all",
                    )}
                  >
                    <span className="relative z-20 flex items-center justify-center gap-2 font-heading">
                      {isLoading ? (
                        <>
                          {t("Section.processing")}
                          <span className="ml-0.5 animate-spin">⏳</span>
                        </>
                      ) : isCurrentPlan ? (
                        t("Section.currentPlan")
                      ) : unavailableInLifetime ? (
                        t("Section.unavailable")
                      ) : isPaidUser ? (
                        t("Section.currentPlan")
                      ) : isFree ? (
                        t("Section.ctaFree")
                      ) : isLifetimeMode ? (
                        t("Section.buyLifetime")
                      ) : (
                        tCommon("getStarted")
                      )}

                      {!isLoading && !unavailableInLifetime && !isCurrentPlan && !isPaidUser && (
                        <ArrowRight className="w-4 h-4 ml-0.5 transition-transform duration-300 group-hover:translate-x-1" />
                      )}
                    </span>
                    {/* Hover effect overlay */}
                    <div
                      className={cn(
                        "absolute inset-0 z-10 transition-transform duration-500 -translate-x-full skew-x-12 group-hover:translate-x-[150%]",
                        isPopular
                          ? "bg-linear-to-r from-transparent via-white/20 to-transparent"
                          : "bg-linear-to-r from-transparent via-slate-500/10 dark:via-white/10 to-transparent",
                      )}
                    />
                  </button>
                </div>
              </m.div>
            );
          })}
        </m.div>
      </div>

      {selectedTier && (
        <GuestCheckoutModal
          mode="subscription"
          isOpen={guestModalOpen}
          onClose={() => setGuestModalOpen(false)}
          tierId={selectedTier.id}
          interval={selectedTier.interval}
        />
      )}
    </section>
  );
}
