/**
 * =============================================================================
 * BILLING CONTENT
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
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
 * - Uses tri-font system: `font-heading`, `font-body`, `font-mono` (SKILL.md §2)
 * - Colored shadows for ambient depth (e.g., `shadow-emerald-500/20`)
 * - Cards lift on hover with `-translate-y-1` and `shadow-lg`
 *
 * Features:
 * - **Subscription Overview**: Current plan, pricing, and status badge.
 * - **Usage Limits**: Only shown when `config.billing.usageBased === true`.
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
  Check,
  AlertCircle,
  Loader2,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import { mockBillingData, USE_MOCK_DATA } from "@/lib/constants/mock-data";
import {
  getBillingData,
  openBillingPortal,
  cancelSubscription,
} from "@/app/actions/billing";
import { config } from "@/lib/config";
import { useTranslations } from "next-intl";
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

// =============================================================================
// TYPES
// =============================================================================

interface Invoice {
  id: string;
  invoiceNumber?: string;
  date: string;
  amount: string;
  status: string;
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
  usage: {
    apiCalls: UsageMetric;
    storage: UsageMetric;
    projects?: UsageMetric;
  };
  invoices: Invoice[];
  paymentMethod?: {
    type: string;
    last4: string;
    expiry: string;
  };
  user: {
    name: string;
    email: string;
  };
}

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

/**
 * @component StatusBadge
 * @description Renders invoice status with appropriate colors.
 */
function StatusBadge({ status }: { status: string }) {
  if (status === "Paid") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-100/50 px-2.5 py-0.5 rounded-full border border-emerald-200/60 backdrop-blur-sm">
        <Check className="w-3 h-3" />
        {status}
      </span>
    );
  }
  if (status === "Failed") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 bg-rose-100/50 px-2.5 py-0.5 rounded-full border border-rose-200/60 backdrop-blur-sm">
        <AlertCircle className="w-3 h-3" />
        {status}
      </span>
    );
  }
  return (
    <Badge variant="secondary" className="bg-slate-100/50 backdrop-blur-sm">
      {status}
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
      <div className="space-y-10 pb-20 py-6 px-8 relative z-10">
        <div className="space-y-2">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    </div>
  );
}

/**
 * @component UsageLimitsCard
 * @description Displays usage metrics (API calls, storage) with progress bars.
 * Only rendered when `config.billing.usageBased === true`.
 */
