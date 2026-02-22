# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-02-23

### 🎨 Design System — "Glassmorphism 2.0"

- **Crystal Card Surfaces** — `bg-white/50 backdrop-blur-2xl border-white/10` with iridescent shine overlays
- **Tri-Font Typography** — Host Grotesk (headings) + DM Sans (body) + JetBrains Mono (data)
- **OKLCH Color System** — Perceptually uniform color tokens for consistent rendering
- **Bento Grid Layouts** — 8-column responsive grid for high information density
- **GlowCard Component** — Animated shine, mesh gradients, and colored glow effects
- **Spring Animations** — `motion/react` with `stiffness: 50`, staggered fade-ins via LazyMotion
- **Floating Label Inputs** — Premium animated label transitions on all forms (auth, checkout, contact, onboarding, settings, projects, org, tickets, admin)

### 🔐 Authentication & Authorization

- **Supabase Auth** — Email/password, magic links, OAuth (Google, GitHub, Discord, Apple, Twitter+)
- **Row-Level Security (RLS)** — Policies on all 27 database tables for data isolation
- **Platform Super-Admin** — `role = 'super-admin'` in `profiles` (distinct from org `admin`)
- **Organization RBAC** — Owner, Admin, Member roles within orgs
- **PKCE Password Reset** — Server-side code exchange via `/auth/callback`
- **Split-Screen Auth UI** — 50/50 layout with `AuthBranding` + testimonial carousel
- **Passkeys / WebAuthn** — Passwordless login via platform authenticators and security keys
- **MFA (TOTP)** — Multi-factor authentication with QR code enrollment

### 💳 Universal Payment Adapter

- **Strategy Pattern** — `getPaymentProvider()` factory reads `PAYMENT_PROVIDER` env var
- **5 Providers** — Stripe, Polar, Lemon Squeezy, Dodo Payments, Creem
- **Billing Models** — Subscriptions (monthly/yearly), one-time/lifetime, usage-based credits
- **3 Tiers** — Free, Starter ($29/mo), Pro ($49/mo) — configured in `lib/config/pricing.ts`
- **Webhook Idempotency** — `webhook_logs` table with `event_id` deduplication
- **Usage-Based Credits** — `deduct_credits()` with `FOR UPDATE` row locking
- **Guest Checkout** — Unauthenticated purchases with post-payment account linking; `FloatingLabelInput` UI
- **Subscription Cancellation** — AlertDialog confirmation, "Canceling" badge, period-end date banner in `billing-content.tsx`
- **Thank-You Page** — Glassmorphism success page with confetti animation and guest password-reset banner
- **Seat-Based Billing** — Per-seat pricing for organizations ($10/seat/mo default)
- **Webhook Quantity Passthrough** — All providers pass `quantity` to `syncSubscription()`, auto-calling `updateOrgSeatCount()` for seat-based billing
- **Shared Tier Mapping** — `mapProductNameToTier()` in `lib/payments/utils.ts` resolves product names to tier IDs across all 5 providers

### 🧠 AI & Intelligence

- **Language-Agnostic AI Chat** — The AI Support Agent communicates in 100+ languages natively, detecting the user's input language and responding in kind
- **AI-Powered Intent Classification** — `classifyIntent()` in `lib/ai/gemini.ts` replaces keyword-based matching with a single Gemini call that detects escalation intent, yes/no confirmation, and ticket priority in any language
- **Gemini 2.5 Flash Lite** — Fast, cost-effective model for support chat with `temperature: 0` for deterministic intent classification
- **RAG Pipeline** — `text-embedding-004` + pgvector (768 dimensions) for grounded answers
- **Knowledge Base** — Admin-managed documents with vector embeddings
- **ElevenLabs Multilingual Voice** — TTS (`eleven_multilingual_v2`, 29+ languages) + STT (`scribe_v1`) with Web Audio API
- **Lazy Conversation Creation** — DB record is created on first message, not widget open
- **Guest Voice Access** — No authentication required for voice features

### 🎫 Support System

- **AI Chat Widget** — 24/7 automated support on every page with guest access
- **Lazy-Loaded Widget** — `chat-widget-lazy.tsx` wraps `ChatWidget` with `next/dynamic` (`ssr: false`), deferring ~38KB+ out of the initial bundle
- **Supabase Realtime** — Live message sync between user widget and admin panel
- **Ticket System** — Full CRUD with status, priority, category, and admin assignment
- **Human Escalation** — AI-to-ticket workflow with conversation context; AI detects escalation intent in any language via `classifyIntent()`
- **Message Deduplication** — Client-side + event ID tracking

