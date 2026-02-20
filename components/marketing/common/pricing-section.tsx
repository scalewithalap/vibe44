/**
 * =============================================================================
 * PRICING SECTION
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import {
  Check,
  Loader2,
  Sparkles,
  CreditCard,
  Layers,
  Infinity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { m } from "motion/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations, useFormatter } from "next-intl";
import { createCheckout } from "@/app/actions/billing";
import { SectionHeader } from "@/components/marketing/common/section-header";
import {
  getAvailableTiers,
  type PricingTierConfig,
  type BillingInterval,
  config,
} from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { GuestCheckoutModal } from "@/components/marketing/interactive/guest-checkout-modal";

interface PricingSectionProps {
  title?: string;
  description?: string;
  tiers?: PricingTierConfig[];
}

type BillingMode = "monthly" | "yearly" | "lifetime";

/**
 * Pricing Section component.
 */
export function PricingSection({
  title,
  description,
  tiers = getAvailableTiers(),
}: PricingSectionProps) {
  const t = useTranslations("Pricing");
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
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<{
    id: "starter" | "pro";
    interval: BillingInterval;
  } | null>(null);

  React.useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });
  }, []);

  const savingsPercent = 17;
  const hasLifetime = config.features.lifetimePurchases;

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
        id: tier.id as "starter" | "pro",
        interval,
      });
      setGuestModalOpen(true);
      return;
    }

    setLoadingTier(tier.id);

    startTransition(async () => {
      try {
        const result = await createCheckout({
          tierId: tier.id as "free" | "starter" | "pro",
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
        console.error("[PricingSection] Checkout error:", error);
        toast.error(t("errorGeneric"));
        setLoadingTier(null);
      }
    });
  };

  const MODES: { key: BillingMode; label: string }[] = [
    { key: "monthly", label: t("Section.monthly") },
    { key: "yearly", label: t("Section.yearly") },
    ...(hasLifetime
      ? [{ key: "lifetime" as BillingMode, label: t("lifetime") }]
      : []),
  ];

  return (
    <section className="py-24 relative overflow-hidden" id="pricing">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      </div>

      <div className="container px-4">
        <SectionHeader
          icon={CreditCard}
          pill={t("title")}
          title={displayTitle}
          description={displayDescription}
        />

        {/* 3-way segmented billing toggle */}
        <div className="flex flex-col items-center mb-12">
          <div className="inline-flex items-center bg-slate-100/80 border border-slate-200/50 rounded-full p-1 gap-0.5">
            {MODES.map((mode) => (
              <button
                key={mode.key}
                onClick={() => setBillingMode(mode.key)}
                className={cn(
                  "relative px-5 py-2 text-sm font-medium rounded-full transition-all duration-300 font-body",
                  billingMode === mode.key
                    ? "bg-white text-foreground shadow-sm border border-slate-200/60"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {mode.key === "lifetime" && (
                  <Infinity className="inline w-3.5 h-3.5 mr-1.5 -mt-0.5" />
                )}
                {mode.label}
                {mode.key === "yearly" && billingMode !== "yearly" && (
                  <span className="ml-1.5 text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                    -{savingsPercent}%
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row overflow-hidden max-w-7xl mx-auto rounded-4xl bg-white border border-slate-200/60 shadow-2xl divide-y md:divide-y-0 md:divide-x divide-slate-100 relative z-10">
          {tiers.map((tier) => {
            const isPopular = tier.isPopular;
            const isFree = tier.monthlyPriceInCents === 0;
            const isLoading = loadingTier === tier.id;
            const isLifetimeMode = billingMode === "lifetime";
            const hasLifetimePrice = !!tier.lifetimePriceInCents;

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
              <div
                key={tier.id}
                className={cn(
                  "relative flex flex-col flex-1 p-8 lg:p-10 transition-colors duration-500",
                  isPopular
                    ? "bg-slate-50/50"
                    : "bg-white hover:bg-slate-50/30",
                  unavailableInLifetime && "opacity-50",
                )}
              >
                {isPopular && (
                  <div className="absolute top-0 left-0 right-0 flex justify-center">
                    <div className="bg-linear-to-r from-primary to-indigo-600 text-white text-xs font-bold px-4 py-1.5 rounded-b-lg uppercase tracking-widest shadow-md flex items-center gap-1.5 font-mono">
                      <Sparkles className="w-3 h-3" />
                      {t("Section.mostPopular")}
                    </div>
                  </div>
                )}

                <div className="mb-8">
                  <div
                    className={cn(
                      "inline-flex p-3 rounded-2xl mb-6 shadow-sm border",
                      isPopular
                        ? "bg-primary/5 text-primary border-primary/10"
                        : "bg-white text-slate-600 border-slate-200/60",
                    )}
                  >
                    {isLifetimeMode && hasLifetimePrice ? (
                      <Infinity className="w-6 h-6" />
                    ) : (
                      <Layers className="w-6 h-6" />
                    )}
                  </div>

                  <h3 className="text-xl font-bold font-heading mb-2">
                    {tTiers(`${tier.id}.name`)}
                  </h3>
                  <div className="flex items-baseline gap-1 mt-4">
                    <span className="text-5xl font-black font-heading tracking-tight">
                      {priceDisplay}
                    </span>
                    {priceSuffix && (
                      <span className="text-muted-foreground text-sm font-medium font-body">
                        {priceSuffix}
                      </span>
                    )}
                  </div>

                  {/* Lifetime savings callout */}
                  {isLifetimeMode && hasLifetimePrice && !isFree && (
                    <m.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs text-primary font-medium mt-2 font-mono"
                    >
                      {t("Section.lifetimeAccess")}
                    </m.p>
                  )}

                  <p className="text-sm text-muted-foreground mt-4 leading-relaxed font-body">
                    {tTiers(`${tier.id}.description`)}
                  </p>
                </div>

                <ul className="space-y-4 mb-10 flex-1">
                  {tier.features.map((_, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <div className="mt-0.5 h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3 text-primary" />
                      </div>
                      <span className="font-body text-slate-600">
                        {tTiers(`${tier.id}.features.${i}`)}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleCheckout(tier)}
                  disabled={isLoading || isPending || unavailableInLifetime}
                  className={cn(
                    "group relative w-full h-12 rounded-xl font-medium text-sm shadow-sm transition-all overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed",
                    isPopular
                      ? "bg-foreground text-background hover:bg-foreground/90 hover:shadow-md"
                      : "bg-white border-2 border-slate-200/60 text-foreground hover:bg-slate-50 hover:border-slate-300",
                  )}
                >
                  <span className="relative z-20 flex items-center justify-center gap-2">
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t("Section.processing")}
                      </>
                    ) : unavailableInLifetime ? (
                      t("Section.unavailable")
                    ) : isFree ? (
                      t("Section.ctaFree")
                    ) : isLifetimeMode ? (
                      t("Section.buyLifetime")
                    ) : (
                      t("Section.ctaPaid")
                    )}
                  </span>
                  {isPopular && (
                    <div className="absolute inset-0 z-10 bg-white/10 translate-y-full skew-y-12 transition-transform group-hover:translate-y-[-150%]" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {selectedTier && (
        <GuestCheckoutModal
          isOpen={guestModalOpen}
          onClose={() => setGuestModalOpen(false)}
          tierId={selectedTier.id}
          interval={selectedTier.interval}
        />
      )}
    </section>
  );
}