function UsageLimitsCard({ usage }: { usage: BillingData["usage"] }) {
  const apiPercentage =
    usage.apiCalls.limit && usage.apiCalls.limit > 0
      ? Math.round((usage.apiCalls.current / usage.apiCalls.limit) * 100)
      : 0;

  const storagePercentage =
    usage.storage.limit && usage.storage.limit > 0
      ? Math.round((usage.storage.current / usage.storage.limit) * 100)
      : 0;

  return (
    <div
      className="group relative overflow-hidden rounded-3xl border border-white/80 bg-linear-to-br from-white/80 via-white/60 to-blue-100/50 backdrop-blur-3xl p-8 transition-all duration-500 hover:scale-[1.01] hover:-translate-y-1"
      style={{ boxShadow: "0 8px 32px -8px rgba(59, 130, 246, 0.2)" }}
    >
      {/* Iridescent Shine Effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          background: `linear-gradient(105deg, transparent 40%, rgba(59, 130, 246, 0.1) 45%, white 50%, rgba(59, 130, 246, 0.1) 55%, transparent 60%)`,
          backgroundSize: "200% 100%",
        }}
      />

      <div className="relative z-10 space-y-8">
        <h3 className="font-heading text-lg font-semibold text-slate-700">
          Usage Limits
        </h3>

        <div className="space-y-8">
          {/* API Usage */}
          {usage.apiCalls.limit && (
            <div className="space-y-3 group/bar">
              <div className="flex justify-between items-end">
                <span className="text-sm font-medium text-slate-500 font-body">
                  API Calls/day
                </span>
                <span className="text-sm font-bold text-slate-900 font-mono bg-white/50 dark:bg-black/50 px-2 py-0.5 rounded-md border border-white/60 dark:border-white/10">
                  {usage.apiCalls.current >= 1000
                    ? `${(usage.apiCalls.current / 1000).toFixed(1)}k`
                    : usage.apiCalls.current}{" "}
                  <span className="text-slate-400">/</span>{" "}
                  {usage.apiCalls.limit >= 1000
                    ? `${(usage.apiCalls.limit / 1000).toFixed(0)}k`
                    : usage.apiCalls.limit}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden shadow-inner border border-black/5">
                <div
                  className="h-full bg-linear-to-r from-violet-500 to-indigo-500 rounded-full shadow-[0_0_12px_rgba(99,102,241,0.6)] transition-all duration-1000 ease-out"
                  style={{ width: `${Math.min(apiPercentage, 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Storage Usage */}
          {usage.storage.limit && (
            <div className="space-y-3 group/bar">
              <div className="flex justify-between items-end">
                <span className="text-sm font-medium text-slate-500 font-body">
                  Storage
                </span>
                <span className="text-sm font-bold text-slate-900 font-mono bg-white/50 dark:bg-black/50 px-2 py-0.5 rounded-md border border-white/60 dark:border-white/10">
                  {usage.storage.current}{" "}
                  <span className="text-slate-400">/</span>{" "}
                  {usage.storage.limit} {usage.storage.unit || "GB"}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden shadow-inner border border-black/5">
                <div
                  className="h-full bg-linear-to-r from-amber-400 to-orange-500 rounded-full shadow-[0_0_12px_rgba(249,115,22,0.6)] transition-all duration-1000 ease-out"
                  style={{ width: `${Math.min(storagePercentage, 100)}%` }}
                />
              </div>
            </div>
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
  const t = useTranslations("Billing");

  // Check if usage-based billing is enabled
  const isUsageBasedEnabled = config.billing.usageBased;

  // ---------------------------------------------------------------------------
  // DATA FETCHING
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getBillingData();

        if (result.success && result.data) {
          // Transform server data to component format
          setBillingData({
            currentPlan: result.data.currentPlan,
            price: result.data.price,
            interval: result.data.interval,
            status: result.data.status,
            nextBillingDate: result.data.nextBillingDate,
            cancelAtPeriodEnd: result.data.cancelAtPeriodEnd,
            hasActiveSubscription: result.data.hasActiveSubscription,
            usage: result.data.usage,
            invoices: result.data.invoices,
            user: result.data.user,
          });
        } else if (USE_MOCK_DATA) {
          // Fallback to mock data when database is empty
          setBillingData({
            currentPlan: mockBillingData.currentPlan,
            price: mockBillingData.price,
            interval: mockBillingData.interval,
            status: mockBillingData.status,
            nextBillingDate: mockBillingData.nextBillingDate,
            cancelAtPeriodEnd: false,
            hasActiveSubscription: true,
            usage: {
              apiCalls: mockBillingData.usage.apiCalls,
              storage: mockBillingData.usage.storage,
              projects: mockBillingData.usage.projects,
            },
            invoices: mockBillingData.invoices,
            paymentMethod: mockBillingData.paymentMethod,
            user: {
              name: "Demo User",
              email: "demo@example.com",
            },
          });
        }
      } catch (error) {
        console.error("[BillingContent] Failed to fetch billing data:", error);
        toast.error("Failed to load billing data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ---------------------------------------------------------------------------
  // HANDLERS
  // ---------------------------------------------------------------------------
  const handleUpgrade = () => router.push("/pricing");

  const handleFilter = () => toast.info("Filter coming soon");

  const handleDownloadInvoice = (id: string) => {
    toast.success(`Downloading invoice ${id}...`);
  };

  const handleManagePayment = async () => {
    setActionLoading(true);
    try {
      const result = await openBillingPortal();
      if (!result.success) {
        toast.error(result.error || "Failed to open billing portal");
      }
      // openBillingPortal redirects on success
    } catch {
      toast.error("Failed to open billing portal");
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
          });
        }
      } else {
        toast.error("Failed to cancel subscription");
      }
    } catch (error) {
      console.error(error);
      toast.error("An unexpected error occurred");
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
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <CreditCard className="w-16 h-16 text-slate-300 mx-auto" />
          <h2 className="text-2xl font-heading font-bold text-slate-900">
            No billing data
          </h2>
          <p className="text-slate-600 font-body">
            Please contact support if you believe this is an error.
          </p>
        </div>
      </div>
    );
  }

  // Get payment method (from API or mock)
  const paymentMethod = billingData.paymentMethod || {
    type: "Visa",
    last4: "4242",
    expiry: "12/28",
  };

  // ---------------------------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------------------------
  return (
    <div className="relative min-h-screen">
      <div className="space-y-10 pb-20 py-6 px-8 relative z-10">
        {/* ===================================================================
            HEADER
        =================================================================== */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold font-heading tracking-tight text-slate-900">
            Billing
          </h1>
          <p className="text-slate-700 text-base font-body max-w-2xl">
            Manage your subscription, view payment history, and update your
            billing details.
          </p>
        </div>

        {/* ===================================================================
            SUBSCRIPTION OVERVIEW
        =================================================================== */}
        <section className="space-y-6">
          <h2 className="font-heading text-xs font-bold text-slate-400 tracking-widest uppercase">
            Subscription Overview
          </h2>

          <div
            className={`grid grid-cols-1 gap-8 ${isUsageBasedEnabled ? "lg:grid-cols-2" : "lg:grid-cols-1"}`}
          >
            {/* CURRENT PLAN CARD - Glass 2.0 Surface */}
            <div
              className="group relative overflow-hidden rounded-3xl border border-white/80 bg-linear-to-br from-white/80 via-white/60 to-emerald-100/50 backdrop-blur-3xl p-8 transition-all duration-500 hover:scale-[1.01] hover:-translate-y-1"
              style={{ boxShadow: "0 8px 32px -8px rgba(16, 185, 129, 0.2)" }}
            >
              {/* Iridescent Shine Effect */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                style={{
                  background: `linear-gradient(105deg, transparent 40%, rgba(16, 185, 129, 0.1) 45%, white 50%, rgba(16, 185, 129, 0.1) 55%, transparent 60%)`,
                  backgroundSize: "200% 100%",
                }}
              />

              <div className="relative z-10 flex flex-col h-full justify-between space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="font-heading text-lg font-semibold text-slate-700">
                      Current Plan
                    </h3>
                    <Badge
                      variant="outline"
                      className={`backdrop-blur-md px-2.5 py-0.5 ${
                        billingData.status.toLowerCase() === "active"
                          ? "border-emerald-200 bg-emerald-50/50 text-emerald-700"
                          : billingData.cancelAtPeriodEnd
                            ? "border-amber-200 bg-amber-50/50 text-amber-700"
                            : "border-rose-200 bg-rose-50/50 text-rose-700"
                      }`}
                    >
                      {billingData.cancelAtPeriodEnd
                        ? t("status.canceling")
                        : billingData.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    {!billingData.cancelAtPeriodEnd &&
                      billingData.status.toLowerCase() === "active" &&
                      billingData.price !== "Free" && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                              disabled={actionLoading}
                            >
                              {t("actions.cancel")}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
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
                                className="bg-rose-600 hover:bg-rose-700 focus:ring-rose-600"
                              >
                                {t("cancelModal.confirm")}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    <Button
                      onClick={handleUpgrade}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full w-40 h-10 font-medium text-sm shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Upgrade Plan
                      <Rocket className="w-3.5 h-3.5 ml-2" />
                    </Button>
                  </div>
                </div>

                {billingData.cancelAtPeriodEnd &&
                  billingData.nextBillingDate && (
                    <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>
                        {t("status.expiringBanner", {
                          date: billingData.nextBillingDate,
                        })}
                      </span>
                    </div>
                  )}

                <div className="space-y-4">
                  <div className="flex items-baseline gap-1">
                    <span className="font-heading text-5xl font-bold text-slate-900 tracking-tight">
                      {billingData.price}
                    </span>
                    <span className="text-slate-400 font-medium text-lg font-body">
                      /{billingData.interval}
                    </span>
                  </div>
                  <p className="text-slate-500 text-sm font-medium font-body">
                    You are on the{" "}
                    <span className="font-bold text-slate-700">
                      {billingData.currentPlan} Plan
                    </span>
                    .
                    {billingData.nextBillingDate && (
                      <>
                        {" "}
                        Next billing date:{" "}
                        <span className="text-slate-700 font-mono text-xs">
                          {billingData.nextBillingDate}
                        </span>
                        .
                      </>
                    )}
                  </p>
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
            BILLING HISTORY - Glass Table
        =================================================================== */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xs font-bold text-slate-400 tracking-widest uppercase">
              Billing History
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={handleFilter}
              className="rounded-full border-white/60 bg-white/40 dark:bg-black/40 hover:bg-white/60 dark:hover:bg-black/60 backdrop-blur-md gap-2 font-medium text-slate-600 h-8"
            >
              <Filter className="w-3.5 h-3.5" />
              Filter
            </Button>
          </div>

          <div
            className="rounded-3xl border border-white/80 bg-linear-to-br from-white/80 via-white/60 to-indigo-100/50 backdrop-blur-3xl overflow-hidden shadow-sm transition-all duration-500 hover:shadow-md"
            style={{ boxShadow: "0 8px 32px -8px rgba(99, 102, 241, 0.1)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-black/5 bg-white/20">
                    <th className="px-8 py-4 font-semibold text-slate-400 uppercase text-xs tracking-wider font-heading">
                      Date
                    </th>
                    <th className="px-8 py-4 font-semibold text-slate-400 uppercase text-xs tracking-wider font-heading">
                      Description
                    </th>
                    <th className="px-8 py-4 font-semibold text-slate-400 uppercase text-xs tracking-wider font-heading">
                      Amount
                    </th>
                    <th className="px-8 py-4 font-semibold text-slate-400 uppercase text-xs tracking-wider font-heading">
                      Status
                    </th>
                    <th className="px-8 py-4 font-semibold text-slate-400 uppercase text-xs tracking-wider font-heading text-center">
                      Invoice
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {billingData.invoices.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-8 py-12 text-center text-slate-500 font-body"
                      >
                        No invoices yet
                      </td>
                    </tr>
                  ) : (
                    billingData.invoices.map((invoice) => (
                      <tr
                        key={invoice.id}
                        className="hover:bg-white/40 dark:hover:bg-black/40 transition-colors cursor-default"
                      >
                        <td className="px-8 py-5 font-bold text-slate-700 font-mono text-xs">
                          {invoice.date}
                        </td>
                        <td className="px-8 py-5 text-slate-500 font-medium font-body">
                          {billingData.currentPlan} Plan
                        </td>
                        <td className="px-8 py-5 font-bold text-slate-700 font-mono">
                          {invoice.amount}
                        </td>
                        <td className="px-8 py-5">
                          <StatusBadge status={invoice.status} />
                        </td>
                        <td className="px-8 py-5 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadInvoice(invoice.id)}
                            className="h-8 w-auto px-4 rounded-full hover:bg-white/60 dark:hover:bg-black/60 hover:text-slate-900 text-slate-400 gap-2 font-medium transition-all"
                          >
                            Download
                            <Download className="w-4 h-4" />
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
        <section className="space-y-6">
          <h2 className="font-heading text-xs font-bold text-slate-400 tracking-widest uppercase">
            Payment Method
          </h2>

          <div className="flex flex-col sm:flex-row w-full gap-8">
            {/* Holographic Credit Card */}
            <div className="group relative perspective-1000 sm:w-96 shrink-0">
              <div className="relative overflow-hidden rounded-3xl aspect-[1.586/1] p-8 shadow-2xl transition-all duration-500 transform group-hover:rotate-x-3 group-hover:rotate-y-3 group-hover:scale-105">
                <div className="absolute inset-0 bg-linear-to-br from-neutral-800 via-neutral-900 to-black z-0" />
                <div className="absolute inset-0 z-1 bg-linear-to-tr from-transparent via-white/10 to-transparent -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-1000" />
                <div className="absolute inset-0 z-1 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.2),transparent_70%)]" />

                <div className="relative z-10 flex flex-col justify-between h-full text-white/90">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-9 rounded-md bg-linear-to-br from-yellow-200 to-yellow-500 shadow-sm opacity-90 border-[0.5px] border-white/40" />
                      <span className="font-heading text-2xl font-bold tracking-tighter drop-shadow-md text-white">
                        {paymentMethod.type.toUpperCase()}
                      </span>
                    </div>
                    <span className="font-mono text-xs opacity-60 tracking-widest">
                      DEBIT
                    </span>
                  </div>

                  <div className="space-y-6 w-full">
                    <div className="font-mono text-2xl tracking-[0.2em] drop-shadow-md text-white">
                      •••• •••• •••• {paymentMethod.last4}
                    </div>
                    <div className="flex justify-between items-end text-xs font-medium tracking-widest opacity-80">
                      <span className="uppercase font-body">
                        {billingData.user.name}
                      </span>
                      <span className="font-mono">{paymentMethod.expiry}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Add/Manage Payment - Glass Dashed Card */}
            <button
              onClick={handleManagePayment}
              disabled={actionLoading}
              className="relative rounded-3xl border-2 border-dashed border-slate-300 hover:border-slate-400 bg-white/30 dark:bg-black/30 hover:bg-white/50 dark:hover:bg-black/50 transition-all duration-300 flex-1 flex flex-col items-center justify-center gap-4 group cursor-pointer backdrop-blur-sm min-h-[220px] sm:min-h-0 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-1"
            >
              <div className="w-14 h-14 rounded-full bg-background shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ring-4 ring-white/50 group-hover:ring-white/80 dark:ring-white/10 dark:group-hover:ring-white/20">
                {actionLoading ? (
                  <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
                ) : (
                  <Plus className="w-6 h-6 text-slate-400 group-hover:text-slate-600" />
                )}
              </div>
              <span className="font-heading text-sm font-bold text-slate-500 group-hover:text-slate-700">
                {actionLoading ? "Opening Portal..." : "Manage Payment Methods"}
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
