/**
 * =============================================================================
 * API ROUTE CONSTANTS
 * =============================================================================
 *
 * Centralized registry of all client-side API routes.
 * Import these instead of hardcoding strings in fetch() calls.
 * =============================================================================
 */

export const API_ROUTES = {
  // ── Support ────────────────────────────────────────────────────────────────
  SUPPORT_CHAT: "/api/support/chat",
  SUPPORT_TRANSCRIBE: "/api/support/transcribe",
  SUPPORT_VOICE: "/api/support/voice",

  // ── Auth / Passkey ─────────────────────────────────────────────────────────
  AUTH_PASSKEY_REGISTER: "/api/auth/passkey/register",
  AUTH_PASSKEY_AUTHENTICATE: "/api/auth/passkey/authenticate",

  // ── User ───────────────────────────────────────────────────────────────────
  USER_PROFILE: "/api/user/profile",
  USER_ONBOARDING: "/api/user/onboarding",
  USER_AVATAR: "/api/user/avatar",
  USER_ACTIVITY: "/api/user/activity",
  USER_NOTIFICATIONS: "/api/user/notifications",
  USER_DELETE_ACCOUNT: "/api/user/delete-account",

  // ── Billing ────────────────────────────────────────────────────────────────
  BILLING_PORTAL: "/api/billing/portal",
  BILLING_GUEST_CHECKOUT: "/api/billing/guest-checkout",

  // ── Admin ──────────────────────────────────────────────────────────────────
  ADMIN_POSTS: "/api/super-admin/blog",
  ADMIN_BLOG_CATEGORIES: "/api/super-admin/blog-categories",
  ADMIN_CONVERSATIONS: "/api/super-admin/conversations",
  ADMIN_LEGAL: "/api/super-admin/legal",

  // ── Developer ──────────────────────────────────────────────────────────────
  DEVELOPER_KEYS: "/api/developer/keys",

  // ── Health ─────────────────────────────────────────────────────────────────
  HEALTH: "/api/health",
} as const;

export type ApiRoute = (typeof API_ROUTES)[keyof typeof API_ROUTES];
