# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-02-28

### 🎨 Design System — "Glassmorphism 2.0"

- **Crystal Card Surfaces** — `bg-white/50 backdrop-blur-2xl border-white/10` with iridescent shine overlays
- **Tri-Font Typography** — Host Grotesk (headings) + DM Sans (body) + JetBrains Mono (data)
- **OKLCH Color System** — Perceptually uniform color tokens for consistent rendering
- **Bento Grid Layouts** — 8-column responsive grid for high information density
- **GlowCard Component** — Animated shine, mesh gradients, and colored glow effects
- **Spring Animations** — `motion/react` with `stiffness: 50`, staggered fade-ins via LazyMotion
- **Floating Label Inputs** — Premium animated label transitions on all forms (auth, checkout, contact, onboarding, settings, projects, org, tickets, admin)
- **Emoji Loader System** — A streamlined spinning time-emoji (`⏳`) replaces traditional spinner icons across all interaction points, including auth forms, dashboard views, billing, MFA/passkey buttons, API key generation, project creation, support chat, ticket replies, and super-admin interfaces
- **Affiliate Application Card** — Bento Grid layout with `lucide-react` icons (Banknote, CalendarCheck, LineChart), `backdrop-blur-3xl`, iridescent shines, staggered `motion/react` spring animations, and `rounded-4xl` benefit panels
- **Sidebar Polish** — Admin Panel / Back to Dashboard buttons match `NavMain` styling and hover bounds; Rocket icon horizontally centered when sidebar is collapsed; invite card hides when user is admin or on admin route

### 🔐 Authentication & Authorization

