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
import { Check, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { m } from "motion/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations, useFormatter } from "next-intl";
import { createCheckout } from "@/app/actions/billing";
import {
  getAvailableTiers,
  type PricingTierConfig,
  type BillingInterval,
} from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { GuestCheckoutModal } from "@/components/marketing/interactive/guest-checkout-modal";

interface PricingSectionProps {
  title?: string;
  description?: string;
  tiers?: PricingTierConfig[];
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
  const tTiers = useTranslations("Pricing.Tiers");
  const format = useFormatter();

  const displayTitle = title || t("title");
  const displayDescription = description || t("description");

  const [annual, setAnnual] = useState(true);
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

  const handleCheckout = (tier: PricingTierConfig) => {
    if (tier.monthlyPriceInCents === 0) {
      router.push("/signup");
      return;
    }

    const interval: BillingInterval = annual ? "year" : "month";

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

  return (
    <section className="py-24 relative overflow-hidden" id="pricing">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      </div>

      <div className="container px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            {displayTitle}
          </h2>
          <p className="text-lg text-muted-foreground font-body mb-8">
            {displayDescription}
          </p>

          <div className="flex items-center justify-center gap-4">
            <span
              className={cn(
                "text-sm font-body transition-all",
                !annual ? "font-bold text-foreground" : "text-muted-foreground",
              )}
            >
              {t("Section.monthly")}
            </span>
            <button
              onClick={() => setAnnual(!annual)}
              className="w-14 h-7 rounded-full bg-muted relative transition-colors hover:bg-muted-foreground/20 border border-border/50"
              aria-label={annual ? t("ariaMonthly") : t("ariaYearly")}
            >
              <m.div
                className="absolute top-1 left-1 w-5 h-5 rounded-full bg-primary shadow-md"
                animate={{ x: annual ? 26 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            </button>
            <span
              className={cn(
                "text-sm font-body transition-all",
                annual ? "font-bold text-foreground" : "text-muted-foreground",
              )}
            >
              {t("Section.yearly")}{" "}
              <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full ml-1 font-mono">
                {t("Section.savePercent", { percent: savingsPercent })}
              </span>
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {tiers.map((tier, index) => {
            const isPopular = tier.isPopular;
            const isFree = tier.monthlyPriceInCents === 0;
            const isLoading = loadingTier === tier.id;

            const priceInCents = annual
              ? tier.yearlyPriceInCents
              : tier.monthlyPriceInCents;

            const priceDisplay =
              priceInCents === 0
                ? format.number(0, { style: "currency", currency: "USD" })
                : format.number(priceInCents / 100, {
                    style: "currency",
                    currency: "USD",
                    maximumFractionDigits: 0,
                  });

            const shadowColors = [
              "rgba(16, 185, 129, 0.15)",
              "rgba(99, 102, 241, 0.2)",
              "rgba(139, 92, 246, 0.15)",
            ];

            return (
              <m.div
                key={tier.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className={cn(
                  "relative rounded-3xl p-8 flex flex-col backdrop-blur-2xl transition-all duration-500 overflow-hidden",
                  isPopular
                    ? "bg-white/10 border-2 border-primary/50 scale-105 z-10"
                    : "bg-white/5 border border-white/10 hover:bg-white/10",
                )}
                style={{
                  boxShadow: `0 8px 32px -8px ${shadowColors[index] || shadowColors[0]}`,
                }}
              >
                <div className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-transparent opacity-0 pointer-events-none hover:opacity-100 transition-opacity duration-500" />

                {isPopular && (
                  <div className="absolute -top-4 left-0 right-0 flex justify-center">
                    <div className="bg-linear-to-r from-primary to-violet-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg flex items-center gap-1.5 font-mono">
                      <Sparkles className="w-3 h-3" />
                      {t("Section.mostPopular")}
                    </div>
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-xl font-bold font-heading mb-2">
                    {tTiers(`${tier.id}.name`)}
                  </h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-black font-heading tracking-tight">
                      {priceDisplay}
                    </span>
                    {!isFree && (
                      <span className="text-muted-foreground text-sm font-medium font-body">
                        {annual ? t("perYear") : t("perMonth")}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-4 leading-relaxed font-body">
                    {tTiers(`${tier.id}.description`)}
                  </p>
                </div>

                <ul className="space-y-4 mb-8 flex-1">
                  {tier.features.map((_, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <div className="mt-0.5 h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3 text-primary" />
                      </div>
                      <span className="font-body">
                        {tTiers(`${tier.id}.features.${i}`)}
                      </span>
                    </li>
                  ))}
                </ul>

                <m.button
                  onClick={() => handleCheckout(tier)}
                  disabled={isLoading || isPending}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    "group relative w-full h-12 rounded-full font-medium text-md shadow-lg transition-all overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed",
                    isPopular
                      ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-primary/25"
                      : "bg-foreground text-background hover:bg-primary/90 hover:text-primary-foreground hover:shadow-xl",
                  )}
                >
                  <span className="relative z-20 flex items-center justify-center gap-2">
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t("Section.processing")}
                      </>
                    ) : isFree ? (
                      t("Section.ctaFree")
                    ) : (
                      t("Section.ctaPaid")
                    )}
                  </span>
                  <div className="absolute inset-0 z-10 bg-white/20 translate-y-full skew-y-12 transition-transform group-hover:translate-y-[-150%]" />
                </m.button>

                {tier.lifetimePriceInCents && (
                  <p className="text-xs text-center text-muted-foreground mt-3 font-heading">
                    {t("Section.lifetime", {
                      price: format.number(tier.lifetimePriceInCents / 100, {
                        style: "currency",
                        currency: "USD",
                        maximumFractionDigits: 0,
                      }),
                    })}
                  </p>
                )}
              </m.div>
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
