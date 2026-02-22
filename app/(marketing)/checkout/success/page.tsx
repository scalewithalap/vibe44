/**
 * =============================================================================
 * SUCCESS
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, ShieldCheck } from "lucide-react";
import { m } from "motion/react";
import { useWindowSize } from "react-use";
import Confetti from "react-confetti";
import { useTranslations } from "next-intl";

import {
  getPricingTier,
  PRICING_TIERS,
  type PricingTierId,
} from "@/lib/config";

/**
 * Checkout Success Page component.
 */
export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { width, height } = useWindowSize();
  const [showConfetti, setShowConfetti] = useState(true);
  const t = useTranslations("Checkout.success");
  const tCommon = useTranslations("Common");

  const rawPlanId = searchParams.get("plan");
  const planId =
    rawPlanId && rawPlanId in PRICING_TIERS
      ? (rawPlanId as PricingTierId)
      : null;
  const isGuest = searchParams.get("guest") === "true";

  const plan = planId ? getPricingTier(planId) : null;
  const planName = plan ? plan.name : "Subscription";

  useEffect(() => {
    // Stop confetti after 5 seconds
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 pb-10 px-4">
      {showConfetti && (
        <Confetti
          width={width}
          height={height}
          recycle={false}
          numberOfPieces={500}
          gravity={0.15}
        />
      )}

      {/* Background Gradients */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-emerald-100/40 via-background to-background dark:from-emerald-900/20" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]" />

      <m.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
        className="relative w-full max-w-lg"
      >
        {/* Glass Card */}
        <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/40 dark:bg-black/40 backdrop-blur-3xl shadow-2xl p-8 md:p-12 text-center">
          {/* Iridescent Shine */}
          <div
            className="absolute inset-0 opacity-50 pointer-events-none"
            style={{
              background: `linear-gradient(105deg, transparent 40%, rgba(255, 255, 255, 0.2) 45%, rgba(255, 255, 255, 0.4) 50%, rgba(255, 255, 255, 0.2) 55%, transparent 60%)`,
              backgroundSize: "200% 100%",
              animation: "shine 3s infinite linear",
            }}
          />

          {/* Icon */}
          <m.div
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mx-auto w-24 h-24 rounded-full bg-linear-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-8"
          >
            <Check className="w-12 h-12 text-white stroke-[3px]" />
          </m.div>

          {/* Content */}
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-slate-900 dark:text-white mb-4 tracking-tight">
            {t("title", { planName })}
          </h1>

          <p className="text-lg text-slate-600 dark:text-slate-300 font-body mb-8 leading-relaxed">
            {t("description", { planName })}
          </p>

          {/* Guest User Specific Message */}
          {isGuest && (
            <m.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-8 p-4 rounded-xl bg-amber-50/80 border border-amber-200/60 text-left flex gap-3"
            >
              <div className="p-2 rounded-full bg-amber-100/50 h-fit shrink-0">
                <ShieldCheck className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-bold text-amber-900 text-sm font-heading">
                  {t("guest.title")}
                </h3>
                <p className="text-sm text-amber-800/90 mt-1 font-body">
                  {t("guest.description")}
                </p>
              </div>
            </m.div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="rounded-full bg-slate-900 text-white hover:bg-slate-800 shadow-xl shadow-slate-900/10 h-12 px-8 text-base font-medium transition-all hover:scale-105"
              onClick={() => router.push("/dashboard")}
            >
              {tCommon("goToDashboard")}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="rounded-full border-slate-200 bg-white/50 hover:bg-white/80 backdrop-blur-sm h-12 px-8 text-base font-medium text-slate-700"
              onClick={() => router.push("/billing")}
            >
              {t("actions.receipt")}
            </Button>
          </div>
        </div>
      </m.div>
    </div>
  );
}