- **Supabase Auth** — Email/password, magic links, OAuth (Google, GitHub, Discord, Apple, Twitter+)
- **Row-Level Security (RLS)** — Policies on all 27 database tables for data isolation
- **Platform Super-Admin** — `role = 'super-admin'` in `profiles` (distinct from org `admin`)
- **Organization RBAC** — Owner, Admin, Member roles within orgs
- **PKCE Password Reset** — Server-side code exchange via `/auth/callback`
- **Split-Screen Auth UI** — 50/50 layout with `AuthBranding` + testimonial carousel
- **Passkeys / WebAuthn** — Passwordless login via platform authenticators and security keys
- **MFA (TOTP)** — Multi-factor authentication with QR code enrollment; browser-client `mfa.challengeAndVerify()` ensures session-context integrity; stale unverified factors are auto-cleaned before enrollment
- **Supabase Key Architecture** — Uses `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (client-side) and `SUPABASE_SECRET_KEY` (server-side) exclusively — enables independent key rotation
- **Email Verification Flow** — Dedicated `/verified` transition page with client-side `signOut()` for reliable session cleanup before redirecting to `/login`; Glassmorphism 2.0 UI with `GlowCard` (emerald), `CheckCircle2` icon, and `m.div` spring animations
- **Signup Form Validation** — Real-time password matching feedback (`passwordsNoMatch` warning), automatic error state cleanup on input change, and duplicate email detection via Supabase `identities` array inspection with `emailAlreadyInUse` error toast
- **Client-Side MFA Enforcement** — After `signInWithPassword()`, MFA status checks run directly on the browser Supabase client (`getAuthenticatorAssuranceLevel` + `listFactors`), avoiding stale-cookie issues inherent to server actions
- **AAL-Aware Middleware Routing** — `proxy.ts` inspects the user's AAL level on auth routes; users requiring `AAL2` are blocked from `/dashboard` and held on `/login` to complete the TOTP challenge, even on page refresh
- **API-Driven Password Reset** — `/api/auth/reset-password` handles password updates server-side; automatically escalates to Service Role client (`auth.admin.updateUserById()`) when MFA is enabled, bypassing the `insufficient_aal` restriction; recovery sessions are destroyed via `signOut()` on both success and failure paths
- **Hard Navigation After Login** — `window.location.href = '/dashboard'` replaces `router.push()` after successful login, ensuring middleware runs with freshly set auth cookies from `signInWithPassword()`
- **Avatar Initials** — `AvatarUpload` fallback computes two-letter initials from the user's full name (e.g., "Agent Native" → "AN") instead of slicing the first character(s)
- **Auth Branding Integrity** — `auth-branding.tsx` synchronizes layout widths between the testimonial carousel and surrounding text bounds, eliminates overflow scrollbars intersecting the testimonial slider, and removes the redundant "Remember Me" toggle (Supabase Auth uses persistent sessions natively)
- **Magic Link Enter Key** — Login form detects empty password fields and triggers Magic Link submission on Enter key press, providing frictionless passwordless authentication

### 💳 Universal Payment Adapter

- **Strategy Pattern** — `getPaymentProvider()` factory reads `PAYMENT_PROVIDER` env var
- **5 Providers** — Stripe, Polar, Lemon Squeezy, Dodo Payments, Creem
- **Billing Models** — Subscriptions (monthly/yearly), one-time/lifetime, usage-based credits
- **3 Tiers** — Free, Starter ($29/mo), Pro ($49/mo) — configured in `lib/config/pricing.ts`
- **Webhook Header Passthrough** — Centralized `handleProviderWebhook()` builds a flat `Record<string, string>` of all HTTP headers for providers (Polar, Dodo) that require multiple headers (`webhook-id`, `webhook-timestamp`, `webhook-signature`) for HMAC verification
- **Entity-Only Idempotency Keys** — All providers use entity-ID-only keys (e.g., `order.id`, `event.id`) — event type prefixes are excluded to deduplicate consecutive events (`order.created` + `order.paid`) for the same entity
- **Webhook Idempotency** — `webhook_logs` table with `event_id` deduplication via `isWebhookEventProcessed()` + `logWebhookEventStart()`
- **Invoice Provider Linkage** — All 5 providers pass `providerInvoiceId` to `createInvoice()` to link invoice records back to the provider's transaction ID
- **Cross-Provider Invoice Creation** — All 5 providers create invoice records for both subscriptions and one-time purchases
- **Usage-Based Credits** — `deduct_credits()` with `FOR UPDATE` row locking
- **Guest Checkout** — Unauthenticated purchases with post-payment account linking; `FloatingLabelInput` UI
- **Subscription Cancellation** — AlertDialog confirmation, "Canceling" badge, period-end date banner in `billing-content.tsx`
- **Thank-You Page** — Glassmorphism success page with deferred confetti animation (SSR-safe via `useState + useEffect` mount guard) and guest password-reset banner
- **Seat-Based Billing** — Per-seat pricing for organizations ($10/seat/mo default)
- **Seat Billing Org Dependency** — `isSeatsEnabled()` auto-returns `false` when `features.organizations` is disabled — seats are per-organization with no entity to attach to without orgs; `updateSeats()` action is guarded by `config.features.organizations`
- **Webhook Quantity Passthrough** — All providers pass `quantity` to `syncSubscription()`, auto-calling `updateOrgSeatCount()` for seat-based billing; gated behind `config.features.organizations`
- **Shared Tier Mapping** — `mapProductNameToTier()` in `lib/payments/utils.ts` resolves product names to tier IDs across all 5 providers; "agency" and "enterprise" names map to the `pro` tier
- **Independent Billing Systems** — Credits and seats are independently toggleable via `config.billing.credits.enabled` and `config.billing.seats.enabled`; helper functions `isCreditsEnabled()` / `isSeatsEnabled()` provide runtime guards
- **Comprehensive Feature Gates** — All billing and feature toggles use centralized `is[Feature]Enabled()` helpers in `lib/config/app.ts`: `isSubscriptionsEnabled()`, `isLifetimePurchasesEnabled()`, `isDigitalProductsEnabled()`, `isTrialEnabled()`, `isBlogEnabled()`, `isAiChatEnabled()`, `isWaitlistEnabled()`, `isI18nEnabled()`, `isAnalyticsEnabled()`, `isStorageEnabled()`, `isEmailEnabled()` — backed by both frontend UI conditionals and backend API route guards
- **Checkout Pipeline Security** — `app/api/billing/checkout` rejects checkout attempts for disabled revenue models (subscriptions, lifetime deals) via the centralized helpers
- **Billing Route Rate Limiting** — `checkRateLimit()` enforced on checkout, cancel, and portal API routes to prevent payment provider API abuse
- **Subscription Lookup Safety** — `subscription/route.ts` queries by `providerSubscriptionId` (not internal UUID) for correct subscription correlation
- **Billing Data Minimization** — `cancel/route.ts` selects only `subscriptionId` from the profile; `product-checkout/route.ts` success URL excludes internal `userId`
- **Pagination Safety** — `guest-checkout/route.ts` and `product-checkout/route.ts` use `listUsers({ perPage: 1000 })` to avoid missing users beyond the Supabase Admin API default 50-user limit

### 🧠 AI & Intelligence

- **Language-Agnostic AI Chat** — The AI Support Agent communicates in 100+ languages natively, detecting the user's input language and responding in kind
- **AI-Powered Intent Classification** — `classifyIntent()` in `lib/ai/gemini.ts` uses a single Gemini call that detects escalation intent, yes/no confirmation, and ticket priority in any language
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

### 💻 Dashboard & Analytics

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
- **Organization Feature Flag** — `config.features.organizations` toggle disables the entire org system (server actions, API routes, sidebar, pages) with translated error messages via `isOrganizationsEnabled()` guard

### 📁 Project Management

- **Project Feature Flag** — `config.features.projects` toggle enables or disables the entire project management system independently of organizations
- **Feature Guard Architecture** — All project server actions (`createProject`, `updateProject`, `deleteProject`, `getProjects`, `getProject`), API routes (`GET`/`POST`/`DELETE`/`PATCH`), sidebar link, and page component are guarded by `isProjectsEnabled()` with translated i18n error messages
- **Tier-Based Project Limits** — `createProject()` and `POST /api/projects` enforce the `limits.projects` value from `PRICING_TIERS` (Free: 3, Starter: 10, Pro: unlimited) by counting existing projects before creation; returns localized `projectLimitReached` error when at capacity
- **Projects & Orgs Independence** — Projects and Organizations are fully decoupled — disabling one has zero effect on the other

### 🛡️ Admin Panel (Super Admin)

- **12 Admin Modules** — Users, Orgs, Contacts, Knowledge Base, Tickets, AI Conversations, System Health, Blog CMS, Legal Generator, Affiliate Manager, Webhook Logs, Activity Logs
- **User Impersonation** — Cookie-based context-switch with 1-hour auto-expiry and audit trail
- **Effective User ID Pattern** — `getEffectiveUserId()` resolves data-fetching context switching; all read operations (dashboard, settings, projects, invoices) use the impersonated user's ID while write operations remain on the super-admin's `user.id` to prevent accidental data modification
- **Impersonation UI Safeguards** — Delete Account button is hidden, "Signed in via" auth provider is hidden, and the Admin Panel sidebar link dynamically reflects the impersonated user's role (hidden when target is non-admin)
- **Admin Route Protection** — `proxy.ts` middleware reads `profiles.role` using `SUPABASE_SECRET_KEY` (bypasses RLS) to verify `role === 'super-admin'` — ensures reliable profile lookups regardless of RLS policy configuration
- **Org Role Hierarchy Badges** — `enrichUsersWithOrgRoles` helper in `getUsers` server action calculates each user's highest active authority level (Owner > Admin > Member) via batched org queries; color-coded role badges render in the Users Table
- **User Deletion Pipeline** — `deleteUserAction` uses Supabase Admin `auth.admin.deleteUser()` to purge both the Auth account and associated `profiles` data; UI confirmation modal prevents accidental deletions
- **Super-Admin Shielding** — Users Table action dropdown hides "Impersonate User" and "Delete User" actions when the target user has `role = 'super-admin'`, preventing accidental lockouts or unauthorized lateral operations

### 🔒 Security

- **CSRF Protection** — Double-submit cookie pattern in `proxy.ts` with response-recreation architecture; middleware recreates `NextResponse.next({ request })` after seeding the `__csrf_token` cookie, ensuring downstream Server Components receive the token via `cookies()` on the first render; `CSRFProvider` context auto-injects the `X-CSRF-Token` header via `csrfFetch()`
- **Rate Limiting** — Upstash Redis with tier-based limits and circuit breaker (auto IP ban)
- **Webhook Verification** — HMAC-SHA256 signature validation per provider with full HTTP header passthrough
- **CSP Headers** — Nonce-based `Content-Security-Policy` via `proxy.ts` middleware with `'strict-dynamic'`; per-request nonce generation, `'unsafe-inline'` for `style-src` (Recharts/next-themes), `'unsafe-eval'` in dev only
- **Webhook Handler** — Centralized webhook logic in `lib/payments/webhook-handler.ts` with provider-agnostic header passthrough (`Record<string, string>`) and structured error handling
- **Structured Audit Logging** — Billing actions use `logActivity()` for churn tracking and audit trails
- **Environment-Aware Logger** — `lib/system/logger.ts` provides `log.debug()` (no-op in production), `log.warn()`, and `log.error()`. All 5 payment providers + `db-sync.ts` use this logger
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
- **Contact Form RLS Guard** — INSERT policy uses email regex + `length()` constraints for defense-in-depth at the database layer
- **Credit Deduction Guard** — `deduct_credits()` rejects `p_amount <= 0` to prevent credit inflation via negative values
- **Upload Size Ceiling** — 50MB absolute maximum enforced before presigned URL signing, regardless of bucket-specific limits
- **KB Embedding Retry** — `embedding_status` column (`pending`/`ready`/`failed`) tracks embedding generation state; PATCH `regenerateEmbedding: true` retries failed embeddings
- **Health Check Cache** — `getSystemHealth()` caches results in-memory for 30s, preventing DoS via repeated `/api/health` calls
- **Dashboard Metrics Cache** — `getOverviewMetrics()` wraps 6-query aggregation in `cachedQuery()` with 60s revalidation, keyed per user
- **Data Caching Layer** — `lib/cache/index.ts` provides `cachedQuery()` (Next.js `unstable_cache` wrapper), type-safe `CACHE_TAGS`, and tiered `CACHE_TTL` durations; gated by `shouldEnableCache()` which disables caching in development for fresh data
- **Cached Read Paths** — `getUser()`, `getSubscriptionStatus()`, and `getOverviewMetrics()` use `cachedQuery()` with tag-based invalidation via `revalidateTag()` on mutations
- **Rate Limit Consolidation** — `shouldEnforceRateLimit()` in `lib/config/environment.ts` is the single source of truth for rate limit enablement; duplicate `isRateLimitingEnabled()` in `lib/ratelimit/index.ts` is removed
- **Paginated Projects** — `getProjects()` uses cursor-based pagination (default 20, max 100) instead of unbounded `SELECT`
- **Paginated Organizations** — `getOrganizations()` uses cursor-based pagination (default 50, max 100) instead of unbounded `SELECT`
- **Paginated Affiliates** — `getAffiliateApplications()` uses cursor-based pagination (default 50, max 100)
- **Paginated Invoices** — `getUserInvoices()` uses offset-based pagination (default 50, max 200)
- **Explicit JSON Parse Error** — `DELETE /api/user/delete-account` returns `400 Bad Request` for invalid JSON body
- **Centralized Activity Logging** — All activity logging uses `logActivity()` from `lib/activity`; `ActivityAction` type union provides 36 typed action strings for compile-time safety
- **Waitlist Rate Limiting** — `addToWaitlist()` enforces IP-based rate limiting via `rateLimit()` to prevent spam signups
- **Waitlist Input Validation** — `removeFromWaitlist()` uses validated `parsed.data.id` instead of raw input
- **UUID Parameter Hardening** — `getTicketById()` and `deleteAiConversation()` validate parameters with `z.string().uuid()`, returning 400 instead of 500 for malformed IDs
- **Profile Data Minimization** — `getUser()` selects only 10 required columns from `profiles` (prevents sensitive data exposure to client)
- **Upload Error Sanitization** — `/api/upload` returns generic error messages for invalid bucket/content-type
- **Onboarding Input Validation** — `skipOnboarding()` validates `reason` parameter via Zod (500 char max, trimmed) to prevent XSS if displayed
- **Zod Schema Leak Prevention** — `createProject()` and `updateProject()` error responses exclude `parsed.error.flatten()` details
- **IP Header Standardization** — `impersonation.ts` and `contact.ts` prefer `x-real-ip` over `x-forwarded-for` for consistent audit logging
- **Guest Checkout Atomicity** — `/api/billing/guest-checkout` deletes orphaned auth users if checkout session creation fails after user creation, preventing profile-less accounts
- **Paginated Waitlist** — `getWaitlist()` uses cursor-based pagination (default 50, max 100)
- **Affiliate Click Rate Limiting** — `/api/affiliate/track` enforces IP-based `edgeRateLimit()` to prevent click inflation; rate-limited requests still redirect but skip tracking
- **Guest Checkout Error Sanitization** — Raw payment provider errors are logged server-side only, never forwarded to clients
- **IDOR Prevention** — `product-purchase-status/route.ts` removes raw `uid` query parameter fallback — only authenticated users can check purchase status; guests see `pending: true` until authenticated
- **API Key Count Optimization** — `/api/developer/keys` uses `sql\`COUNT(\*)\`` instead of fetching all key IDs for limit checks
- **Invitation Token Validation** — `/api/invitations/[token]` validates token length (max 255 chars) before database query
- **API Key Data Minimization** — `lib/api-keys/index.ts` `validateApiKey()` uses explicit column selection (prevents `keyHash` overfetch)
- **Atomic Usage Counter** — `lib/api-keys/index.ts` uses `sql\`COALESCE(..., 0) + 1\`` (prevents TOCTOU race)
- **Service Role Env Guard** — `lib/supabase/server.ts` `createServiceRoleClient()` throws descriptive error if `SUPABASE_SECRET_KEY` is missing (fail-fast)
- **Admin Type Safety** — `lib/admin/index.ts` `verifyAdmin()` returns `id: string` (not `unknown`)
- **Profile API Column Safety** — `/api/user/profile` uses explicit column selection in Drizzle queries, preventing crashes from non-existent database columns
- **Profile Metadata Fallback** — Profile API and `app/(protected)/layout.tsx` fall back to Supabase `user.user_metadata` for `avatar_url` and `full_name` when the `profiles` row is incomplete (e.g., delayed OAuth triggers)
- **Identity Provider Detection** — Settings page reads `user.app_metadata.provider` directly from Supabase Auth to correctly identify and render "Signed in via Google" (or respective provider)
- **Avatar CORS Bypass** — `<AvatarImage />` component injects `referrerPolicy="no-referrer"` by default for external avatar URLs, bypassing Google CDN (`lh3.googleusercontent.com`) CORS/referrer restrictions
- **Onboarding Schema Sync** — `profiles` table includes `experience_level` (TEXT), `goals` (JSONB via `jsonb().\$type<string[]>()`), and `product_usage` (TEXT) columns for onboarding data persistence
- **Profile API JSONB Support** — `/api/user/profile` GET and PATCH handlers natively leverage PostgreSQL JSONB for the `goals` field — no `JSON.parse`/`JSON.stringify` conversions
- **Production Log Gating** — All payment providers and `db-sync.ts` use `log.debug()` / `log.warn()` from `lib/system/logger.ts` — debug output is a no-op in production, eliminating synchronous I/O from webhook hot paths
- **AI Prompt PII Removal** — `lib/ai/context.ts` `formatContextForAI()` excludes `userId` and `email` from prompts sent to third-party AI providers
- **Affiliate Data Minimization** — `lib/affiliate/internal.ts` uses explicit column selection in all `db.select()` calls
- **Invoice Data Minimization** — `lib/invoices/service.ts` uses explicit column selection; `getInvoiceWithUser()` fetches only `id`, `fullName`, `email` from profiles
- **Ticket Reply Form Validation** — `components/support/ticket-reply-form.tsx` uses `replyToTicket` server action, controlled state, `useTransition`, and length validation
- **Post Editor Validation** — `components/super-admin/posts/post-editor.tsx` validates input via Zod schema with slug regex (`/^[a-z0-9-]+$/`), field length limits, and URL validation
- **Type-Safe Tab Casting** — `components/super-admin/knowledge-base/document-editor-dialog.tsx` uses `as "write" | "preview"` union type (no `any`)
- **Ticket Dialog Zod Schema** — `components/support/create-ticket-dialog.tsx` uses `z.enum()` for category and priority validation
- **Stale Closure Prevention** — `components/super-admin/impersonation-banner.tsx` uses `useRef` + `useCallback` pattern for stable interval callbacks
- **Runtime Role Validation** — `components/organization/organization-dashboard.tsx` validates role values at runtime before passing to server actions
- **Guest Checkout CSRF** — `components/marketing/guest-checkout-modal.tsx` sends `X-Requested-With: XMLHttpRequest` header for CORS-based CSRF mitigation
- **Passkey Auth Verification** — WebAuthn verification flow in `app/api/auth/passkey/authenticate/route.ts` is fully reachable
- **Password Reset Error Handling** — `app/api/auth/reset-password/route.ts` returns generic translated errors via `tAuth("resetFailed")`
- **Admin Query Parameter Validation** — `app/api/admin/support-tickets/route.ts` validates `status` and `priority` via Zod enum before passing to Drizzle
- **Legal Document Type Validation** — `app/api/admin/legal/route.ts` validates `type` against `VALID_TYPES` with 400 response for invalid values
- **Dashboard Data Minimization** — `app/api/dashboard/stats/route.ts` selects only `fullName`, `avatarUrl`, `role`, `subscriptionTier` from profiles
- **QStash Error Sanitization** — `app/api/qstash/route.ts` returns generic errors in webhook responses (no internal details)
- **Knowledge Base Centralized Auth** — `app/api/admin/knowledge-base/route.ts` uses `verifyAdmin()` from `@/lib/admin` across all 4 HTTP handlers
- **Query Column Hardening** — All `db.select().from(table)` queries in `app/(protected)/layout.tsx` and admin pages select only required columns
- **Knowledge Base Pagination** — `.limit(100)` on `knowledgeBase` query in `app/(protected)/layout.tsx` prevents unbounded table scans
- **Invoices INSERT Lockdown** — `invoices` INSERT policy restricts to `auth.role() = 'service_role'` — prevents user-fabricated invoice records
- **Post-Images Folder Scoping** — `post-images` storage INSERT policy scopes uploads to user's own folder via `storage.foldername(name)[1] = auth.uid()::text`
- **Admin DELETE Policies** — Admin-only DELETE policies on `invoices` and `activity_logs` tables for data lifecycle management
- **Knowledge Base Auth Gate** — `knowledge_base` SELECT policy restricts reads to authenticated users (`auth.uid() IS NOT NULL`)
- **Blog Admin Override** — `posts` INSERT/UPDATE/DELETE policies include `super-admin` override via `profiles.role` check
- **Credit Deduction Service Bypass** — `deduct_credits()` RPC allows `service_role` to bypass IDOR check for server-side credit operations
- **ESLint Safety Rule** — `react-hooks/exhaustive-deps` set to `"warn"` in `eslint.config.mjs` — catches stale closure bugs at lint time
- **Dynamic Supabase Hostname** — `next.config.ts` derives Supabase Storage hostname from `NEXT_PUBLIC_SUPABASE_URL` env var
- **Sentry PII Opt-In** — `sendDefaultPii` gated behind `SENTRY_SEND_PII` / `NEXT_PUBLIC_SENTRY_SEND_PII` env vars across all 3 Sentry configs — GDPR-safe by default
- **Search Result Clamp** — `search_knowledge_base()` clamps `match_count` to 50 — prevents excessive result sets
- **E2E Environment Validation** — `e2e.yml` workflow validates required GitHub Secrets (`SUPABASE_URL`, `SECRET_KEY`, `DATABASE_URL`) before `npm run build`