### 📊 Dashboard & Analytics

- **Overview Dashboard** — KPI metric cards, revenue area charts, activity bar charts
- **Dynamic Chart Loading** — `next/dynamic` for Recharts (~100-150KB savings)
- **Real-Time Data Sync** — Supabase Realtime subscriptions for live updates

### 📊 Universal Analytics Adapter

- **9 Providers** — DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric
- **Zero-Code Switching** — `NEXT_PUBLIC_ANALYTICS_PROVIDER` env var
- **10 Event Helpers** — `trackSignup()`, `trackPurchase()`, `trackPageView()`, etc.
- **Lazy Loading** — Factory pattern with `require()` imports — zero bundle bloat

### 🏢 Organizations (Multi-Tenancy)

- **Multi-Org Support** — Users belong to multiple orgs simultaneously
- **Team Management** — Invite, manage, remove members with role assignments
- **Organization Switcher** — Sidebar dropdown for context switching
- **Email Invitations** — Unique tokens with expiry and status tracking

### 🛡️ Admin Panel (Super Admin)

- **12 Admin Modules** — Users, Orgs, Contacts, Knowledge Base, Tickets, AI Conversations, System Health, Blog CMS, Legal Generator, Affiliate Manager, Webhook Logs, Activity Logs
- **User Impersonation** — Cookie-based context-switch with 1-hour auto-expiry and audit trail
- **Effective User ID Pattern** — `getEffectiveUserId()` for data-fetching context switching

### 🔒 Security

