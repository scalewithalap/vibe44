/**
 * =============================================================================
 * APPLICATION CARD
 * =============================================================================
 *
 * UI Component.
 *
 * DESIGN: Glassmorphism 2.0 — bg-white/5, backdrop-blur-2xl, border-white/10
 *
 * =============================================================================
 */

"use client";

import { type SyntheticEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Clock,
  Rocket,
  Ban,
  Banknote,
  CalendarCheck,
  LineChart,
} from "lucide-react";
import { m } from "motion/react";
import {
  applyForAffiliate,
  type AffiliatePayoutMethod,
} from "@/app/actions/affiliate";

interface ApplicationCardProps {
  initialStatus: string | null;
}

type DynamicT = (key: string) => string;

const payoutMethods: AffiliatePayoutMethod[] = ["wise", "paypal", "payoneer"];

function isAffiliatePayoutMethod(
  value: string,
): value is AffiliatePayoutMethod {
  return payoutMethods.some((method) => method === value);
}

/**
 * Application Card component.
 */
export function ApplicationCard({ initialStatus }: ApplicationCardProps) {
  const status = initialStatus ?? "none";
  const [isPending, startTransition] = useTransition();
  const [payoutMethod, setPayoutMethod] =
    useState<AffiliatePayoutMethod>("wise");
  const [payoutEmail, setPayoutEmail] = useState("");
  const router = useRouter();
  const t = useTranslations("Dashboard.Affiliate.application");
  const tCommon = useTranslations("Common");

  const submitApplication = () => {
    startTransition(async () => {
      const result = await applyForAffiliate({
        payoutMethod,
        payoutEmail,
      });
      if (!result.success) {
        toast.error(result.error || tCommon("errorGeneric"));
        return;
      }

      toast.success(t("toasts.submitted"));
      router.refresh();
    });
  };

  const onSubmit = (
    event: SyntheticEvent<HTMLFormElement, SubmitEvent>,
  ) => {
    event.preventDefault();
    submitApplication();
  };

  const renderPayoutFields = () => (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
        <Select
          value={payoutMethod}
          onValueChange={(value) => {
            if (isAffiliatePayoutMethod(value)) {
              setPayoutMethod(value);
            }
          }}
        >
          <SelectTrigger className="h-12! w-full rounded-lg bg-white/50 dark:bg-white/5">
            <SelectValue placeholder={t("payout.methodLabel")} />
          </SelectTrigger>
          <SelectContent>
            {payoutMethods.map((method) => (
              <SelectItem key={method} value={method} className="cursor-pointer">
                {(t as DynamicT)(`payout.methods.${method}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FloatingLabelInput
          id={`affiliate-payout-email-${status}`}
          type="email"
          label={t("payout.emailLabel")}
          value={payoutEmail}
          onChange={(event) => setPayoutEmail(event.target.value)}
          autoComplete="email"
          required
        />
      </div>
      <p className="text-sm text-muted-foreground font-body">
        {t("payout.help")}
      </p>
    </div>
  );

  if (status === "pending") {
    return (
      <div className="relative w-full max-w-2xl mx-auto mt-12 py-12">
        <m.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
        >
          <div className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-amber-500/5 backdrop-blur-xl p-10 md:p-14 text-center shadow-2xl shadow-amber-500/10 dark:bg-black/40">
            <div className="mx-auto w-20 h-20 rounded-full bg-linear-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30 mb-6">
              <Clock className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight font-heading text-foreground mb-4">
              {t("underReview")}
            </h2>
            <p className="text-lg text-muted-foreground font-body max-w-md mx-auto leading-relaxed">
              {t("reviewDesc")}
            </p>
          </div>
        </m.div>
      </div>
    );
  }

  if (status === "rejected") {
    return (
      <div className="relative w-full max-w-2xl mx-auto mt-12 py-12">
        <m.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
        >
          <div className="relative overflow-hidden rounded-3xl border border-red-500/20 bg-red-500/5 backdrop-blur-xl p-10 md:p-14 text-center shadow-2xl shadow-red-500/10 dark:bg-black/40">
            <div className="mx-auto w-20 h-20 rounded-full bg-linear-to-br from-red-400 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/30 mb-6">
              <Ban className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight font-heading text-foreground mb-4">
              {t("programTitle")}
            </h2>
            <p className="text-lg text-muted-foreground font-body max-w-md mx-auto leading-relaxed mb-8">
              {t("rejectedDesc")}
            </p>
            <form className="space-y-4" onSubmit={onSubmit}>
              {renderPayoutFields()}
              <Button
                type="submit"
                size="lg"
                className="mt-4 rounded-full bg-foreground text-background hover:bg-foreground/90 font-semibold h-12 px-8 shadow-xl transition-transform active:scale-95"
                disabled={isPending}
              >
                {t("buttons.reapply")}
              {isPending && <span className="ml-0.5 animate-spin">⏳</span>}
              </Button>
            </form>
          </div>
        </m.div>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden px-4 pt-4 pb-6 mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 relative z-10 w-full mx-auto">
        {/* Main Hero Bento Box */}
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
          className="lg:col-span-2 relative overflow-hidden rounded-4xl border border-white/10 dark:border-white/5 bg-white/30 dark:bg-black/30 backdrop-blur-3xl shadow-xl p-8 md:p-14 flex flex-col justify-center min-h-[400px] md:min-h-[480px]"
        >
          {/* Subtle top glare */}
          <div className="absolute top-0 inset-x-0 h-px w-full bg-linear-to-r from-transparent via-white/40 to-transparent opacity-50" />

          <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/20 blur-3xl rounded-full pointer-events-none" />

          <div className="space-y-8 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-violet-500 to-primary flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Rocket className="h-8 w-8 text-white" />
            </div>

            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight font-heading text-slate-900 dark:text-white">
                {t("programTitle")}
              </h2>
              <p className="text-xl text-slate-600 dark:text-slate-300 font-body max-w-lg leading-relaxed">
                {t("programDesc")}
              </p>
            </div>

            <form className="space-y-4" onSubmit={onSubmit}>
              {renderPayoutFields()}
              <Button
                type="submit"
                size="lg"
                className="mt-4 rounded-full bg-foreground text-background hover:bg-foreground/90 font-semibold h-12 min-w-xs text-lg shadow-xl shadow-foreground/10 transition-transform active:scale-95"
                disabled={isPending}
              >
                {!isPending && <Rocket className="h-5 w-5 fill-background" />}
                {t("buttons.join")}
                {isPending && <span className="ml-0.5 animate-spin">⏳</span>}
              </Button>
            </form>
          </div>
        </m.div>

        {/* Benefits Column (3 Stacked Boxes) */}
        <div className="flex flex-col gap-4 md:gap-6 h-full">
          <m.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.1,
              type: "spring",
              stiffness: 100,
            }}
            className="flex-1 relative overflow-hidden rounded-4xl border border-white/10 dark:border-white/5 bg-white/30 dark:bg-black/30 backdrop-blur-3xl p-8 flex flex-col justify-center shadow-lg group hover:bg-white/50 dark:hover:bg-white/10 transition-colors duration-500 min-h-[140px]"
          >
            <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/10 blur-2xl rounded-full -mr-10 -mt-10 transition-opacity group-hover:opacity-100 opacity-50" />
            <div className="flex items-center gap-5 relative z-10">
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 shrink-0">
                <Banknote className="h-7 w-7" />
              </div>
              <h3 className="font-heading font-semibold text-xl text-foreground">
                {t("benefits.commission")}
              </h3>
            </div>
          </m.div>

          <m.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.2,
              type: "spring",
              stiffness: 100,
            }}
            className="flex-1 relative overflow-hidden rounded-4xl border border-white/10 dark:border-white/5 bg-white/30 dark:bg-black/30 backdrop-blur-3xl p-8 flex flex-col justify-center shadow-lg group hover:bg-white/50 dark:hover:bg-white/10 transition-colors duration-500 min-h-[140px]"
          >
            <div className="absolute right-0 top-0 w-32 h-32 bg-violet-500/10 blur-2xl rounded-full -mr-10 -mt-10 transition-opacity group-hover:opacity-100 opacity-50" />
            <div className="flex items-center gap-5 relative z-10">
              <div className="p-3.5 rounded-2xl bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 shrink-0">
                <CalendarCheck className="h-7 w-7" />
              </div>
              <h3 className="font-heading font-semibold text-xl text-foreground">
                {t("benefits.payouts")}
              </h3>
            </div>
          </m.div>

          <m.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.3,
              type: "spring",
              stiffness: 100,
            }}
            className="flex-1 relative overflow-hidden rounded-4xl border border-white/10 dark:border-white/5 bg-white/30 dark:bg-black/30 backdrop-blur-3xl p-8 flex flex-col justify-center shadow-lg group hover:bg-white/50 dark:hover:bg-white/10 transition-colors duration-500 min-h-[140px]"
          >
            <div className="absolute right-0 top-0 w-32 h-32 bg-sky-500/10 blur-2xl rounded-full -mr-10 -mt-10 transition-opacity group-hover:opacity-100 opacity-50" />
            <div className="flex items-center gap-5 relative z-10">
              <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400 shrink-0">
                <LineChart className="h-7 w-7" />
              </div>
              <h3 className="font-heading font-semibold text-xl text-foreground">
                {t("benefits.analytics")}
              </h3>
            </div>
          </m.div>
        </div>
      </div>
    </div>
  );
}
