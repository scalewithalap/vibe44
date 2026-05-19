/**
 * =============================================================================
 * BILLING CONTENT
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

/**
 * @component BillingContent
 * @description The main content component for the billing page. Displays subscription
 * details, billing history, and payment methods with "Crystal Prismatic" glassmorphism.
 *
 * Design System:
 * - Follows "Glass 2.0" surfaces with `bg-white/60 backdrop-blur-3xl` (SKILL.md §1)
 * - Uses tri-font system: `font-heading`, `font-body`, `font-body` (SKILL.md §2)
 * - Colored shadows for ambient depth (e.g., `shadow-emerald-500/20`)
 * - Cards lift on hover with `-translate-y-1` and `shadow-lg`
 *
 * Features:
 * - **Subscription Overview**: Current plan, pricing, and status badge.
 * - **Usage Limits**: Only shown when `config.billing.credits.enabled === true`.
 * - **Billing History**: Invoice table fetched from Supabase (with mock fallback).
 * - **Payment Method**: Card display + Stripe portal integration.
 *
 * Data Strategy:
 * - Fetches real data via `getBillingData()` server action.
 * - Falls back to `mockBillingData` when database is empty and `USE_MOCK_DATA` is true.
 */

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Download,
  Rocket,
  Plus,
  Filter,
  AlertCircle,
  CreditCard,
  CornerDownLeft,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import {
  getBillingData,
  openBillingPortal,
  cancelSubscription,
  syncBillingFromProvider,
} from "@/app/actions/billing";
import {
  config,
  PRICING_TIERS,
  isHighestTier,
  isDefaultTier,
} from "@/lib/config";
import { useTranslations } from "next-intl";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// =============================================================================
// TYPES
// =============================================================================

interface Invoice {
  id: string;
  invoiceNumber?: string;
  date: string;
  amount: string;
  description: string | null;
  status: string;
}

interface Subscription {
  id: string;
  provider: string;
  status: string;
  priceId: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  trialEnd: string | null;
  createdAt: string;
}

interface Purchase {
  id: string;
  productName: string | null;
  amount: string;
  currency: string;
  status: string;
  purchasedAt: string;
  provider: string;
  tierGranted: string | null;
  productId: string | null;
  downloadToken: string | null;
  isExpired: boolean;
}

interface UsageMetric {
  current: number;
  limit: number | null;
  unit?: string;
}

interface BillingData {
  currentPlan: string;
  price: string;
  interval: string;
  status: string;
  nextBillingDate: string | null;
  cancelAtPeriodEnd: boolean;
  hasActiveSubscription: boolean;
  tierId: string;
  usage: {
    apiCalls: UsageMetric;
    storage: UsageMetric;
    projects?: UsageMetric;
    teamMembers?: UsageMetric;
  };
  invoices: Invoice[];
  subscriptions: Subscription[];
  purchases: Purchase[];
  paymentMethods?: Array<{
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  }>;
  provider: string;
  user: {
    name: string;
    email: string;
  };
}

const PORTAL_RETURN_REFRESH_ATTEMPTS = 3;
const PORTAL_RETURN_REFRESH_DELAY_MS = 1500;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type BillingTranslator = ReturnType<typeof useTranslations>;

function getBillingStatusLabel(t: BillingTranslator, status: string): string {
  switch (status.toLowerCase()) {
    case "active":
      return t("status.active");
    case "canceled":
      return t("status.canceled");
    case "past_due":
      return t("status.past_due");
    case "unpaid":
      return t("status.unpaid");
    case "incomplete":
      return t("status.incomplete");
    case "incomplete_expired":
      return t("status.incomplete_expired");
    case "trialing":
      return t("status.trialing");
    case "pending":
      return t("status.pending");
    case "expired":
      return t("status.expired");
    case "canceling":
      return t("status.canceling");
    default:
      return status;
  }
}

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

/**
 * @component StatusBadge
 * @description Renders invoice status with appropriate colors.
 */
function StatusBadge({ status }: { status: string }) {
  const t = useTranslations("Billing");
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === "paid") {
    return (
      <span className="inline-flex items-center gap-2 text-[12px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-100/50 dark:bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-200/60 dark:border-emerald-500/20 backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-all hover:scale-105 active:scale-95">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_5px_rgba(16,185,129,1)]" />
        {t("history.filter.paid")}
      </span>
    );
  }
  if (normalizedStatus === "failed") {
    return (
      <span className="inline-flex items-center gap-2 text-[12px] font-black uppercase tracking-wider text-red-600 dark:text-red-400 bg-red-100/50 dark:bg-red-500/10 px-3 py-1 rounded-full border border-red-200/60 dark:border-red-500/20 backdrop-blur-md shadow-[0_0_15px_rgba(244,63,94,0.1)] transition-all hover:scale-105 active:scale-95">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_5px_rgba(244,63,94,1)]" />
        {t("history.filter.failed")}
      </span>
    );
  }
  return (
    <Badge
      variant="secondary"
      className="bg-slate-100/50 dark:bg-white/5 border-black/5 dark:border-white/10 backdrop-blur-sm text-[12px] font-bold uppercase tracking-wider text-slate-600 dark:text-white/40 px-3 py-1 rounded-full transition-all hover:bg-slate-200/50 dark:hover:bg-white/10"
    >
      {getBillingStatusLabel(t, normalizedStatus)}
    </Badge>
  );
}