- **CSRF Protection** — Double-submit cookie pattern in `proxy.ts` for all mutating requests
- **Rate Limiting** — Upstash Redis with tier-based limits and circuit breaker (auto IP ban)
- **Webhook Verification** — HMAC-SHA256 signature validation per provider
- **CSP Headers** — Nonce-based `Content-Security-Policy` via `proxy.ts` middleware with `'strict-dynamic'`; per-request nonce generation, `'unsafe-inline'` for `style-src` (Recharts/next-themes), `'unsafe-eval'` in dev only
- **Webhook Handler** — Centralized webhook logic in `lib/payments/webhook-handler.ts` with provider-agnostic signature verification and structured error handling
- **Structured Audit Logging** — Billing actions use `logActivity()` for churn tracking and audit trails instead of raw `console.log`
- **Environment-Aware Logger** — `lib/system/logger.ts` provides `log.debug()` (no-op in production), `log.warn()`, and `log.error()`. All 5 payment providers + `db-sync.ts` use this instead of raw `console.log`/`console.warn`
- **Currency Formatting** — `formatCompactCurrency()` utility in `lib/utils.ts` standardizes monetary display across billing and dashboard components
- **Localized Error Messages** — Admin API routes use `next-intl` keys for error strings; errors report via `Sentry.captureException`
- **Translation Keys** — Category-related server action keys present in all three locale files (`en.ts`, `es.ts`, `fr.ts`)
- **HSTS** — `Strict-Transport-Security` with 2-year `max-age`, `includeSubDomains`, and `preload`
- **Input Validation** — Zod schema factory functions (`getXxxSchemas(t)`) with i18n-aware error messages via `next-intl`
- **UUID Parameter Validation** — Zod UUID validation on API route parameters (e.g., `projects/[id]`) rejects malformed IDs with 400 instead of 500
- **Centralized Admin Verification** — Single `verifyAdmin()` in `lib/admin` serves all Server Actions and API routes
- **Log Redaction** — Sensitive data (PII, secrets) is redacted in QStash background job logs (`app/api/qstash/route.ts`)
- **Upload Validation** — Server-side file size enforcement in `app/api/upload/route.ts` (not client-controlled)
- **QStash Dev Bypass** — Requires explicit `QSTASH_ALLOW_DEV_BYPASS=true` env var + warning log; never implicitly skips verification
- **Error Response Sanitization** — All API routes return generic/translated errors; raw `error.message` is never exposed to clients
- **Query Parameter Hardening** — Zod enum validation on all query parameters before passing to Drizzle `eq()` (e.g., `status`, `priority`, `type`)
- **Data Minimization** — API endpoints select only required columns from `profiles`; `.select()` without explicit fields is prohibited on user-facing endpoints
- **Guest Checkout Rate Limiting** — `checkRateLimit()` + `createRateLimitResponse()` on `/api/billing/guest-checkout` prevents spam account creation
- **CSRF Future-Timestamp Guard** — `validateCSRFToken()` rejects tokens with timestamps `> now + 60s`, preventing clock-skew bypass of TTL expiration
- **Rate Limit IP Hardening** — `getDefaultIdentifier()` prefers `x-real-ip` (trusted proxy header) over `x-forwarded-for`, validates IP format with `/^[\d.:a-fA-F]+$/`
- **Profiles RLS Column Lock** — UPDATE policy blocks user-side writes to `subscription_tier`, `subscription_status`, `subscription_id`, `customer_id`, `credits_used`, `last_credits_reset_at` via `IS NOT DISTINCT FROM` checks
- **Contact Form RLS Guard** — INSERT policy replaces `CHECK(true)` with email regex + `length()` constraints for defense-in-depth at the database layer
- **Credit Deduction Guard** — `deduct_credits()` rejects `p_amount <= 0` to prevent credit inflation via negative values
- **Upload Size Ceiling** — 50MB absolute maximum enforced before presigned URL signing, regardless of bucket-specific limits
- **KB Embedding Retry** — `embedding_status` column (`pending`/`ready`/`failed`) tracks embedding generation state; PATCH `regenerateEmbedding: true` retries failed embeddings
- **Health Check Cache** — `getSystemHealth()` caches results in-memory for 30s, preventing DoS via repeated `/api/health` calls
- **Dashboard Metrics Cache** — `getOverviewMetrics()` wraps 6-query aggregation in `unstable_cache()` with 60s revalidation, keyed per user
- **Paginated Projects** — `getProjects()` uses cursor-based pagination (default 20, max 100) instead of unbounded `SELECT`
- **Paginated Organizations** — `getOrganizations()` uses cursor-based pagination (default 50, max 100) instead of unbounded `SELECT`
- **Paginated Affiliates** — `getAffiliateApplications()` uses cursor-based pagination (default 50, max 100), replacing hardcoded `.limit(100)`
- **Paginated Invoices** — `getUserInvoices()` uses offset-based pagination (default 50, max 200) instead of unbounded `SELECT`
- **Explicit JSON Parse Error** — `DELETE /api/user/delete-account` returns `400 Bad Request` for invalid JSON body instead of silently swallowing parse errors
- **Centralized Activity Logging** — All 16 raw `db.insert(activityLogs)` calls across 8 files are migrated to centralized `logActivity()` from `lib/activity`; `ActivityAction` type union is extended from 22 to 36 typed action strings for compile-time safety
- **Waitlist Rate Limiting** — `addToWaitlist()` enforces IP-based rate limiting via `rateLimit()` to prevent spam signups
- **Waitlist Input Validation** — `removeFromWaitlist()` uses validated `parsed.data.id` instead of raw input
- **UUID Parameter Hardening** — `getTicketById()` and `deleteAiConversation()` validate parameters with `z.string().uuid()`, returning 400 instead of 500 for malformed IDs
- **Profile Data Minimization** — `getUser()` selects only 10 required columns from `profiles` instead of fetching all columns (prevents sensitive data exposure to client)
- **Upload Error Sanitization** — `/api/upload` returns generic error messages for invalid bucket/content-type instead of leaking allowed configurations
- **Onboarding Input Validation** — `skipOnboarding()` validates `reason` parameter via Zod (500 char max, trimmed) to prevent XSS if displayed
- **Zod Schema Leak Prevention** — `createProject()` and `updateProject()` error responses no longer include `parsed.error.flatten()` details
- **IP Header Standardization** — `impersonation.ts` and `contact.ts` prefer `x-real-ip` over `x-forwarded-for` for consistent audit logging
- **Guest Checkout Atomicity** — `/api/billing/guest-checkout` deletes orphaned auth users if checkout session creation fails after user creation, preventing profile-less accounts
- **Paginated Waitlist** — `getWaitlist()` uses cursor-based pagination (default 50, max 100) instead of unbounded `SELECT`
- **Affiliate Click Rate Limiting** — `/api/affiliate/track` enforces IP-based `edgeRateLimit()` to prevent click inflation; rate-limited requests still redirect but skip tracking
- **Guest Checkout Error Sanitization** — Raw payment provider errors are logged server-side only and never forwarded to clients
- **API Key Count Optimization** — `/api/developer/keys` uses `sql\`COUNT(\*)\`` instead of fetching all key IDs for limit checks
- **Invitation Token Validation** — `/api/invitations/[token]` validates token length (max 255 chars) before database query

