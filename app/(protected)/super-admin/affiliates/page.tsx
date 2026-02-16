/**
 * =============================================================================
 * AFFILIATES
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import {
  getAffiliateApplications,
  getAffiliatePendingPayouts,
} from "@/app/actions/admin";
import { AdminAffiliateClient } from "./affiliates-client";
import { generatePageMetadata } from "@/lib/seo";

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
  const [appsResult, payoutsResult] = await Promise.all([
    getAffiliateApplications(),
    getAffiliatePendingPayouts(),
  ]);

  const applications =
    appsResult.success && appsResult.data ? appsResult.data : [];
  const payouts =
    payoutsResult.success && payoutsResult.data ? payoutsResult.data : [];

  return (
    <div className="p-6">
      <AdminAffiliateClient
        initialApplications={applications}
        initialPayouts={payouts}
      />
    </div>
  );
}