/**
 * @component BillingLoadingSkeleton
 * @description Loading state with skeleton cards matching the page layout.
 */
function BillingLoadingSkeleton() {
  return (
    <div className="relative min-h-screen">
      <div className="space-y-3 pb-20 py-4 px-2 md:space-y-10 md:py-6 md:px-8 relative z-10">
        <div className="space-y-3">
          <Skeleton className="h-12 w-48 rounded-2xl" />
          <Skeleton className="h-5 w-full max-w-lg rounded-full" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
          <Skeleton className="h-80 rounded-[32px]" />
          <Skeleton className="h-80 rounded-[32px]" />
        </div>
        <Skeleton className="h-[400px] rounded-[32px]" />
      </div>
    </div>
  );
}

/**
 * @component UsageLimitBar
 * @description Renders a single usage metric with a progress bar.
 * Handles unlimited (-1) limits by showing an "Unlimited" badge instead of a bar.
 */
function UsageLimitBar({
  label,
  current,
  limit,
  unit,
  unlimitedLabel,
  gradientFrom,
  gradientTo,
  glowColor,
}: {
  label: string;
  current: number;
  limit: number | null;
  unit?: string;
  unlimitedLabel: string;
  gradientFrom: string;
  gradientTo: string;
  glowColor: string;
}) {
  const isUnlimited = limit === -1;
  const percentage =
    limit && limit > 0 ? Math.round((current / limit) * 100) : 0;

  // Don't render if limit is null (metric not applicable)
  if (limit === null) return null;

  return (
    <div className="space-y-3 group/bar">
      <div className="flex justify-between items-end">
        <span className="text-sm font-medium text-slate-500 dark:text-white/60 font-body">
          {label}
        </span>
        <span className="text-sm font-bold text-slate-900 dark:text-white font-body bg-white/50 dark:bg-white/5 px-2 py-0.5 rounded-md border border-white/60 dark:border-white/10 shadow-sm">
          {isUnlimited ? (
            <span className="text-emerald-600 dark:text-emerald-400">
              {unlimitedLabel}
            </span>
          ) : (
            <>
              {current >= 1000 ? `${(current / 1000).toFixed(1)}k` : current}{" "}
              <span className="text-slate-400 dark:text-white/30">/</span>{" "}
              {limit >= 1000 ? `${(limit / 1000).toFixed(0)}k` : limit}
              {unit ? ` ${unit}` : ""}
            </>
          )}
        </span>
      </div>
      {!isUnlimited && (
        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden shadow-inner border border-black/5 dark:border-white/10 relative">
          <div
            className={`h-full bg-linear-to-r ${gradientFrom} ${gradientTo} rounded-full shadow-[0_0_15px_${glowColor}] transition-all duration-1000 ease-out`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * @component UsageLimitsCard
 * @description Displays all tier usage constraints (projects, team members,
 * API calls, storage) with progress bars. Supports unlimited (-1) limits.
 * Only rendered when `config.billing.credits.enabled === true`.
 */
function UsageLimitsCard({ usage }: { usage: BillingData["usage"] }) {
  const t = useTranslations("Billing");

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-white/10 dark:border-white/5 bg-white/50 dark:bg-[#0a0a0d]/40 backdrop-blur-2xl p-4 md:p-8 transition-all duration-500 hover:bg-white/60 dark:hover:bg-[#0a0a0d]/60 hover:scale-[1.01] hover:-translate-y-1 shadow-2xl shadow-violet-500/5">
      {/* Iridescent Shine Overlay - Violet/Cyan Theme */}
      <div className="absolute inset-0 bg-linear-to-br from-violet-500/15 via-transparent to-cyan-500/10 opacity-40 dark:opacity-20 pointer-events-none" />

      {/* Subtle Inner Glow */}
      <div className="absolute inset-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none" />

      <div className="relative z-10 space-y-8">
        <h3 className="font-heading text-lg font-semibold text-slate-800 dark:text-white">
          {t("usage.title")}
        </h3>

        <div className="space-y-8">
          {/* Projects */}
          {usage.projects && (
            <UsageLimitBar
              label={t("usage.projects")}
              current={usage.projects.current}
              limit={usage.projects.limit}
              unlimitedLabel={t("usage.unlimited")}
              gradientFrom="from-emerald-400"
              gradientTo="to-teal-500"
              glowColor="rgba(20,184,166,0.5)"
            />
          )}

          {/* Team Members */}
          {usage.teamMembers && (
            <UsageLimitBar
              label={t("usage.teamMembers")}
              current={usage.teamMembers.current}
              limit={usage.teamMembers.limit}
              unlimitedLabel={t("usage.unlimited")}
              gradientFrom="from-blue-400"
              gradientTo="to-cyan-500"
              glowColor="rgba(6,182,212,0.5)"
            />
          )}

          {/* API Calls/day */}
          {usage.apiCalls.limit && (
            <UsageLimitBar
              label={t("usage.apiCalls")}
              current={usage.apiCalls.current}
              limit={usage.apiCalls.limit}
              unlimitedLabel={t("usage.unlimited")}
              gradientFrom="from-violet-500"
              gradientTo="to-indigo-500"
              glowColor="rgba(99,102,241,0.5)"
            />
          )}

          {/* Storage */}
          {usage.storage.limit && (
            <UsageLimitBar
              label={t("usage.storage")}
              current={usage.storage.current}
              limit={usage.storage.limit}
              unit={usage.storage.unit || "GB"}
              unlimitedLabel={t("usage.unlimited")}
              gradientFrom="from-amber-400"
              gradientTo="to-orange-500"
              glowColor="rgba(249,115,22,0.5)"
            />
          )}
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

/**
 * Billing Content component.
 */
export function BillingContent() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [billingData, setBillingData] = useState<BillingData | null>(null);
  const [invoiceFilter, setInvoiceFilter] = useState("All");
  const t = useTranslations("Billing");

  // Check if usage-based billing is enabled
  const isUsageBasedEnabled = config.billing.credits.enabled;

  // ---------------------------------------------------------------------------
  // DATA FETCHING
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;
    const shouldSyncPortalReturn =
      new URLSearchParams(window.location.search).get("portal_return") === "1";

    const applyBillingData = (
      result: Awaited<ReturnType<typeof getBillingData>>,
    ) => {
      if (!cancelled && result.success && result.data) {
        // Transform server data to component format
        setBillingData({
          currentPlan: result.data.currentPlan,
          price: result.data.price,
          interval: result.data.interval,
          status: result.data.status,
          nextBillingDate: result.data.nextBillingDate,
          cancelAtPeriodEnd: result.data.cancelAtPeriodEnd,
          hasActiveSubscription: result.data.hasActiveSubscription,
          tierId: result.data.tierId,
          usage: result.data.usage,
          invoices: result.data.invoices,
          subscriptions: result.data.subscriptions,
          purchases: result.data.purchases,
          paymentMethods: result.data.paymentMethods,
          provider: result.data.provider,
          user: result.data.user,
        });
      }
    };

    const fetchData = async () => {
      try {
        if (shouldSyncPortalReturn) {
          const syncResult = await syncBillingFromProvider();
          if (!syncResult.success) {
            log.warn(
              "[BillingContent] Portal return reconciliation did not complete:",
              syncResult.error,
            );
          }
        }

        const result = await getBillingData();

        applyBillingData(result);
      } catch (error) {
        log.error("[BillingContent] Failed to fetch billing data:", error);
        captureError(error, "billing_data_fetch_failed");
        toast.error(t("toasts.loadFailed"));
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }

      if (shouldSyncPortalReturn) {
        for (
          let attempt = 0;
          attempt < PORTAL_RETURN_REFRESH_ATTEMPTS;
          attempt++
        ) {
          await delay(PORTAL_RETURN_REFRESH_DELAY_MS);
          if (cancelled) return;

          try {
            applyBillingData(await getBillingData());
          } catch (error) {
            log.warn("[BillingContent] Portal return refresh failed:", error);
          }
        }

        if (!cancelled) {
          router.replace("/dashboard/billing", { scroll: false });
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [router, t]);

  // ---------------------------------------------------------------------------
  // HANDLERS
  // ---------------------------------------------------------------------------
  const handleUpgrade = () => router.push("/pricing");

  const handleDownloadInvoice = (id: string) => {
    toast.success(t("toasts.downloadingInvoice"));
    window.open(`/api/invoices/${id}/download`, "_blank");
  };
  const handleManagePayment = async () => {
    setActionLoading(true);
    try {
      const result = await openBillingPortal();
      if (!result.success) {
        toast.error(result.error || t("serverActions.portalError"));
      }
    } catch (error) {
      if (error instanceof Error && error.message === "NEXT_REDIRECT") {
        return;
      }
      toast.error(t("serverActions.portalError"));
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    setActionLoading(true);
    try {
      const result = await cancelSubscription();
      if (result?.success) {
        toast.success(t("toasts.cancelSuccess"));
        // Optimitic update or refresh
        const refreshed = await getBillingData();
        if (refreshed.success && refreshed.data) {
          setBillingData({
            ...billingData!,
            status: refreshed.data.status,
            cancelAtPeriodEnd: refreshed.data.cancelAtPeriodEnd,
            tierId: refreshed.data.tierId,
          });
        }
      } else {
        toast.error(t("serverActions.subscriptionCancelError"));
      }
    } catch (error) {
      log.error("Subscription cancel error:", error);
      captureError(error, "subscription_cancel_failed");
      toast.error(t("toasts.unexpectedError"));
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------------------------------------------------------------------
  // LOADING STATE
  // ---------------------------------------------------------------------------
  if (loading) {
    return <BillingLoadingSkeleton />;
  }

  // ---------------------------------------------------------------------------
  // EMPTY STATE
  // ---------------------------------------------------------------------------
  if (!billingData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-6">
        <div className="relative group overflow-hidden rounded-[32px] border border-white/10 dark:border-white/10 bg-white/50 dark:bg-[#0a0a0d]/40 backdrop-blur-3xl p-12 text-center space-y-8 shadow-2xl transition-all hover:bg-white/60 dark:hover:bg-[#0a0a0d]/60 max-w-md w-full">
          {/* Iridescent Shine Overlay */}
          <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-20 pointer-events-none" />

          <div className="relative mx-auto w-24 h-24">
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse" />
            <div className="absolute inset-0 flex items-center justify-center">
              <CreditCard className="w-16 h-16 text-primary animate-bounce shadow-primary/20" />
            </div>
          </div>
          <div className="space-y-3 relative z-10">
            <h2 className="text-3xl font-heading font-black text-slate-900 dark:text-white tracking-tight">
              {t("empty.title")}
            </h2>
            <p className="text-slate-600 dark:text-white/40 font-body leading-relaxed">
              {t("empty.description")}
            </p>
          </div>
          <Button
            variant="outline"
            className="rounded-full px-8 h-12 font-bold transition-all hover:scale-105 active:scale-95 bg-white/80 dark:bg-white/5 border-white/20 dark:border-white/10 group-hover:border-primary/50"
          >
            {t("empty.action")}
          </Button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------------------------
  return (
    <div className="relative min-h-screen">
      <div className="space-y-3 pb-12 py-4 px-2 md:space-y-10 md:pb-20 md:py-6 md:px-8 relative z-10">
        {/* ===================================================================
            HEADER
        =================================================================== */}
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight text-slate-900 dark:text-white">
            {t("title")}
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base font-body max-w-2xl">
            {t("description")}
          </p>
        </div>
        {/* ===================================================================
            SUBSCRIPTION OVERVIEW
        =================================================================== */}
        <section className="space-y-3">
          <h2 className="font-heading text-xs font-bold text-black/80 dark:text-white/80 tracking-widest uppercase mb-4">
            {t("overview.title")}
          </h2>

          <div className="grid grid-cols-1 gap-4 md:gap-8">
            {/* CURRENT PLAN CARD - Glass 2.0 Surface (Obisidan Glass V2) */}
            <div className="group relative overflow-hidden rounded-3xl border border-white/10 dark:border-white/10 bg-white/50 dark:bg-[#0a0a0d]/40 backdrop-blur-3xl p-4 md:p-8 transition-all duration-500 hover:bg-white/60 dark:hover:bg-[#0a0a0d]/60 hover:scale-[1.01] hover:-translate-y-1 shadow-2xl shadow-emerald-500/5">
              {/* Iridescent Shine Overlay - Emerald/Cyan Theme */}
              <div className="absolute inset-0 bg-linear-to-br from-emerald-400/20 via-transparent to-cyan-400/10 opacity-30 dark:opacity-20 pointer-events-none" />

              {/* Subtle Inner Glow */}
              <div className="absolute inset-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none" />

              <div className="relative z-10 flex flex-col h-full justify-between space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="font-heading text-lg font-semibold text-slate-800 dark:text-white">
                      {t("overview.currentPlan")}
                    </h3>
                    <Badge
                      variant="outline"
                      className={`backdrop-blur-md px-2.5 py-0.5 border-white/20 dark:border-white/10 transition-all ${
                        billingData.status.toLowerCase() === "active"
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : billingData.cancelAtPeriodEnd
                            ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                            : "bg-red-500/10 text-red-700 dark:text-red-400"
                      }`}
                    >
                      {billingData.cancelAtPeriodEnd
                        ? t("status.canceling")
                        : getBillingStatusLabel(t, billingData.status)}
                    </Badge>
                  </div>
                  {!(
                    isHighestTier(billingData.tierId?.toLowerCase() || "") &&
                    billingData.interval === "one_time"
                  ) && (
                    <div className="flex items-center gap-3">
                      <Button
                        onClick={handleUpgrade}
                        className="bg-linear-to-r from-chart-2 to-primary dark:from-primary dark:to-chart-2 text-white dark:text-black rounded-full w-44 h-10 font-black text-md shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/40 transition-all hover:scale-[1.05] font-heading"
                      >
                        {t("actions.upgrade")}
                        <Rocket className="w-5 h-5 animate-pulse" />
                      </Button>
                    </div>
                  )}
                </div>

                {billingData.cancelAtPeriodEnd &&
                  billingData.nextBillingDate && (
                    <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-sm flex items-start gap-2 backdrop-blur-md">
                      <AlertCircle className="w-4.5 h-4.5 mt-0.5 shrink-0" />
                      <span className="font-medium">
                        {t("status.expiringBanner", {
                          date: billingData.nextBillingDate,
                        })}
                      </span>
                    </div>
                  )}

                <div className="space-y-4">
                  <div className="flex items-baseline gap-1">
                    <span className="font-heading text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight">
                      {billingData.price}
                    </span>
                    <span className="text-slate-500 dark:text-white/40 font-medium text-lg font-body">
                      {billingData.interval === "one_time"
                        ? t("intervals.one_time")
                        : t(`intervals.${billingData.interval}`)}
                    </span>
                  </div>
                  <p className="text-slate-800 dark:text-slate-200 text-md font-medium font-body leading-relaxed max-w-md">
                    {t("overview.planPrefix")}{" "}
                    <span className="font-black text-primary">
                      {billingData.currentPlan}
                      {t("overview.planSuffix")}
                    </span>
                    .{" "}
                    {billingData.nextBillingDate && (
                      <span className="inline-flex items-center gap-1">
                        {t("overview.nextBillingDate")}{" "}
                        <span className="text-slate-800 dark:text-slate-200 font-body bg-white/40 dark:bg-white/10 px-2.5 py-1 rounded-lg border border-black/5 dark:border-white/10 font-bold whitespace-nowrap">
                          {billingData.nextBillingDate}
                        </span>
                      </span>
                    )}
                  </p>

                  {!isDefaultTier(billingData.currentPlan.toLowerCase()) &&
                    billingData.price !== "$0" &&
                    billingData.price !== "Free" && (
                      <div className="pt-3 flex flex-col gap-3">
                        <div className="flex flex-wrap items-center justify-between">
                          {!billingData.cancelAtPeriodEnd &&
                            billingData.interval !== "one_time" && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <button
                                    disabled={actionLoading}
                                    className="text-sm text-red-600 dark:text-red-500 border border-red-600 dark:border-red-500 px-4 py-2 rounded-lg font-bold transition-all cursor-pointer disabled:opacity-50 font-heading group/cancel"
                                  >
                                    {t("actions.cancel")}
                                  </button>
                                </AlertDialogTrigger>
                                <AlertDialogContent
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" && !actionLoading) {
                                      e.preventDefault();
                                      handleCancelSubscription();
                                    }
                                  }}
                                >
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      {t("cancelModal.title")}
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      {t("cancelModal.description")}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>
                                      {t("cancelModal.cancel")}
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={handleCancelSubscription}
                                      disabled={actionLoading}
                                      className="bg-red-600 text-white dark:hover:text-black"
                                    >
                                      {actionLoading ? (
                                        <>
                                          <span className="ml-0.5 animate-spin">
                                            ⏳
                                          </span>
                                        </>
                                      ) : (
                                        <>
                                          {t("cancelModal.confirm")}
                                          <CornerDownLeft strokeWidth={3} />
                                        </>
                                      )}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                          <button
                            onClick={handleManagePayment}
                            disabled={actionLoading}
                            className="text-sm text-primary font-bold transition-all cursor-pointer disabled:opacity-50 font-heading flex items-center gap-1.5 hover:opacity-80"
                          >
                            {t("paymentMethod.openCustomerPortal")}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {billingData.provider?.toLowerCase() === "creem" && (
                          <div className="p-3 rounded-xl bg-slate-500/10 border border-slate-500/20 text-slate-700 dark:text-slate-300 text-xs flex items-start gap-2 backdrop-blur-md">
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span className="font-medium">
                              {t("paymentMethod.creemPortalNote")}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                </div>
              </div>
            </div>

            {/* USAGE LIMITS CARD - Only show when usageBased is enabled */}
            {isUsageBasedEnabled && (
              <UsageLimitsCard usage={billingData.usage} />
            )}
          </div>
        </section>
        {/* ===================================================================
            ACTIVE SUBSCRIPTIONS
        =================================================================== */}
        {billingData.subscriptions && billingData.subscriptions.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-heading text-xs font-bold text-black/80 dark:text-white/80 tracking-widest uppercase mb-4">
              {t("subscriptions.title")}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:gap-8">
              {billingData.subscriptions.map((sub) => {
                // Find the tier this subscription belongs to by matching priceId
                const tier = Object.values(PRICING_TIERS).find(
                  (t) =>
                    t.stripe?.monthlyPriceId === sub.priceId ||
                    t.stripe?.yearlyPriceId === sub.priceId ||
                    t.stripe?.lifetimePriceId === sub.priceId ||
                    t.polar?.monthlyProductId === sub.priceId ||
                    t.polar?.yearlyProductId === sub.priceId ||
                    t.polar?.lifetimeProductId === sub.priceId ||
                    t.lemonSqueezy?.monthlyVariantId === sub.priceId ||
                    t.lemonSqueezy?.yearlyVariantId === sub.priceId ||
                    t.lemonSqueezy?.lifetimeVariantId === sub.priceId ||
                    t.dodo?.monthlyProductId === sub.priceId ||
                    t.dodo?.yearlyProductId === sub.priceId ||
                    t.dodo?.lifetimeProductId === sub.priceId ||
                    t.creem?.monthlyProductId === sub.priceId ||
                    t.creem?.yearlyProductId === sub.priceId ||
                    t.creem?.lifetimeProductId === sub.priceId,
                );

                return (
                  <div
                    key={sub.id}
                    className="group relative overflow-hidden rounded-3xl border border-white/10 dark:border-white/10 bg-white/50 dark:bg-[#0a0a0d]/40 backdrop-blur-xl p-6 md:p-8 shadow-sm transition-all duration-500 hover:bg-white/60 dark:hover:bg-[#0a0a0d]/60 hover:shadow-md hover:scale-[1.005]"
                  >
                    {/* Iridescent Shine Overlay - Emerald Theme */}
                    <div className="absolute inset-0 bg-linear-to-br from-emerald-400/10 via-transparent to-cyan-400/5 opacity-20 pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                      <div className="flex-1 w-full">
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                            <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div>
                            <h3 className="font-heading text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                              {sub.provider.toLowerCase() === "polar"
                                ? t("subscriptions.paidWithPolar")
                                : t("subscriptions.plan", {
                                    provider:
                                      sub.provider.charAt(0).toUpperCase() +
                                      sub.provider.slice(1),
                                  })}
                              <Badge
                                variant="outline"
                                className={`backdrop-blur-md px-2.5 py-0.5 border-white/20 dark:border-white/10 transition-all ${
                                  sub.status === "active"
                                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                    : sub.status === "canceled"
                                      ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                                      : "bg-red-500/10 text-red-700 dark:text-red-400"
                                }`}
                              >
                                {getBillingStatusLabel(t, sub.status)}
                              </Badge>
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-white/40 font-body mt-1">
                              {billingData.currentPlan}{" "}
                              {t("overview.planSuffix")}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-3">
                          {tier?.features.slice(0, 6).map((feature, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 text-sm text-slate-600 dark:text-white/60 font-body"
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col items-end justify-center gap-3 min-w-fit ml-auto">
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-black/80 dark:text-white/80 uppercase tracking-widest mb-2">
                            {t("subscriptions.billingPeriod")}
                          </p>
                          <div className="flex items-center gap-2">
                            <div className="flex flex-col items-end">
                              <span className="font-body text-xs bg-white/40 dark:bg-white/5 px-2.5 py-1.5 rounded-lg border border-black/5 dark:border-white/10 text-slate-700 dark:text-white/80 font-bold">
                                {t("subscriptions.from")}{" "}
                                {sub.currentPeriodStart}
                              </span>
                            </div>
                            <span className="text-black/80 dark:text-white/80">
                              -
                            </span>
                            <div className="flex flex-col items-start">
                              <span className="font-body text-xs bg-white/40 dark:bg-white/5 px-2.5 py-1.5 rounded-lg border border-black/5 dark:border-white/10 text-slate-700 dark:text-white/80 font-bold">
                                {t("subscriptions.to")} {sub.currentPeriodEnd}
                              </span>
                            </div>
                          </div>
                        </div>

                        {sub.trialEnd && (
                          <p className="text-xs text-amber-600 dark:text-amber-400 font-bold font-body flex items-center gap-1.5 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20">
                            <Rocket className="w-3.5 h-3.5" />
                            {t("subscriptions.trialEnds", {
                              date: sub.trialEnd,
                            })}
                          </p>
                        )}

                        {sub.cancelAtPeriodEnd && sub.currentPeriodEnd && (
                          <p className="text-xs text-red-600 dark:text-red-400 font-bold font-body flex items-center gap-1.5 bg-red-500/10 px-3 py-1.5 rounded-full border border-red-500/20">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {t("subscriptions.endsOn", {
                              date: sub.currentPeriodEnd,
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
        {/* ===================================================================
            PURCHASED PRODUCTS
        =================================================================== */}
        {billingData.purchases && billingData.purchases.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-heading text-xs font-bold text-black/80 dark:text-white/80 tracking-widest uppercase mb-4">
              {t("purchases.title")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
              {billingData.purchases.map((purchase) => (
                <div
                  key={purchase.id}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 dark:border-white/10 bg-white/50 dark:bg-[#0a0a0d]/40 backdrop-blur-xl p-5 shadow-sm transition-all duration-300 hover:bg-white/60 dark:hover:bg-[#0a0a0d]/60 hover:scale-[1.02] hover:-translate-y-1"
                >
                  {/* Iridescent Shine Overlay - Sky/Blue Theme */}
                  <div className="absolute inset-0 bg-linear-to-br from-sky-400/15 via-transparent to-indigo-500/10 opacity-20 pointer-events-none" />

                  {/* Subtle Inner Glow */}
                  <div className="absolute inset-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none" />

                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-heading font-bold text-md text-slate-800 dark:text-white line-clamp-1">
                        {purchase.productName}
                      </h3>
                      <StatusBadge
                        status={
                          purchase.status === "completed" ? "Paid" : "Failed"
                        }
                      />
                    </div>

                    <div className="space-y-2 mb-6">
                      <div className="flex justify-between text-sm font-body text-slate-600 dark:text-white/20">
                        <span>{t("purchases.amount")}</span>
                        <span className="font-body text-slate-900 dark:text-white font-black bg-white/40 dark:bg-white/10 px-2 py-0.5 rounded border border-black/5 dark:border-white/10">
                          {purchase.amount}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm font-body text-slate-600 dark:text-white/20">
                        <span>{t("purchases.date")}</span>
                        <span className="font-body text-slate-800 dark:text-white/80 font-bold bg-white/40 dark:bg-white/10 px-2 py-0.5 rounded border border-black/5 dark:border-white/10">
                          {purchase.purchasedAt}
                        </span>
                      </div>
                    </div>

                    {purchase.productId && (
                      <Button
                        variant={purchase.isExpired ? "ghost" : "secondary"}
                        className={`w-full h-10 text-sm font-bold rounded-xl gap-2 transition-all shadow-sm ${
                          purchase.isExpired
                            ? "opacity-50 cursor-not-allowed"
                            : "hover:scale-[1.02] active:scale-[0.98] hover:shadow-md bg-primary hover:bg-white dark:hover:bg-black hover:border-primary hover:border text-white dark:text-slate-900 dark:hover:text-primary hover:text-primary"
                        }`}
                        disabled={purchase.isExpired}
                        asChild={!purchase.isExpired}
                      >
                        {purchase.isExpired ? (
                          <>
                            <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                            {t("status.expired")}
                          </>
                        ) : (
                          <a
                            href={`/api/downloads/${purchase.downloadToken}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            {t("purchases.download")}
                          </a>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        {/* ===================================================================
            BILLING HISTORY - Glass Table
        =================================================================== */}
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0">
            <h2 className="font-heading text-xs font-bold text-black/80 dark:text-white/80 tracking-widest uppercase flex items-center">
              {t("history.title")}
            </h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full border-white/10 dark:border-white/5 bg-white/50 dark:bg-white/5 hover:bg-white/60 dark:hover:bg-white/10 backdrop-blur-md gap-2 font-bold text-slate-600 dark:text-slate-400 h-8 px-4 transition-all shadow-sm hover:shadow-md"
                >
                  <Filter className="w-3.5 h-3.5" />
                  {invoiceFilter === "All"
                    ? t("history.filter.all")
                    : t(`history.filter.${invoiceFilter.toLowerCase()}`)}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-white/20 dark:border-white/10 rounded-2xl shadow-2xl"
              >
                <DropdownMenuCheckboxItem
                  checked={invoiceFilter === "All"}
                  onCheckedChange={() => setInvoiceFilter("All")}
                  className="rounded-lg focus:bg-primary/10 cursor-pointer"
                >
                  {t("history.filter.all")}
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={invoiceFilter === "Paid"}
                  onCheckedChange={() => setInvoiceFilter("Paid")}
                  className="rounded-lg focus:bg-primary/10 cursor-pointer"
                >
                  {t("history.filter.paid")}
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={invoiceFilter === "Pending"}
                  onCheckedChange={() => setInvoiceFilter("Pending")}
                  className="rounded-lg focus:bg-primary/10 cursor-pointer"
                >
                  {t("history.filter.pending")}
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={invoiceFilter === "Failed"}
                  onCheckedChange={() => setInvoiceFilter("Failed")}
                  className="rounded-lg focus:bg-primary/10 cursor-pointer"
                >
                  {t("history.filter.failed")}
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div
            className="group relative overflow-hidden rounded-3xl border border-white/10 dark:border-white/10 bg-white/50 dark:bg-[#0a0a0d]/40 backdrop-blur-2xl transition-all duration-500 hover:bg-white/60 dark:hover:bg-[#0a0a0d]/60 shadow-sm"
            style={{ boxShadow: "0 8px 32px -8px rgba(99, 102, 241, 0.05)" }}
          >
            {/* Iridescent Shine Overlay */}
            <div className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-transparent opacity-5 pointer-events-none" />

            {/* Subtle Inner Glow */}
            <div className="absolute inset-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)] pointer-events-none" />

            <div className="relative z-10 overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-black/5 dark:border-white/5 bg-slate-50/50 dark:bg-white/5">
                    <th className="px-3 py-3 md:px-8 md:py-4 font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-[0.15em] font-heading">
                      {t("history.date")}
                    </th>
                    <th className="px-3 py-3 md:px-8 md:py-4 font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-[0.15em] font-heading">
                      {t("history.description")}
                    </th>
                    <th className="px-3 py-3 md:px-8 md:py-4 font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-[0.15em] font-heading">
                      {t("history.amount")}
                    </th>
                    <th className="px-3 py-3 md:px-8 md:py-4 font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-[0.15em] font-heading">
                      {t("history.status")}
                    </th>
                    <th className="px-3 py-3 md:px-8 md:py-4 font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-[0.15em] font-heading text-center">
                      {t("history.invoice")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/5">
                  {billingData.invoices.filter(
                    (inv) =>
                      invoiceFilter === "All" || inv.status === invoiceFilter,
                  ).length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-3 py-8 md:px-8 md:py-12 text-center text-slate-500 dark:text-slate-400 font-body"
                      >
                        {t("history.empty")}
                      </td>
                    </tr>
                  ) : (
                    billingData.invoices
                      .filter(
                        (inv) =>
                          invoiceFilter === "All" ||
                          inv.status === invoiceFilter,
                      )
                      .map((invoice) => (
                        <tr
                          key={invoice.id}
                          className="hover:bg-white/40 dark:hover:bg-white/5 transition-colors cursor-default"
                        >
                          <td className="px-3 py-3 md:px-8 md:py-5 font-bold text-slate-900 dark:text-white font-body text-xs whitespace-nowrap">
                            {invoice.date}
                          </td>
                          <td className="px-3 py-3 md:px-8 md:py-5 text-slate-600 dark:text-slate-400 font-medium font-body max-w-[200px] truncate">
                            {invoice.description || t("history.invoice")}
                          </td>
                          <td className="px-3 py-3 md:px-8 md:py-5 font-bold text-slate-900 dark:text-white font-body">
                            {invoice.amount}
                          </td>
                          <td className="px-3 py-3 md:px-8 md:py-5">
                            <StatusBadge status={invoice.status} />
                          </td>
                          <td className="px-3 py-3 md:px-8 md:py-5 text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDownloadInvoice(invoice.id)}
                              className="h-8 w-auto px-4 rounded-full hover:bg-primary/10 hover:text-primary text-slate-400 dark:text-slate-500 gap-2 font-bold transition-all shadow-none hover:shadow-sm"
                            >
                              {t("history.download")}
                              <Download className="w-3.5 h-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        {/* ===================================================================
            PAYMENT METHOD
        =================================================================== */}
        {["stripe", "lemon squeezy", "dodo"].includes(
          billingData.provider?.toLowerCase() || "",
        ) && (
          <section className="space-y-3">
            <h2 className="font-heading text-xs font-bold text-black/80 dark:text-white/80 tracking-widest uppercase mb-4">
              {t("paymentMethod.title")}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 w-full gap-4 md:gap-8">
              {billingData.paymentMethods &&
              billingData.paymentMethods.length > 0 ? (
                billingData.paymentMethods.map((pm, idx) => (
                  <div
                    key={`${pm.brand}-${pm.last4}-${idx}`}
                    className="group relative overflow-hidden rounded-3xl border border-white/10 dark:border-white/10 bg-white/50 dark:bg-[#0a0a0d]/40 backdrop-blur-2xl p-4 md:p-8 shadow-sm transition-all duration-500 hover:bg-white/60 dark:hover:bg-[#0a0a0d]/60 hover:shadow-md hover:scale-[1.01] hover:-translate-y-1 flex-1 flex flex-col justify-between min-h-[180px] md:min-h-[220px]"
                  >
                    {/* Iridescent Shine Overlay - Indigo Theme */}
                    <div className="absolute inset-0 bg-linear-to-br from-indigo-500/15 via-transparent to-blue-500/5 opacity-20 pointer-events-none" />

                    {/* Subtle Inner Glow */}
                    <div className="absolute inset-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none" />

                    <div className="relative z-10 flex justify-between items-start">
                      <CreditCard className="w-8 h-8 text-slate-800 dark:text-white/80" />
                      <span className="font-heading text-[10px] font-bold text-slate-400 dark:text-white/40 uppercase tracking-[0.2em] bg-white/50 dark:bg-white/5 px-2 py-0.5 rounded-lg border border-black/5 dark:border-white/10">
                        {pm.brand}
                      </span>
                    </div>
                    <div className="relative z-10 space-y-1 mt-8">
                      <div className="flex items-center gap-2 text-slate-900 dark:text-white font-body text-xl">
                        <span className="text-slate-400 dark:text-white/20 tracking-widest">
                          •••• •••• ••••
                        </span>
                        <span className="font-black tracking-tight drop-shadow-sm">
                          {pm.last4}
                        </span>
                      </div>
                      {pm.expMonth > 0 && pm.expYear > 0 && (
                        <p className="text-xs text-slate-500 dark:text-white/60 font-bold font-body">
                          {t("paymentMethod.expires", {
                            date: `${pm.expMonth.toString().padStart(2, "0")}/${pm.expYear.toString().slice(-2)}`,
                          }) ||
                            `Expires ${pm.expMonth.toString().padStart(2, "0")}/${pm.expYear.toString().slice(-2)}`}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="relative rounded-3xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 backdrop-blur-sm p-4 md:p-8 flex flex-col items-center justify-center text-center gap-2 min-h-[180px] md:min-h-[220px]">
                  <CreditCard className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-2" />
                  <span className="font-heading text-sm font-bold text-slate-500 dark:text-slate-400">
                    {t("paymentMethod.noPaymentMethod")}
                  </span>
                </div>
              )}

              {/* Add/Manage Payment - Glass Dashed Card */}
              <button
                onClick={handleManagePayment}
                disabled={actionLoading}
                className="relative rounded-3xl border-2 border-dashed border-slate-200 dark:border-white/10 hover:border-primary/50 dark:hover:border-primary/50 bg-white/30 dark:bg-[#0a0a0d]/20 hover:bg-primary/5 dark:hover:bg-primary/5 transition-all duration-300 flex flex-col items-center justify-center gap-4 group cursor-pointer backdrop-blur-md min-h-[180px] md:min-h-[220px] disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5"
              >
                <div className="w-14 h-14 rounded-full bg-white dark:bg-slate-950 shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ring-4 ring-white/50 group-hover:ring-primary/10 dark:ring-white/5 dark:group-hover:ring-primary/5">
                  {actionLoading ? (
                    <span className="w-6 h-6 text-slate-400 animate-spin flex items-center justify-center text-xl">
                      ⏳
                    </span>
                  ) : (
                    <Plus className="w-6 h-6 text-slate-400 group-hover:text-primary transition-colors" />
                  )}
                </div>
                <span className="font-heading text-[10px] font-bold text-slate-400 dark:text-white/40 uppercase tracking-widest group-hover:text-primary transition-colors">
                  {actionLoading
                    ? t("toasts.openingPortal")
                    : t("paymentMethod.manageViaPortal")}
                </span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
