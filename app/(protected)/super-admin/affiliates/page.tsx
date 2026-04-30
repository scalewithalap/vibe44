/**
 * =============================================================================
 * AFFILIATES
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

import {
  getAffiliateApplications,
  getAffiliatePendingPayouts,
} from "@/app/actions/super-admin";
import { AdminAffiliateClient } from "@/components/super-admin/affiliates/affiliates-client";
import { generatePageMetadata } from "@/lib/seo";
import { redirect } from "next/navigation";
import { isAffiliatesEnabled } from "@/lib/config/app";

// Force dynamic rendering as this route uses cookies for auth
/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

/**
 * Metadata.
 */
export const metadata = generatePageMetadata({
  title: "Affiliate Management - Admin Panel",
  description: "Manage affiliate applications and payouts",
  noIndex: true,
});

export default async function AdminAffiliatePage() {
  if (!isAffiliatesEnabled()) redirect("/super-admin");
  const [appsResult, payoutsResult] = await Promise.all([
    getAffiliateApplications(),
    getAffiliatePendingPayouts(),
  ]);

  const applications =
    appsResult.success && appsResult.data ? appsResult.data.applications : [];
  const payouts =
    payoutsResult.success && payoutsResult.data ? payoutsResult.data : [];

  return (
    <div className="p-3 md:p-6">
      <AdminAffiliateClient
        initialApplications={applications}
        initialPayouts={payouts}
      />
    </div>
  );
}