### 🏗️ Codebase Modularization

- **Modular Database Schema** — Splits monolithic `lib/db/schema.ts` (1772 lines) into 14 domain-specific files under `lib/db/schema/` (users, blog, marketing, projects, billing, notifications, activity, support, affiliates, organizations, webhooks, auth, legal) with centralized `_relations.ts` and a barrel re-export preserving all existing `@/lib/db/schema` imports
- **Modular Config** — Splits `lib/config.ts` (652 lines) into `lib/config/pricing.ts`, `lib/config/app.ts`, and `lib/config/environment.ts` with barrel re-export preserving all existing `@/lib/config` imports
- **Circular Dependency Resolution** — Manages `users.ts ↔ affiliates.ts` cross-domain FK constraints via database migrations and ORM relations in `_relations.ts`

### 🔧 Server Action Architecture

- **Shared `ActionResult` type** — `lib/types/action-result.ts` is the single canonical response type for all 25 server action files (including `admin/` and `organization/` sub-modules)
- **Centralized admin auth** — `contact.ts`, `waitlist.ts`, `impersonation.ts` use `verifyAdmin()` from `lib/admin` (no local implementations)
- **Enhanced `verifyAdmin`** — Returns `{ userId, email, role }` for full audit logging
- **Inline auth deduplication** — All server actions use `requireUser()` / `getUser()` from `lib/auth/server` (no inline `createClient()` + `getUser()` blocks)
- **Standardized activity logging** — All actions use `logActivity()` from `lib/activity`
- **Extended `ActivityAction` type** — 36 typed action strings (includes `onboarding_skipped`, `onboarding_preferences_saved`, `project_created`, `project_updated`, `project_deleted`, `ticket_created`, `ticket_updated`, `ticket_escalated`, `impersonation_start`, `impersonation_stop`, `api_key_created`, `api_key_revoked`, `affiliate_application_submitted`, `affiliate_payout_requested`, `usage_reset_triggered`, `organization_deleted`, `affiliate_approved`, and more) in `lib/activity/index.ts`
- **`retryWebhookAction` helpers** — `WEBHOOK_SIGNATURE_HEADERS` registry + `normalizeProviderType()` + `extractSignature()` in `admin.ts`
- **`dashboard.ts` centralized auth** — Uses `requireUser()` for all 4 data-fetching functions
- **`handleActionError()` wrapper** — Standardized error handler in `lib/actions/error-handler.ts` for consistent `{ success, error }` responses
- **Cursor-based pagination** — `getProjects()`, `getOrganizations()`, `getAffiliateApplications()`, `getWaitlist()` return `{ data, nextCursor, hasMore }` for infinite scroll support
- **`unstable_cache` integration** — `getOverviewMetrics()` caches 6-query aggregation for 60s per user, busted by `revalidatePath("/dashboard")`
- **Guest checkout atomicity** — Orphaned auth users are cleaned up if checkout session creation fails after user creation
- **Server Action Export Compliance** — `"use server"` files export only async functions; constants like `QSTASH_PUBLISH_URL` are defined outside the server action boundary