### 🏗️ Codebase Modularization

- **Modular Database Schema** — Splits monolithic `lib/db/schema.ts` (1772 lines) into 14 domain-specific files under `lib/db/schema/` (users, blog, marketing, projects, billing, notifications, activity, support, affiliates, organizations, webhooks, auth, legal) with centralized `_relations.ts` and a barrel re-export preserving all existing `@/lib/db/schema` imports
- **Modular Config** — Splits `lib/config.ts` (652 lines) into `lib/config/pricing.ts`, `lib/config/app.ts`, and `lib/config/environment.ts` with barrel re-export preserving all existing `@/lib/config` imports
- **Circular Dependency Resolution** — Resolves `users.ts ↔ affiliates.ts` circular import by managing cross-domain FK constraints via database migrations and ORM relations in `_relations.ts`

### 🔧 Server Action Architecture

- **Shared `ActionResult` type** — `lib/types/action-result.ts` is the single canonical response type for all 15 server action files
- **Centralized admin auth** — `contact.ts`, `waitlist.ts`, `impersonation.ts` use `verifyAdmin()` from `lib/admin` (no local implementations)
- **Enhanced `verifyAdmin`** — Returns `{ userId, email, role }` for full audit logging
- **Inline auth deduplication** — All server actions use `requireUser()` / `getUser()` from `lib/auth/server` (no inline `createClient()` + `getUser()` blocks)
- **Standardized activity logging** — All actions use `logActivity()` from `lib/activity` (no inline `db.insert(activityLogs)`)
- **Extended `ActivityAction` type** — 36 typed action strings (includes `onboarding_skipped`, `onboarding_preferences_saved`, `project_created`, `project_updated`, `project_deleted`, `ticket_created`, `ticket_updated`, `ticket_escalated`, `impersonation_start`, `impersonation_stop`, `api_key_created`, `api_key_revoked`, `affiliate_application_submitted`, `affiliate_payout_requested`, `usage_reset_triggered`, `organization_deleted`, `affiliate_approved`, and more) in `lib/activity/index.ts`
- **`retryWebhookAction` helpers** — `WEBHOOK_SIGNATURE_HEADERS` registry + `normalizeProviderType()` + `extractSignature()` in `admin.ts`
- **`dashboard.ts` centralized auth** — Uses `requireUser()` for all 4 data-fetching functions (no local `requireAuth`)
- **`handleActionError()` wrapper** — Standardized error handler in `lib/actions/error-handler.ts` for consistent `{ success, error }` responses
- **Cursor-based pagination** — `getProjects()`, `getOrganizations()`, `getAffiliateApplications()`, `getWaitlist()` return `{ data, nextCursor, hasMore }` for infinite scroll support
- **`unstable_cache` integration** — `getOverviewMetrics()` caches 6-query aggregation for 60s per user, busted by `revalidatePath("/dashboard")`
- **Guest checkout atomicity** — Orphaned auth users are cleaned up if checkout session creation fails after user creation

### 🔒 API Route Security Audit (58 Routes)

All 58 API route files in `app/api/` are audited and hardened. 10 findings resolved:

#### Critical

- **Passkey authentication** — WebAuthn verification flow in `app/api/auth/passkey/authenticate/route.ts` is fully reachable (misplaced brace that caused dead code is corrected)

#### High

- **Admin conversation replies** — `app/api/admin/conversations/[id]/reply/route.ts` uses `admin.userId` (the correct `verifyAdmin()` return property)
- **Guest checkout rate limiting** — `app/api/billing/guest-checkout/route.ts` is rate-limited via `checkRateLimit()` to prevent spam account creation
- **Password reset error handling** — `app/api/auth/reset-password/route.ts` returns generic translated errors via `tAuth("resetFailed")` (no raw Supabase error leaks)

#### Medium

