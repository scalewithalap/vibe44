/**
 * =============================================================================
 * ADMIN SERVER ACTIONS — BARREL EXPORT
 * =============================================================================
 *
 * Re-exports all admin server actions from domain-specific files.
 * Central import path — use `from "@/app/actions/admin"` for all admin actions.
 *
 * Domain files:
 * - admin/users.ts        — User management
 * - admin/organizations.ts — Organization management
 * - admin/affiliates.ts   — Affiliate applications & payouts
 * - admin/system.ts       — System health, usage reset, API usage stats
 * - admin/webhooks.ts     — Webhook logs, stats, retry
 * - admin/transactions.ts — Platform-wide transaction view
 * - admin/_shared.ts      — Internal helpers (requireAdmin)
 *
 * =============================================================================
 */

export { getUsers } from "./admin/users";

export {
  getOrganizations,
  adminDeleteOrganization,
} from "./admin/organizations";

export {
  getAffiliateApplications,
  approveAffiliate,
  rejectAffiliate,
  getAffiliatePendingPayouts,
  processAffiliatePayout,
} from "./admin/affiliates";

export {
  getSystemHealthAction,
  triggerUsageResetAction,
  getApiUsageStatsAction,
} from "./admin/system";

export {
  getWebhookLogsAction,
  getWebhookStatsAction,
  retryWebhookAction,
} from "./admin/webhooks";

export {
  generateLegalDocAction,
  publishLegalDocAction,
  getLegalDocsAction,
} from "./admin/legal";

export {
  getAdminTransactionsAction,
  getAdminTransactionStatsAction,
} from "./admin/transactions";
