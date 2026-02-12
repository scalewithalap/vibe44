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

import type { Metadata } from "next";
import { BillingContent } from "@/components/billing/billing-content";

// =============================================================================
// METADATA
// =============================================================================

export const metadata: Metadata = {
  title: "Billing",
  description: "Manage your subscription and billing information.",
};

// =============================================================================
// PAGE COMPONENT
// =============================================================================

export default function BillingPage() {
  return <BillingContent />;
}