- **Admin query parameter validation** — `app/api/admin/support-tickets/route.ts` validates `status` and `priority` via Zod enum before passing to Drizzle
- **Legal document type validation** — `app/api/admin/legal/route.ts` validates `type` against `VALID_TYPES` with 400 response for invalid values
- **Dashboard data minimization** — `app/api/dashboard/stats/route.ts` selects only `fullName`, `avatarUrl`, `role`, `subscriptionTier` from profiles
- **QStash error sanitization** — `app/api/qstash/route.ts` returns generic errors in webhook responses (no internal details)

#### Low

- **Admin legal error handling** — `app/api/admin/legal/[id]/route.ts` returns generic translated errors in 500 responses
- **Knowledge base centralized auth** — `app/api/admin/knowledge-base/route.ts` uses `verifyAdmin()` from `@/lib/admin` across all 4 HTTP handlers

### 🔒 Lib Module Security Audit (107 Files)

All 107 TypeScript files across 30 subdirectories in `lib/` audited. 9 findings resolved (3 medium, 6 low):

#### Medium

- **API key data minimization** — `lib/api-keys/index.ts` `validateApiKey()` uses explicit column selection (prevents `keyHash` overfetch)
- **Atomic usage counter** — `lib/api-keys/index.ts` uses `sql\`COALESCE(..., 0) + 1\`` instead of read-increment-write (fixes TOCTOU race)
- **Service role env guard** — `lib/supabase/server.ts` `createServiceRoleClient()` throws descriptive error if `SUPABASE_SERVICE_ROLE_KEY` is missing (fail-fast)

#### Low

- **Admin type safety** — `lib/admin/index.ts` `verifyAdmin()` returns `id: string` instead of `id: unknown`
- **Production log gating** — All payment providers and `db-sync.ts` use `log.debug()` / `log.warn()` from `lib/system/logger.ts` — debug output is a no-op in production, eliminating synchronous I/O from webhook hot paths
- **AI prompt PII removal** — `lib/ai/context.ts` `formatContextForAI()` no longer sends `userId` or `email` to third-party AI providers
- **Affiliate data minimization** — `lib/affiliate/internal.ts` uses explicit column selection in 3 `db.select()` calls
- **Invoice data minimization** — `lib/invoices/service.ts` uses explicit column selection in 3 `db.select()` calls; `getInvoiceWithUser()` fetches only `id`, `fullName`, `email` from profiles

### 🔒 Component & CI/CD Security Audit (35+ Files)

All component files in `components/` and CI/CD workflows in `.github/workflows/` audited. 12 findings resolved (2 high, 5 medium, 5 low):

#### High

- **Ticket reply form** — `components/support/ticket-reply-form.tsx` is fully wired with `replyToTicket` server action, controlled state, `useTransition`, length validation, and `router.refresh()`
- **Post editor validation** — `components/super-admin/posts/post-editor.tsx` validates input via Zod schema with slug regex (`/^[a-z0-9-]+$/`), field length limits, and URL validation before API submission

#### Medium

- **Type-safe tab casting** — `components/super-admin/knowledge-base/document-editor-dialog.tsx` replaces `as any` with `as "write" | "preview"` union type
- **Ticket dialog Zod schema** — `components/support/create-ticket-dialog.tsx` uses `z.enum()` for category and priority validation (replaces manual checks and unsafe type casts)
- **Stale closure fix** — `components/super-admin/impersonation-banner.tsx` uses `useRef` + `useCallback` pattern so the countdown interval always calls the latest `handleStop` version
- **Runtime role validation** — `components/organization/organization-dashboard.tsx` validates role values at runtime before passing to server actions (replaces raw `as` cast)
- **Guest checkout CSRF** — `components/marketing/guest-checkout-modal.tsx` sends `X-Requested-With: XMLHttpRequest` header for CORS-based CSRF mitigation

#### Low

- **Console log removal** — `components/support/chat-widget.tsx` removes production `console.log` leaks from voice playback section
- **useCallback dependency fixes** — `chat-widget.tsx` adds missing `t`, `tError`, `config.app.name` to dependency arrays of `fetchRecentConversations`, `loadExistingConversation`, `loadGuestConversation`
- **CI placeholder documentation** — `.github/workflows/ci.yml` documents that environment variables are non-functional placeholders for Next.js build compilation

### 🔒 Server Action & Endpoint Audit (15 Files)