### 🔍 SEO

- **`generatePageMetadata()`** — Centralized metadata helper for all 25+ pages; keywords sourced from `config.app.seo.keywords`
- **JSON-LD Schemas** — `<JsonLd>` component for Organization, WebSite, Product, FAQ
- **Automated SEO** — `sitemap.ts`, `robots.ts`, OpenGraph images, Twitter cards

### 🌐 Internationalization (i18n)

- **3 Languages** — English, Spanish, French with `next-intl`
- **Full Coverage** — Marketing, auth, dashboard, admin, sidebar, email templates, and onboarding
- **Auth Namespace Keys** — `passwordsNoMatch`, `emailAlreadyInUse`, `verifiedTitle`, `verifiedDesc`, `verifiedRedirecting` are translated in all three languages for complete auth flow coverage
- **14 Domain Sub-Modules** — `locales/frontend/` splits translations into `admin/`, `auth/`, `auth/header/`, `billing/`, `common/`, `dashboard/`, `form/`, `legal/`, `marketing/`, `navigation/`, `onboarding/`, `pages/`, `projects/`, and `support/`
- **40+ Namespaces** — Complete namespace routing table maps every namespace to its sub-module file
- **Dedicated i18n SKILL.md** — `.agent/skills/agentnative-i18n/SKILL.md` documents the full i18n architecture, namespace routing table, usage patterns, and how-to guides for AI agents
- **Cookie-Based Locale Detection** — No URL prefix strategy; locale stored in `NEXT_LOCALE` cookie for clean URLs
- **Add-Locale Workflow** — Step-by-step guide in `.agent/workflows/add-locale.md`
- **Feature Flag Gated** — `config.features.i18n` toggle enables or disables the entire system
- **i18n Discrepancy Detection Scripts** — Two automated TypeScript scripts in `/scripts/` proactively detect locale issues: `find-missing-locale-keys.ts` scans the codebase for `useTranslations()`, `getTranslations()`, and `t()` references and cross-checks them against `en.ts` definitions; `find-missing-translations.ts` deep-compares key structures across all 14 sub-modules between `en.ts`, `es.ts`, and `fr.ts` — both output reports to `scripts/reports/`
- **100% Locale Key Parity** — All Spanish and French locale files maintain full structural synchronization with the English source of truth across all 14 sub-modules, verified by automated metrics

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
- **14 Agent Workflows** — Step-by-step playbooks in `.agent/workflows/`

