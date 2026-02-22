/**
 * =============================================================================
 * BILLING PAGE
 * =============================================================================
 *
 * Dedicated subscription and billing management interface.
 *
 * DESIGN PHILOSOPHY:
 * - **Glassmorphism**: Uses `bg-white/40` and `backdrop-blur-xl` for the premium feel.
 * - **Bento Grid**: Data is organized into distinct, high-contrast cards.
 * - **Data Density**: Shows usage metrics (projects, storage, API) in a compact view.
 *
 * @see /lib/config.ts for billing configuration (credits, tiers).
 */

import { BillingContent } from "@/components/dashboard/billing/billing-content";
import { generatePageMetadata } from "@/lib/seo";

// =============================================================================
// METADATA
// =============================================================================

/**
 * Metadata.
 */
export const metadata = generatePageMetadata({
  title: "Billing",
  description: "Manage your subscription and billing information.",
  noIndex: true,
});

// =============================================================================
// PAGE COMPONENT
// =============================================================================

/**
 * Billing Page component.
 */
export default function BillingPage() {
  return <BillingContent />;
}