All 15 server action files in `app/actions/` and 5 security-critical API routes are audited. 16 findings resolved (1 critical, 4 high, 6 medium, 5 low):

#### Critical

- **Waitlist rate limiting** — `addToWaitlist()` enforces IP-based rate limiting via `rateLimit()` to prevent spam signups

#### High

- **Waitlist input validation** — `removeFromWaitlist()` uses validated `parsed.data.id` instead of raw input
- **UUID parameter hardening** — `getTicketById()` and `deleteAiConversation()` validate parameters with `z.string().uuid()`
- **Profile data minimization** — `getUser()` selects only 10 required columns from `profiles`
- **Upload error sanitization** — `/api/upload` returns generic error messages for invalid bucket/content-type

#### Medium

- **Centralized activity logging** — All 16 raw `db.insert(activityLogs)` calls across 8 files are migrated to `logActivity()`; `ActivityAction` type union extends from 22 to 36 typed action strings
- **Onboarding input validation** — `skipOnboarding()` validates `reason` parameter via Zod (500 char max, trimmed)
- **IP header standardization** — `impersonation.ts` and `contact.ts` prefer `x-real-ip` over `x-forwarded-for`
- **Zod schema leak prevention** — `createProject()` and `updateProject()` error responses no longer include `parsed.error.flatten()` details
- **Guest checkout atomicity** — `/api/billing/guest-checkout` deletes orphaned auth users if checkout session creation fails after user creation
- **Guest checkout error sanitization** — Raw payment provider errors are logged server-side only, never forwarded to clients

#### Low

- **Paginated waitlist** — `getWaitlist()` uses cursor-based pagination (default 50, max 100)
- **API key count optimization** — `/api/developer/keys` uses `sql\`COUNT(\*)\`` instead of fetching all key IDs
- **Invitation token validation** — `/api/invitations/[token]` validates token length (max 255 chars) before database query
- **Affiliate click rate limiting** — `/api/affiliate/track` enforces IP-based `edgeRateLimit()` to prevent click inflation

### 🔍 SEO

- **`generatePageMetadata()`** — Centralized metadata helper for all 25+ pages; keywords sourced from `config.app.seo.keywords`
- **JSON-LD Schemas** — `<JsonLd>` component for Organization, WebSite, Product, FAQ
- **Automated SEO** — `sitemap.ts`, `robots.ts`, OpenGraph images, Twitter cards

### 🌐 Internationalization (i18n)

- **3 Languages** — English, Spanish, French with `next-intl`
- **Full Coverage** — Marketing, auth, dashboard, admin, sidebar, email templates, and onboarding
- **14 Domain Sub-Modules** — `locales/frontend/` splits translations into `admin/`, `auth/`, `auth/header/`, `billing/`, `common/`, `dashboard/`, `form/`, `legal/`, `marketing/`, `navigation/`, `onboarding/`, `pages/`, `projects/`, and `support/`
- **40+ Namespaces** — Complete namespace routing table maps every namespace to its sub-module file
- **Dedicated i18n SKILL.md** — `.agent/skills/agentnative-i18n/SKILL.md` documents the full i18n architecture, namespace routing table, usage patterns, and how-to guides for AI agents
- **Cookie-Based Locale Detection** — No URL prefix strategy; locale stored in `NEXT_LOCALE` cookie for clean URLs
- **Add-Locale Workflow** — Step-by-step guide in `.agent/workflows/add-locale.md`
- **Feature Flag Gated** — `config.features.i18n` toggle enables or disables the entire system

### 📧 Universal Email Adapter

- **2 Providers** — Postmark / Resend via `EMAIL_PROVIDER` env var
- **6 React Email Templates** — Welcome, password-reset, subscription-confirmed, payment-receipt, trial-expiring, contact-notification
- **i18n Content** — `getEmailContent(locale)` with TypeScript catalogs per locale
- **Batch Processing** — Postmark `sendBatch()` in `lib/email/providers/postmark.ts` chunks to max 500 emails with sequential processing

### 📡 Real-Time Broadcast

- **Broadcast Utility** — `lib/realtime/broadcast.ts` for Supabase Realtime messaging
- **Admin Channels** — `admin-support` and `admin-conversations` for live admin updates
- **Chat Sync** — Real-time message delivery between widget and admin panel