### 📢 Marketing Pages

- **Hero Section** — Animated mockups with gradient backgrounds and CTAs
- **Bento Grid** — Feature showcase with interactive hover states
- **Pricing Section** — Annual/monthly toggle with savings badge
- **Testimonials** — Marquee animation from `lib/testimonials.ts`
- **FAQ Accordion** — Expandable Q&A section
- **System Status** — Public health check page
- **Contact Form** — Server-action-powered with Zod validation
- **Waitlist** — Email capture for pre-launch

### ♿ Accessibility & Keyboard Navigation

- **Global Enter Key Support** — All `AlertDialogContent` and `DialogContent` wrappers include `onKeyDown` listeners that trigger primary actions on Enter key press, enabling keyboard-only operation across project creation/editing, blog category management, support ticket creation, user impersonation/deletion, MFA enable/disable, passkey removal, organization deletion, and subscription cancellation
- **CornerDownLeft Visual Indicator** — Action buttons associated with Enter key flows display a `<CornerDownLeft />` icon beside their label to visually communicate keyboard shortcut support, applied across `projects-client.tsx`, `blog-categories/page.tsx`, `create-ticket-dialog.tsx`, `mfa-settings.tsx`, `passkey-settings.tsx`, `users-table.tsx`, `organizations-table.tsx`, and `billing-content.tsx`
- **Onboarding Form Submission** — Multi-stage `/onboarding` flow wraps step contents in `<m.form>` components with primary traversal buttons set to `type="submit"`, enabling Enter key progression through all onboarding steps without mouse interaction
- **Dashboard Standalone Actions** — `org-settings-tabs.tsx` org-name configuration field includes an `onKeyDown` handler that triggers save on Enter key press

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
- **3-Tier Database Indexing** — Partial index for RLS admin checks (`profiles.id WHERE role = 'super-admin'`), 20 composite indexes for user feeds/admin queues/analytics, and single-column indexes for low-cardinality filters
- **RLS Admin Check Optimization** — Partial index on `profiles(id) WHERE role = 'super-admin'` eliminates sequential scans across 15+ table policies
- **Composite Index Coverage** — `activity_logs`, `api_usage_logs`, `invoices`, `ai_conversations`, `support_tickets`, `webhook_logs`, `org_members`, `org_invitations`, and `referrals` use composite indexes matching Drizzle schema definitions
- **Zero-Redundancy Index Policy** — Single-column indexes covered by composite leading columns are removed; index definitions sync between Drizzle schema and `supabase/schema.sql`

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
- **shadcn/ui** — 57 component primitives (you own the code)
- **i18n Validation Scripts** — `npx tsx scripts/find-missing-locale-keys.ts` detects used-but-undefined translation keys; `npx tsx scripts/find-missing-translations.ts` detects missing/orphaned keys across locale files — both output actionable reports to `scripts/reports/`

