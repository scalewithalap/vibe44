/**
 * =============================================================================
 * AFFILIATE DASHBOARD
 * =============================================================================
 *
 * The dashboard for partners to track their performance, earnings, and referrals.
 *
 * ARCHITECTURE:
 * - **Server Component**: Fetches data directly on the server for zero-layout-shift.
 * - **Glassmorphism 2.0**: Uses `bg-white/40` and `backdrop-blur-xl` via components.
 * - **Component Composition**: Uses specialized sub-components for maintainability.
 */

import {
  getAffiliateStatus,
  getAffiliateStats,
  getAffiliatePayouts,
  getAffiliateLink,
} from "@/app/actions/affiliate";
import { ApplicationCard } from "@/components/dashboard/affiliate/application-card";
import { ReferralLink } from "@/components/dashboard/affiliate/referral-link";
import { StatsGrid } from "@/components/dashboard/affiliate/stats-grid";
import { PayoutHistory } from "@/components/dashboard/affiliate/payout-history";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { isAffiliatesEnabled } from "@/lib/config/app";

export default async function AffiliatePage() {
  if (!isAffiliatesEnabled()) redirect("/dashboard");

  const t = await getTranslations("Affiliate.dashboard");
  // 1. Check status first
  const statusResult = await getAffiliateStatus();
  const isAffiliate = statusResult.success && statusResult.data?.isAffiliate;
  const status = statusResult.success ? statusResult.data?.status : null;

  // 2. Not an affiliate? Show application card immediately
  if (!isAffiliate) {
    return (
      <ApplicationCard
        initialStatus={
          status || (statusResult.data?.affiliate ? "rejected" : null)
        }
      />
    );
  }

  // 3. Is Affiliate? Fetch dashboard data in parallel
  const [statsResult, payoutsResult, linkResult] = await Promise.all([
    getAffiliateStats(),
    getAffiliatePayouts(),
    getAffiliateLink(),
  ]);

  const stats =
    statsResult.success && statsResult.data
      ? statsResult.data
      : {
          totalClicks: 0,
          totalConversions: 0,
          totalEarnings: 0,
          pendingEarnings: 0,
          conversionRate: 0,
        };

  const payouts =
    payoutsResult.success && payoutsResult.data ? payoutsResult.data : [];
  const referralLink =
    linkResult.success && linkResult.data ? linkResult.data : "";

  // 4. Render Dashboard
  return (
    <div className="flex-1 space-y-4 px-2 pt-3 pb-4 md:space-y-6 md:px-4 md:pt-4 md:pb-6">
      <div className="flex flex-col items-start justify-between mb-2 md:mb-4">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-heading">
          {t("title")}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          {t("description")}
        </p>
      </div>

      {/* Referral Link */}
      <ReferralLink link={referralLink} />

      {/* Stats Grid */}
      <StatsGrid stats={stats} />

      {/* Payout History */}
      <PayoutHistory payouts={payouts} />
    </div>
  );
}