### 🤝 Affiliate & Referral System

- **Click Tracking** — `affiliates` table with unique referral codes
- **Conversion Attribution** — `referrals` table linking clicks to signups/purchases
- **Payout Management** — `affiliate_payouts` with status tracking

### 📚 Documentation

- **Nextra V4** — 19 MDX pages at `/docs` from `content/` directory
- **OpenAPI 3.0.3** — Interactive API docs with Scalar UI
- **3 SKILL.md Files** — Authoritative architecture docs for backend, frontend design system, and i18n in `.agent/skills/`
- **13 Agent Workflows** — Step-by-step playbooks in `.agent/workflows/`

### 📢 Marketing Pages

- **Hero Section** — Animated mockups with gradient backgrounds and CTAs
- **Bento Grid** — Feature showcase with interactive hover states
- **Pricing Section** — Annual/monthly toggle with savings badge
- **Testimonials** — Marquee animation from `lib/testimonials.ts`
- **FAQ Accordion** — Expandable Q&A section
- **System Status** — Public health check page
- **Contact Form** — Server-action-powered with Zod validation
- **Waitlist** — Email capture for pre-launch

### ⚡ Performance

- **LazyMotion** — ~85KB bundle reduction for motion features
- **Dynamic Imports** — Recharts and PDF generation load on-demand
- **Server-Only Imports** — `@react-pdf/renderer` stays server-side (~200KB savings)
- **Parallelized DB Queries** — `Promise.all` for independent queries
- **Bulk Email Digest** — 3 bulk queries + O(1) map lookups via `inArray` + `groupBy` (no per-user queries)
- **Batch Usage Reset** — `reset-usage.ts` uses batch `inArray` operations (no per-user updates)
- **Postmark Batch Chunking** — `sendBatch()` auto-chunks at 500 emails with sequential processing
- **Code Splitting** — Per-route splitting via App Router
- **Environment-Aware Logger** — `lib/system/logger.ts` suppresses `log.debug()` in production, eliminating synchronous `console.log` I/O from all 5 payment webhook handlers and `db-sync.ts`

### 🛠️ Developer Experience

- **TypeScript Strict Mode** — Zero `any` types across the codebase
- **`DynamicT` Type Alias** — Narrower function type `(key: string) => string` for dynamic i18n translation keys (11 instances, 6 files)
- **`isDevMode()` / `getEnvironment()`** — All `process.env.NODE_ENV` checks centralize in `lib/config.ts`; no other file accesses `NODE_ENV` directly
- **API Route Constants** — `lib/constants/api-routes.ts` centralizes ~30 client-side API fetch URLs into typed constants
- **Storage Key Constants** — `lib/constants/storage.ts` centralizes all `localStorage`/`sessionStorage` keys (`STORAGE_KEYS.THEME`, `STORAGE_KEYS.CHAT_GUEST_SESSION`, `STORAGE_KEYS.CHAT_GUEST_CONVERSATION`)
- **SEO Keywords** — `generatePageMetadata()` sources keywords from `config.app.seo.keywords`; single source of truth
- **Org Auth Helpers** — `isOrgAdmin()` / `isOrgMember()` in `lib/auth/org-auth.ts` for reuse across actions
- **Drizzle ORM** — Type-safe SQL with schema inference
- **Zod Validation** — i18n-aware factory functions with `ReturnType` type inference
- **`handleActionError()` Wrapper** — Standardized error handler in `lib/actions/error-handler.ts` for consistent `{ success, error }` responses across Server Actions
- **Standardized File Headers** — ASCII headers + architecture summaries
- **shadcn/ui** — 53+ component primitives (you own the code)

### 🧪 Testing & Quality Assurance

