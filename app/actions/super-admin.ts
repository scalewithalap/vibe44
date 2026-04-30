/**
 * =============================================================================
 * SUPER ADMIN SERVER ACTIONS — BARREL EXPORT
 * =============================================================================
 *
 * Re-exports all admin server actions from domain-specific files.
 * Central import path — use `from "@/app/actions/super-admin"` for all admin actions.
 *
 * Domain files:
 * - super-admin/users.ts        — User management
 * - super-admin/organizations.ts — Organization management
 * - super-admin/affiliates.ts   — Affiliate applications & payouts
 * - super-admin/system.ts       — System health, usage reset, API usage stats
 * - super-admin/webhooks.ts     — Webhook logs, stats, retry
 * - super-admin/transactions.ts — Platform-wide transaction view
 * - super-admin/newsletters.ts  — Newsletter management
 * - super-admin/_shared.ts      — Internal helpers (requireAdmin)
 *
 * =============================================================================
 */

export { getUsers } from "./super-admin/users";

export {
  getOrganizations,
  adminDeleteOrganization,
} from "./super-admin/organizations";

export {
  getAffiliateApplications,
  approveAffiliate,
  rejectAffiliate,
  getAffiliatePendingPayouts,
  processAffiliatePayout,
} from "./super-admin/affiliates";

export {
  getSystemHealthAction,
  triggerUsageResetAction,
  getApiUsageStatsAction,
} from "./super-admin/system";

export {
  getWebhookLogsAction,
  getWebhookStatsAction,
  retryWebhookAction,
} from "./super-admin/webhooks";

export {
  generateLegalDocAction,
  publishLegalDocAction,
  getLegalDocsAction,
} from "./super-admin/legal";

export {
  getAdminTransactionsAction,
  getAdminTransactionStatsAction,
} from "./super-admin/transactions";