### 🧪 Testing & Quality Assurance

- **Unit Test Suite (Vitest)** — 42 test files, 447 tests, all passing; real application code with external dependencies mocked at module boundaries
- **Utility Function Tests** — `client-ip.test.ts` (IP spoofing prevention), `config-env.test.ts` (environment helpers), `format-compact-currency.test.ts` (K/M suffixes), `format-context-ai.test.ts` (PII exclusion), `onboarding-constants.test.ts` (map consistency), `seo-metadata.test.ts` (OG/Twitter cards)
- **Service Tests** — `action-error-handler.test.ts` (error capture + return shape), `payment-provider-health.test.ts` (all 5 providers), `qstash-signature.test.ts` (webhook verification), `uptime-formatted.test.ts` (duration formatting)
- **API Tests** — `openapi-spec.test.ts` validates OpenAPI 3.0 structure, critical paths, security schemes, and all 8 schemas
- **Validation Schema Tests** — `tests/unit/validations/project-schemas.test.ts` (12 tests) covers create, update, and delete schemas with required fields, max lengths, defaults, UUID format, and nullable fields
- **Admin Schema Tests** — `tests/unit/utils/admin-schemas.test.ts` verifies `getAdminSchemas()` factory (updateUserRole, generateLegalDoc, publishLegalDoc) in `lib/validations/index.ts`
- **E2E Tests (Playwright)** — 6 test files covering auth, admin, billing, checkout, org invites, and account deletion
- **Support Ticket Filters** — Optional status and priority filter actions on the tickets page via URL search params with i18n support (en/es/fr)
- **E2E Environment Validation** — `requiresAuth()` guard checks `TEST_USER_EMAIL` env var; all tests target local dev server (no external domains)
- **Type-Safe Env Mocking** — `vi.stubEnv()` is used for environment variable mocking (prevents cross-test pollution)
- **Strong Test Credentials** — E2E signup uses unique, complex passwords with timestamps
- **Key Mocking Patterns:**
  - `redirect` from `next/navigation` uses a stable `mockRedirect` wrapper function — assert via `expect(mockRedirect).toHaveBeenCalledWith(url)`
  - `drizzle-orm` mock includes `sql` tagged-template for atomic SQL expressions (e.g., `COALESCE` usage counters)
  - Auth mock exports `requireUser`, `getUser`, and `createClient` directly — matches `@/lib/auth/server` exports
  - Class constructors (`GoogleGenAI`, `ElevenLabsClient`, `Receiver`) use `function()` or `class` syntax for `new` compatibility
  - Module mocks use aliased paths (`@/lib/...`) matching Vitest `resolve.alias`
  - `db.query` chain is fully mocked: `db.update().set().where()`
  - `getTranslations` is mocked as async function returning a sync translation accessor
  - `vi.resetModules()` is avoided — invalidates top-level mock references; use wrapper functions for stable mock access instead
  - `vi.mock('@/lib/db')` is used to bypass `DATABASE_URL` validation when testing modules that import `@/lib/db` (e.g., health checks)

### 🔧 Infrastructure

- **WebAuthn Cleanup Scheduling** — `lib/qstash/handlers/cleanup-webauthn.ts` (6th QStash handler) and `lib/trigger/handlers/cleanup-webauthn.ts` call `cleanup_expired_webauthn_challenges()` on an hourly schedule (`0 * * * *`)
- **Blog Schema** — `blog_categories` and `posts` tables in `supabase/schema.sql` with full RLS policies (admin CRUD + authenticated/public read)
- **CI Build Gating** — `.github/workflows/ci.yml` requires `quality` job (lint + type-check) to pass before builds run; `unit-tests` stays parallel for speed
- **CI Placeholder Documentation** — `.github/workflows/ci.yml` documents that environment variables are non-functional placeholders for Next.js build compilation
- **Trigger.dev Env Var** — `trigger.config.ts` uses `TRIGGER_PROJECT_ID` env var
- **Type Package Hygiene** — `@types/canvas-confetti` is in `devDependencies` (not `dependencies`)
- **Gitignore Coverage** — `.env.production`, `.env.staging`, `.env*.local` are excluded from version control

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