- **Unit Test Suite (Vitest)** — 42 test files, 447 tests, all passing; real application code with external dependencies mocked at module boundaries
- **Utility Function Tests** — `client-ip.test.ts` (IP spoofing prevention), `config-env.test.ts` (environment helpers), `format-compact-currency.test.ts` (K/M suffixes), `format-context-ai.test.ts` (PII exclusion), `onboarding-constants.test.ts` (map consistency), `seo-metadata.test.ts` (OG/Twitter cards)
- **Service Tests** — `action-error-handler.test.ts` (error capture + return shape), `payment-provider-health.test.ts` (all 5 providers), `qstash-signature.test.ts` (webhook verification), `uptime-formatted.test.ts` (duration formatting)
- **API Tests** — `openapi-spec.test.ts` validates OpenAPI 3.0 structure, critical paths, security schemes, and all 8 schemas
- **Validation Schema Tests** — `tests/unit/validations/project-schemas.test.ts` (12 tests) covers create, update, and delete schemas with required fields, max lengths, defaults, UUID format, and nullable fields
- **Admin Schema Tests** — `tests/unit/utils/admin-schemas.test.ts` verifies `getAdminSchemas()` factory (updateUserRole, generateLegalDoc, publishLegalDoc) in `lib/validations/index.ts`
- **E2E Tests (Playwright)** — 6 test files covering auth, admin, billing, checkout, org invites, and account deletion
- **Support Ticket Filters** — Optional status and priority filter actions on the tickets page via URL search params with i18n support (en/es/fr)
- **Key Mocking Patterns:**
  - `redirect` from `next/navigation` uses a stable `mockRedirect` wrapper function — assert via `expect(mockRedirect).toHaveBeenCalledWith(url)`
  - `drizzle-orm` mock includes `sql` tagged-template for atomic SQL expressions (e.g., `COALESCE` usage counters)
  - Auth mock exports `requireUser`, `getUser`, and `createClient` directly — matches `@/lib/auth/server` exports
  - Class constructors (`GoogleGenAI`, `ElevenLabsClient`, `Receiver`) use `function()` or `class` syntax for `new` compatibility
  - Module mocks use aliased paths (`@/lib/...`) matching Vitest `resolve.alias`
  - `db.query` chain is fully mocked: `db.update().set().where()`
  - `getTranslations` is mocked as async function returning a sync translation accessor
  - `vi.resetModules()` is avoided — invalidates top-level mock references; use wrapper functions for stable mock access instead
  - `vi.stubEnv()` is used for type-safe environment variable mocking (avoids TS read-only errors on `process.env`)
  - `vi.mock('@/lib/db')` is used to bypass `DATABASE_URL` validation when testing modules that import `@/lib/db` (e.g., health checks)

---

## 🏗️ Technical Stack

| Category        | Technology                                    | Version |
| :-------------- | :-------------------------------------------- | :------ |
| Framework       | Next.js (App Router, RSC)                     | 16.1.x  |
| Language        | TypeScript (Strict Mode)                      | 5.x     |
| Styling         | Tailwind CSS                                  | v4      |
| Components      | shadcn/ui                                     | Latest  |
| Animation       | motion/react (LazyMotion)                     | Latest  |
| Database        | PostgreSQL (Supabase)                         | 15.x    |
| ORM             | Drizzle ORM                                   | Latest  |
| Auth            | Supabase Auth                                 | Latest  |
| Payments        | Stripe / Polar / Lemon Squeezy / Dodo / Creem | Latest  |
| Analytics       | Universal Adapter (9 providers)               | Latest  |
| AI Chat         | Google Gemini (2.5 Flash Lite)                | Latest  |
| Voice           | ElevenLabs (TTS/STT)                          | Latest  |
| Vector Search   | pgvector                                      | 0.7.x   |
| Docs            | Nextra V4                                     | Latest  |
| Validation      | Zod                                           | Latest  |
| Forms           | React Hook Form                               | Latest  |
| Rate Limiting   | Upstash Redis                                 | Latest  |
| Background Jobs | Upstash QStash + Trigger.dev                  | Latest  |
| Testing         | Vitest (Unit) + Playwright (E2E)              | Latest  |
| API Docs        | OpenAPI 3.0.3 + Scalar                        | Latest  |

---

## 🔧 Role Terminology

| Role          | Scope        | Value in DB     | Description                                     |
| :------------ | :----------- | :-------------- | :---------------------------------------------- |
| `super-admin` | Platform     | `'super-admin'` | Global platform owner — distinct from org roles |
| `admin`       | Organization | Org membership  | Organization-level admin                        |
| `member`      | Organization | Org membership  | Standard organization member                    |
| `owner`       | Organization | Org membership  | Organization creator with full ownership        |
| `user`        | Platform     | Default         | Standard authenticated user                     |

> ⚠️ The platform `super-admin` role uses the hyphenated format (`super-admin`, not `super_admin`). All RLS policies, code, and docs use this format consistently.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
