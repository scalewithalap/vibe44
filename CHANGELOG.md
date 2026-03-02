# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 9th March, 2026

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
- **Sidebar Hydration Safety** — Resolved Radix UI `useId` hydration mismatches inside tooltips and collapsible primitives in `sidebar-main-nav.tsx` and `sidebar-user-nav.tsx` that caused client DOM trees to crash against Next.js server payloads
- **Server-Driven Feature Stripping** — Disabled features (Blog, Affiliates, Tickets, Docs, API) are removed from the React virtual DOM entirely via `if (!is[Feature]Enabled()) return null` in `header.tsx`, `footer.tsx`, `sidebar-main-nav.tsx`, and `super-admin-sidebar.tsx` — no hidden DOM nodes, no bundle bloat
- **Search Icon Alignment** — Search icons are vertically centered in all searchbar instances across global search, `/super-admin/users`, `/super-admin/invoices`, and `/super-admin/organizations`
- **Input Typography Refinement** — Global CSS applies `font-heading` with `-tracking-[0.3px]` and `font-medium` to inputs/selects; `[type="file"]` elements inherit button tracking (`tracking-tighter`)

### 🔐 Authentication & Authorization

- **Supabase Auth** — Email/password, magic links, OAuth (Google, GitHub, Discord, Apple, Twitter+)
- **Row-Level Security (RLS)** — Policies on all 27 database tables for data isolation
- **Platform Super-Admin** — `role = 'super-admin'` in `profiles` (distinct from org `admin`)
- **Organization RBAC** — Owner, Admin, Member roles within orgs
- **PKCE Password Reset** — Server-side code exchange via `/auth/callback`
- **Split-Screen Auth UI** — 50/50 layout with `AuthBranding` + testimonial carousel
- **Passkeys / WebAuthn** — Passwordless login via platform authenticators and security keys
- **MFA (TOTP)** — Multi-factor authentication with QR code enrollment; browser-client `mfa.challengeAndVerify()` ensures session-context integrity; stale unverified factors are auto-cleaned before enrollment
- **Deprecated `getSession()` Guard** — `getSession()` in `lib/auth/server.ts` is marked `@deprecated` with a development-mode console warning; reads cookie-based user context without JWT verification — developers must use `getUser()` for cryptographically verified sessions
- **Supabase Key Architecture** — Uses `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (client-side) and `SUPABASE_SECRET_KEY` (server-side) exclusively — enables independent key rotation
- **Email Verification Flow** — Dedicated `/verified` transition page with client-side `signOut()` for reliable session cleanup before redirecting to `/login`; Glassmorphism 2.0 UI with `GlowCard` (emerald), `CheckCircle2` icon, and `m.div` spring animations
- **Signup Form Validation** — Real-time password matching feedback (`passwordsNoMatch` warning), automatic error state cleanup on input change, and duplicate email detection via Supabase `identities` array inspection with `emailAlreadyInUse` error toast
- **Client-Side MFA Enforcement** — After `signInWithPassword()`, MFA status checks run directly on the browser Supabase client (`getAuthenticatorAssuranceLevel` + `listFactors`), avoiding stale-cookie issues inherent to server actions
- **AAL-Aware Middleware Routing** — `proxy.ts` inspects the user's AAL level on auth routes; users requiring `AAL2` are blocked from `/dashboard` and held on `/login` to complete the TOTP challenge, even on page refresh; applies universally across all auth vectors (email/password, OAuth, magic link, passkeys)
- **Universal MFA Enforcement** — Edge middleware (`proxy.ts`) queries `getAuthenticatorAssuranceLevel()` for all authenticated users on protected routes; if `nextLevel` is `aal2` but `currentLevel` is not `aal2`, the request redirects to `/login?mfa=pending` regardless of auth method — eliminates bypass via OAuth, magic link, or passkey
- **Passkey Post-Auth AAL Check** — `handlePasskeyLogin()` in `login-form.tsx` checks AAL level after WebAuthn `verifyOtp()` and before routing to `/dashboard`; if `nextLevel === "aal2"`, the router push is aborted and the `MfaChallenge` component mounts inline — no redirect flash
- **API-Driven Password Reset** — `/api/auth/reset-password` handles password updates server-side; automatically escalates to Service Role client (`auth.admin.updateUserById()`) when MFA is enabled, bypassing the `insufficient_aal` restriction; recovery sessions are destroyed via `signOut()` on both success and failure paths
- **Hard Navigation After Login** — `window.location.href = '/dashboard'` replaces `router.push()` after successful login, ensuring middleware runs with freshly set auth cookies from `signInWithPassword()`
- **Avatar Initials** — `AvatarUpload` fallback computes two-letter initials from the user's full name (e.g., "Agent Native" → "AN") instead of slicing the first character(s)
- **Avatar Display Synchronization** — Dashboard sidebar and user navigation strictly prioritize the database `profiles.avatarUrl` as the primary source of truth, falling back to OAuth metadata only if no profile record exists; two-character initials are consistent across sidebar nav and settings page
- **Avatar Upload Loading State** — `AvatarUpload` component shows a spinner with "Uploading..." text during image processing; `AvatarImage` receives `undefined` (not empty string) when no URL is available, preventing React empty-`src` warnings
- **Auth Branding Integrity** — `auth-branding.tsx` synchronizes layout widths between the testimonial carousel and surrounding text bounds, eliminates overflow scrollbars intersecting the testimonial slider, and removes the redundant "Remember Me" toggle (Supabase Auth uses persistent sessions natively)
- **Magic Link Enter Key** — Login form detects empty password fields and triggers Magic Link submission on Enter key press, providing frictionless passwordless authentication
- **Auth Callback Graceful Degradation** — `/auth/callback` parses `error`, `error_code`, and `error_description` from URL query strings (e.g., `access_denied`, `otp_expired`) and displays localized toast messages instead of raw application errors
- **Auth Error Toast Duration** — Error toasts related to authentication failures (non-waitlisted OAuth/magic link, callback errors) display for 5 seconds minimum, giving users adequate time to read the message before any redirect
- **Waitlist Auth Toast Clarity** — Non-waitlisted users attempting OAuth or Magic Link login receive descriptive, user-friendly toast messages explaining waitlist-only access
- **Dashboard Sidebar i18n Context** — `AppSidebar` resolves `NextIntlClientProvider` context correctly, preventing `Failed to call useTranslations` errors when the sidebar renders outside a locale provider boundary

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
- **Comprehensive Feature Gates** — All billing and feature toggles use centralized `is[Feature]Enabled()` helpers in `lib/config/app.ts`: `isSubscriptionsEnabled()`, `isLifetimePurchasesEnabled()`, `isDigitalProductsEnabled()`, `isTrialEnabled()`, `isBlogEnabled()`, `isAiChatEnabled()`, `isWaitlistEnabled()`, `isI18nEnabled()`, `isAnalyticsEnabled()`, `isStorageEnabled()`, `isEmailEnabled()`, `isAffiliatesEnabled()`, `isSupportTicketsEnabled()`, `isDocsEnabled()`, `isApiReferenceEnabled()` — backed by both frontend UI conditionals and backend API route guards
- **Checkout Pipeline Security** — `app/api/billing/checkout` rejects checkout attempts for disabled revenue models (subscriptions, lifetime deals) via the centralized helpers
- **Billing Route Rate Limiting** — `checkRateLimit()` enforced on checkout, cancel, and portal API routes to prevent payment provider API abuse
- **Subscription Lookup Safety** — `subscription/route.ts` queries by `providerSubscriptionId` (not internal UUID) for correct subscription correlation
- **Billing Data Minimization** — `cancel/route.ts` selects only `subscriptionId` from the profile; `product-checkout/route.ts` success URL excludes internal `userId`
- **Pagination Safety** — `guest-checkout/route.ts` and `product-checkout/route.ts` use `listUsers({ perPage: 1000 })` to avoid missing users beyond the Supabase Admin API default 50-user limit
- **Creem HMAC-SHA256 Verification** — `crypto.timingSafeEqual` signature verification on all incoming Creem webhooks; all 5 subscription lifecycle events reliably call `syncSubscriptionToDb` and `updateProfileSubscription`; `resolveProductIdToTier()` falls back to `"free"` instead of invalid `"unknown"`; dynamic currency extraction from webhook payloads
- **Creem Customer Persistence** — `getOrCreateCustomer()` checks database (`getCustomerIdByUserId`) before API calls and persists new customer IDs via `saveCustomerId`
- **Dodo User Safety Guard** — `syncSubscriptionToDb` logic is guarded with a strict `if (userId)` check to eliminate orphaned database records; the Dodo SDK client is reused as a singleton (no per-webhook instantiation)
- **Dodo Immediate Cancellation** — `cancelSubscription()` supports the `immediate` parameter for instant cancellation, conforming to the Universal Adapter interface
- **Dodo Customer Persistence** — Customer IDs are persisted in the database, reducing redundant API lookups
- **Polar Event Routing** — `mapPolarEventType()` handles `checkout.updated`, `order.created`, and `order.paid` events with clear internal routing logic
- **Sentry Error Capture** — All `console.error` calls across payment providers are replaced with `captureError()` from `@sentry/nextjs` and `log.warn()` from `lib/system/logger.ts`
- **Config Toggle Compliance** — `db-sync.ts` uses `isOrganizationsEnabled()` wrapper instead of direct `config.features.organizations` boolean access

### 🧠 AI & Intelligence

- **Language-Agnostic AI Chat** — The AI Support Agent communicates in 100+ languages natively, detecting the user's input language and responding in kind
- **AI-Powered Intent Classification** — `classifyIntent()` in `lib/ai/gemini.ts` uses a single Gemini call that detects escalation intent, yes/no confirmation, and ticket priority in any language
- **Gemini 2.5 Flash Lite** — Fast, cost-effective model for support chat with `temperature: 0` for deterministic intent classification
- **Shared Gemini Singleton** — `getGeminiClient()` in `lib/ai/client.ts` provides a single `GoogleGenAI` instance shared by `gemini.ts` and `embeddings.ts`, eliminating duplicate client initialization
- **Centralized Conversation Title** — `DEFAULT_CONVERSATION_TITLE` constant in `lib/ai/conversations.ts` replaces hardcoded strings for i18n readiness
- **Feature Gate Helper** — `isGeminiEnabled()` export from `lib/ai/index.ts` for AI feature flag checks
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
- **Support Tickets Feature Flag** — `config.features.supportTickets` toggle disables the entire ticket system; `isSupportTicketsEnabled()` guards dashboard sidebar links, super-admin sidebar links, `/dashboard/tickets` and `/super-admin/tickets` route guards (server-side redirect), `createTicket()` server action (early exit), and `/api/admin/support-tickets` API routes (404 response)
- **Help & Support Group Collapse** — Dashboard sidebar dynamically hides the entire "Help & Support" collapsible group when both `supportTickets` and `docs` features are disabled

### 💻 Dashboard & Analytics

- **Overview Dashboard** — KPI metric cards, revenue area charts, activity bar charts
- **Dynamic Chart Loading** — `next/dynamic` for Recharts (~100-150KB savings)
- **Real-Time Data Sync** — Supabase Realtime subscriptions for live updates

### 📊 Universal Analytics Adapter

- **9 Providers** — DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric
- **Zero-Code Switching** — `NEXT_PUBLIC_ANALYTICS_PROVIDER` env var
- **10 Event Helpers** — `trackSignup()`, `trackPurchase()`, `trackPageView()`, etc.
- **Modern Module Loading** — Factory pattern with async `import()` statements (not `require()`) for tree-shaking and standards compliance
- **NPM SDK Integration** — PostHog and Mixpanel use official NPM packages (`posthog-js`, `mixpanel-browser`) instead of CDN script injection, eliminating XSS attack surface
- **Token Validation** — All provider tokens and API keys are validated (regex format checks) before initialization to prevent script injection
- **Host URL Validation** — PostHog and Umami host URLs are validated for `https:` protocol before injection into DOM
- **Auto-Track No-Ops** — Plausible, Pirsch, and DataFast `trackPageView()` methods are no-ops to prevent duplicate billable events (these providers auto-track via their scripts)
- **GA4-Only Regex** — Measurement ID validation exclusively accepts GA4 `G-` prefixed IDs, rejecting legacy `UA-` property IDs
- **SSR Safety Guard** — `SSR_NOOP_ADAPTER` prevents client-side analytics adapters from instantiating on the server, avoiding mutable state leakage during SSR
- **PII Protection** — `trackSignup()` excludes user email from event payloads for GDPR/CCPA compliance
- **Umami V2 API Compliance** — `identify()` passes a single merged object `{ id: userId, ...traits }` matching Umami's V2 API signature
- **Unhandled Promise Guards** — VemetricAdapter async tracking calls include `.catch()` handlers to prevent unhandled promise rejection crashes
- **Secure API Usage Queries** — `getRecentApiLogs()` uses explicit column projection excluding `ipAddress`, `userAgent`, and `errorMessage` from frontend responses
- **Complete Auth Method Types** — `trackSignup` and `trackLogin` parameter unions include all backend-supported auth providers (`discord`, `apple`, `twitter`, `passkey`)
- **19 Analytics Unit Tests** — `tests/unit/services/analytics.test.ts` covers all validation logic, SSR guards, and PII protection mechanisms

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
- **Dynamic Admin Sidebar** — `filteredAdminItems` in `super-admin-sidebar.tsx` respects feature visibility flags (`isBlogEnabled()`, `isAffiliatesEnabled()`, `isSupportTicketsEnabled()`); disabled modules are stripped from the sidebar entirely and sorted by display order
- **Admin Sidebar Iconography** — High-fidelity `lucide-react` icons for all admin modules: `NotebookTabs` (Waitlist), `BotMessageSquare` (Conversations), `Scale` (Legal), `BookOpen` (Knowledge Base), `Building` (Organizations), `Webhook` (Webhooks)
- **User Impersonation** — Cookie-based context-switch with 1-hour auto-expiry and audit trail
- **Effective User ID Pattern** — `getEffectiveUserId()` resolves data-fetching context switching; all read operations (dashboard, settings, projects, invoices) use the impersonated user's ID while write operations remain on the super-admin's `user.id` to prevent accidental data modification
- **Impersonation UI Safeguards** — Delete Account button is hidden, "Signed in via" auth provider is hidden, and the Admin Panel sidebar link dynamically reflects the impersonated user's role (hidden when target is non-admin)
- **Admin Route Protection** — `proxy.ts` middleware reads `profiles.role` using `SUPABASE_SECRET_KEY` (bypasses RLS) to verify `role === 'super-admin'` — ensures reliable profile lookups regardless of RLS policy configuration
- **Org Role Hierarchy Badges** — `enrichUsersWithOrgRoles` helper in `getUsers` server action calculates each user's highest active authority level (Owner > Admin > Member) via batched org queries; color-coded role badges render in the Users Table
- **User Deletion Pipeline** — `deleteUserAction` uses Supabase Admin `auth.admin.deleteUser()` to purge both the Auth account and associated `profiles` data; UI confirmation modal prevents accidental deletions
- **Super-Admin Shielding** — Users Table action dropdown hides "Impersonate User" and "Delete User" actions when the target user has `role = 'super-admin'`, preventing accidental lockouts or unauthorized lateral operations

### 🔒 Security

> Full audit report: [SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) (33 findings across 5 phases, all resolved)

- **CSRF Protection** — Double-submit cookie pattern with future-timestamp guard; `CSRFProvider` auto-injects `X-CSRF-Token` via `csrfFetch()`; guest checkout uses `X-Requested-With` CORS mitigation; `proxy.ts` middleware clones incoming request headers and manually appends newly generated CSRF cookies to `Headers.cookie` before injecting into `NextResponse.next({ request: { headers } })`; the `__csrf_token` cookie is set with `httpOnly: true` to prevent XSS token theft; the token is explicitly returned by `generateCSRFToken()` for secure SSR delivery
- **CSP Headers** — Nonce-based `Content-Security-Policy` via `proxy.ts` with `'strict-dynamic'`; `'unsafe-eval'` in dev only
- **HSTS** — `Strict-Transport-Security` with 2-year `max-age`, `includeSubDomains`, and `preload`
- **Rate Limiting** — Upstash Redis with tier-based limits, circuit breaker (auto IP ban), and `x-real-ip` preference over `x-forwarded-for`; enforced on billing, waitlist, guest checkout, affiliate tracking, and all public endpoints
- **Webhook Verification** — HMAC-SHA256 signature validation per provider (Creem uses `crypto.timingSafeEqual`) with centralized header passthrough and idempotency via `webhook_logs`; webhook retry attempt counting uses nullish-coalescing (`attempts ?? 0`) for accurate tracking
- **Input Validation** — Zod schema factory functions (`getXxxSchemas(t)`) with i18n-aware error messages; UUID parameter validation on all API routes; query parameter hardening via `z.enum()`; Zod schema error details excluded from client responses; `fullName` validation minimum is `min(2)` for consistency across `validations/user.ts` and `validations/index.ts`
- **Row-Level Security** — RLS policies on all 27 tables; `profiles` UPDATE policy locks billing columns (`IS NOT DISTINCT FROM`); `invoices` INSERT restricted to `service_role`; `post-images` storage scoped per user; admin-only DELETE on `invoices`/`activity_logs`; `knowledge_base` gated to authenticated users; `deduct_credits()` rejects negative amounts
- **Data Minimization** — Explicit column selection on all profile, affiliate, invoice, dashboard, API key, and analytics API usage queries; no blanket `.select()` on user-facing endpoints
- **Error Sanitization** — All API routes return generic/translated errors; raw `error.message` never exposed; PII redacted in QStash logs; AI prompts exclude `userId`/`email`
- **Pagination** — Cursor-based pagination on projects (max 100), organizations (max 100), affiliates (max 100), waitlist (max 100); offset-based on invoices (max 200); knowledge base capped at 100
- **Caching Layer** — `cachedQuery()` wrapper with type-safe `CACHE_TAGS` and tiered `CACHE_TTL`; health check (30s), dashboard metrics (60s per user), and user/subscription reads cached with tag-based invalidation
- **Centralized Auth** — `verifyAdmin()` in `lib/admin` serves all Server Actions and API routes; `requireUser()`/`getUser()` from `lib/auth/server` for inline auth
- **Legal Document Atomicity** — `publishLegalDocument()` wraps the read-unpublish-insert sequence in a `db.transaction()` to prevent TOCTOU race conditions during concurrent publish operations
- **Account Deletion Storage Cleanup** — Avatar image cleanup during account deletion uses `createServiceRoleClient()` to bypass RLS (user session is already invalidated at that point)
- **File Upload Authorization** — `uploadFile()` passes the auth `token` as a `Bearer` header in `XMLHttpRequest` requests, ensuring presigned URL uploads are validated against RLS policies
- **GDPR IP Anonymization** — Affiliate click tracking anonymizes IP addresses via inline SHA-256 hashing (`crypto`) before storage, preventing the retention of raw identifiable user IPs
- **IPv6 Validation** — `isValidIp()` uses a structural `isValidIpv6()` validator that accepts abbreviated loopback (`::1`), collapsed addresses (`2001:db8::1`), and rejects bare hex strings and SQL injection payloads
- **Negative Currency Formatting** — `formatCompactCurrency()` places the negative sign before the dollar sign (`-$500` not `$-500`) using `Math.abs()` mapping
- **Centralized Activity Logging** — `logActivity()` from `lib/activity` with 36 typed `ActivityAction` strings for compile-time safety
- **Environment-Aware Logger** — `log.debug()` is no-op in production; all 5 payment providers and `db-sync.ts` use `lib/system/logger.ts`
- **Upload Security** — 50MB server-side ceiling before presigned URL signing; generic error messages for invalid bucket/content-type
- **Sentry PII Opt-In** — `sendDefaultPii` gated behind env vars across all 3 configs — GDPR-safe by default
- **Guest Checkout Atomicity** — Orphaned auth users cleaned up if checkout session creation fails after user creation
- **Profile Resilience** — Metadata fallback to Supabase `user.user_metadata` for incomplete profiles; JSONB support for `goals` field; `referrerPolicy="no-referrer"` on external avatar URLs
- **ESLint Safety** — `react-hooks/exhaustive-deps` set to `"warn"` for stale closure detection
- **Dependency Vulnerability Mitigation** — `minimatch`, `next-mdx-remote` (arbitrary code execution), `rollup` (path traversal), and `serialize-javascript` vulnerabilities are resolved; deprecated loaders (`@esbuild-kit/esm-loader`, `@esbuild-kit/core-utils`, `node-domexception`, `glob`, `mathjax-full`) are replaced with current alternatives
- **Analytics XSS Prevention** — All 9 analytics provider tokens/API keys and host URLs are validated before DOM injection; PostHog and Mixpanel use NPM SDKs instead of CDN scripts; Umami host validation enforces `https:` protocol
- **Analytics PII Protection** — `trackSignup()` excludes email from event payloads; `getRecentApiLogs()` excludes `ipAddress`, `userAgent`, and `errorMessage` from frontend responses
- **QStash Stream Protection** — `verifyQStashSignature` clones the incoming request (`req.clone()`) before consuming the body stream, protecting downstream Next.js route handlers from processing empty request bodies
- **Synchronous Service Role Client** — `createServiceRoleClient()` executes synchronously using standard `@supabase/supabase-js`, preventing privilege escalation from user session cookie injection
- **Resilient Drizzle Initialization** — `lib/db/drizzle.ts` uses a `Proxy` for lazy connection initialization, preventing module-level crashes during Next.js builds when `DATABASE_URL` is missing
- **Browser Client Env Validation** — Runtime guards verify `NEXT_PUBLIC_SUPABASE_URL` and `PUBLISHABLE_KEY` before `createBrowserClient` invocation
- **API Key Fire-and-Forget** — `trackApiKeyUsage()` runs as `void` (not `await`), eliminating unnecessary latency on API key validation paths
- **Health Check Provider Coverage** — `checkPaymentProvider()` includes native env var mappings for `dodo` and `creem` providers, preventing false-positive "unhealthy" states

### 🏗️ Codebase Modularization

- **Modular Database Schema** — Splits monolithic `lib/db/schema.ts` (1772 lines) into 14 domain-specific files under `lib/db/schema/` (users, blog, marketing, projects, billing, notifications, activity, support, affiliates, organizations, webhooks, auth, legal) with centralized `_relations.ts` and a barrel re-export preserving all existing `@/lib/db/schema` imports
- **Modular Config** — Splits `lib/config.ts` (652 lines) into `lib/config/pricing.ts`, `lib/config/app.ts`, and `lib/config/environment.ts` with barrel re-export preserving all existing `@/lib/config` imports
- **Circular Dependency Resolution** — Manages `users.ts ↔ affiliates.ts` cross-domain FK constraints via database migrations and ORM relations in `_relations.ts`

### 🔧 Server Action Architecture

- **Shared `ActionResult` type** — `lib/types/action-result.ts` is the single canonical response type for all 25 server action files
- **Centralized auth** — All server actions use `requireUser()`/`getUser()` from `lib/auth/server`; admin actions use `verifyAdmin()` from `lib/admin` (returns `{ userId, email, role }`)
- **Standardized error handling** — `handleActionError()` wrapper in `lib/actions/error-handler.ts` for consistent `{ success, error }` responses
- **Standardized activity logging** — All actions use `logActivity()` from `lib/activity` with 36 typed `ActivityAction` strings
- **Cursor-based pagination** — `getProjects()`, `getOrganizations()`, `getAffiliateApplications()`, `getWaitlist()` return `{ data, nextCursor, hasMore }` for infinite scroll
- **`unstable_cache` integration** — `getOverviewMetrics()` caches 6-query aggregation for 60s per user
- **Server Action Export Compliance** — `"use server"` files export only async functions; constants defined outside the server action boundary

### 🔍 SEO

- **`generatePageMetadata()`** — Centralized metadata helper for all 25+ pages; keywords sourced from `config.app.seo.keywords`
- **JSON-LD Schemas** — `<JsonLd>` component for Organization, WebSite, Product, FAQ
- **Automated SEO** — `sitemap.ts`, `robots.ts`, OpenGraph images, Twitter cards

### 🌐 Internationalization (i18n)

- **3 Languages** — English, Spanish, French with `next-intl`
- **Full Coverage** — Marketing, auth, dashboard, admin, sidebar, email templates, and onboarding
- **Auth Namespace Keys** — `passwordsNoMatch`, `emailAlreadyInUse`, `verifiedTitle`, `verifiedDesc`, `verifiedRedirecting` are translated in all three languages for complete auth flow coverage
- **14 Domain Sub-Modules** — `locales/frontend/` splits translations into `admin/`, `auth/`, `auth/header/`, `billing/`, `common/`, `dashboard/`, `form/`, `legal/`, `marketing/`, `navigation/`, `onboarding/`, `pages/`, `projects/`, and `support/`
- **Admin Navigation Keys** — Localized navigation strings for all admin modules across `en`, `es`, and `fr`: `apiAnalytics`, `waitlist`, `organizations`, `webhooks`, `conversations`, `knowledgeBase`, `legal`, `posts`, `contacts` — replaces ambiguous `api` key with context-specific naming
- **40+ Namespaces** — Complete namespace routing table maps every namespace to its sub-module file
- **Dedicated i18n SKILL.md** — `.agent/skills/agentnative-i18n/SKILL.md` documents the full i18n architecture, namespace routing table, usage patterns, and how-to guides for AI agents
- **Cookie-Based Locale Detection** — No URL prefix strategy; locale stored in `NEXT_LOCALE` cookie for clean URLs
- **Add-Locale Workflow** — Step-by-step guide in `.agent/workflows/add-locale.md`
- **Feature Flag Gated** — `config.features.i18n` toggle enables or disables the entire system
- **i18n Discrepancy Detection Scripts** — Two automated TypeScript scripts in `/scripts/` proactively detect locale issues: `find-missing-locale-keys.ts` scans the codebase for `useTranslations()`, `getTranslations()`, and `t()` references and cross-checks them against `en.ts` definitions; `find-missing-translations.ts` deep-compares key structures across all 14 sub-modules between `en.ts`, `es.ts`, and `fr.ts` — both output reports to `scripts/reports/`
- **100% Locale Key Parity** — All Spanish and French locale files maintain full structural synchronization with the English source of truth across all 14 sub-modules, verified by automated metrics

### 📧 Universal Email Adapter

- **2 Providers** — Postmark (default) / Resend via `EMAIL_PROVIDER` env var
- **6 React Email Templates** — Welcome, password-reset, subscription-confirmed, payment-receipt, trial-expiring, contact-notification
- **Strict Template Types** — `EmailTemplateType` is a union of 7 specific template names (`"welcome" | "verification" | ...`), not an open `string`
- **i18n Content** — `getEmailContent(locale)` with TypeScript catalogs per locale
- **Batch Processing** — Postmark `sendBatch()` in `lib/email/providers/postmark.ts` chunks to max 500 emails with sequential processing; Resend `sendBatch` includes precise `Promise.allSettled` mapping metrics
- **Postmark Tag Warning** — Warning block in `lib/email/providers/postmark.ts` for operations containing multiple tags (Postmark does not support multiple tags in its payload)
- **XSS-Safe Email Templates** — `escapeHtml()` utility sanitizes user names (`user.fullName`) in HTML email templates for weekly digest, trial-expiring, and subscription-reminder handlers
- **Validated Email Delivery** — `sendEmail` results are checked with `result.value.success` validation before recording stats, preventing "invisible failures" where failed sends are logged as successful
- **Dynamic Pricing in Emails** — Trial-expiring and subscription-reminder handlers dynamically resolve plan names and features from `getPricingTier()` using `user.subscriptionTier ?? getDefaultTierId()` — no hardcoded plan or feature strings

### 📡 Real-Time Broadcast

- **Broadcast Utility** — `lib/realtime/broadcast.ts` for Supabase Realtime messaging
- **Admin Channels** — `admin-support` and `admin-conversations` for live admin updates
- **Chat Sync** — Real-time message delivery between widget and admin panel

### 🤝 Affiliate & Referral System

- **Click Tracking** — `affiliates` table with unique referral codes
- **Conversion Attribution** — `referrals` table linking clicks to signups/purchases
- **Payout Management** — `affiliate_payouts` with status tracking
- **Affiliate Feature Flag** — `config.features.affiliates` toggle disables the entire affiliate system; `isAffiliatesEnabled()` guards dashboard sidebar, super-admin sidebar, `/dashboard/affiliate` and `/super-admin/affiliates` route guards (server-side redirect), `applyForAffiliate()` server action (early exit), and `/api/affiliate/track` API route (404 response)

### 📚 Documentation

- **Nextra V4** — 19 MDX pages at `/docs` from `content/` directory
- **OpenAPI 3.0.3** — Interactive API docs with Scalar UI
- **3 SKILL.md Files** — Authoritative architecture docs for backend, frontend design system, and i18n in `.agent/skills/`
- **14 Agent Workflows** — Step-by-step playbooks in `.agent/workflows/`
- **Docs Feature Flag** — `config.features.docs` toggle disables the `/docs` Nextra pages; `isDocsEnabled()` guards dashboard sidebar link, header/footer navigation links, and `/docs/layout.tsx` (server-side redirect to `/`)
- **API Reference Feature Flag** — `config.features.apiReference` toggle disables the `/docs/api` page; `isApiReferenceEnabled()` guards the API reference page with a client-side `useEffect` redirect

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
- **Onboarding Form Submission** — Multi-stage `/onboarding` flow wraps step contents in `<m.form>` components with primary traversal buttons set to `type="submit"`, enabling Enter key progression through all onboarding steps (Step 1 → Step 2 → ... → Step 5 → Complete) without mouse interaction
- **Dashboard Standalone Actions** — `org-settings-tabs.tsx` org-name configuration field includes an `onKeyDown` handler that triggers save on Enter key press
- **Delete Account Keyboard Support** — Settings delete-account `DialogContent` includes an `onKeyDown` listener that triggers deletion on Enter after the confirmation email is typed; `CornerDownLeft` icon visually indicates keyboard shortcut availability

### ⚡ Performance

- **LazyMotion** — ~85KB bundle reduction for motion features
- **Dynamic Imports** — Recharts and PDF generation load on-demand
- **Server-Only Imports** — `@react-pdf/renderer` stays server-side (~200KB savings)
- **Parallelized DB Queries** — `Promise.all` for independent queries
- **Bulk Email Digest** — 3 bulk queries + O(1) map lookups via `inArray` + `groupBy` (no per-user queries)
- **Batch Usage Reset** — `reset-usage.ts` uses batch `inArray` operations (no per-user updates)
- **Postmark Batch Chunking** — `sendBatch()` auto-chunks at 500 emails with sequential processing
- **Module-Scoped Supabase Client** — `lib/billing/usage.ts` caches the Service Role client at module scope (`_supabaseClient`), reducing I/O friction on metered credit deduction operations
- **Code Splitting** — Per-route splitting via App Router
- **Environment-Aware Logger** — `lib/system/logger.ts` suppresses `log.debug()` in production, eliminating synchronous `console.log` I/O from all 5 payment webhook handlers and `db-sync.ts`
- **3-Tier Database Indexing** — Partial index for RLS admin checks (`profiles.id WHERE role = 'super-admin'`), 20 composite indexes for user feeds/admin queues/analytics, and single-column indexes for low-cardinality filters
- **RLS Admin Check Optimization** — Partial index on `profiles(id) WHERE role = 'super-admin'` eliminates sequential scans across 15+ table policies
- **Composite Index Coverage** — `activity_logs`, `api_usage_logs`, `invoices`, `ai_conversations`, `support_tickets`, `webhook_logs`, `org_members`, `org_invitations`, and `referrals` use composite indexes matching Drizzle schema definitions
- **Zero-Redundancy Index Policy** — Single-column indexes covered by composite leading columns are removed; index definitions sync between Drizzle schema and `supabase/schema.sql`
- **React Compiler Stability** — `updateStep` in the onboarding flow is wrapped in `useCallback` with explicit dependency arrays, ensuring deterministic function references; `CSRFContext` state is defensively memoized to prevent contextual render cascades; checkbox groups use `onCheckedChange` with `e.stopPropagation()` to eliminate state conflict loops
- **Dynamic App Name References** — Hardcoded app name strings in the onboarding flow are replaced with `config.app.shortName` for consistent branding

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

- **Unit Test Suite (Vitest)** — 43 test files, 466 tests, all passing; real application code with external dependencies mocked at module boundaries
- **Test Coverage** — Utilities (IP spoofing, env helpers, currency formatting, PII exclusion, SEO metadata), services (error handler, payment health, QStash verification, analytics validation), API (OpenAPI spec validation), validation schemas (project CRUD, admin schemas), and actions (auth, billing, MFA, passkeys)
- **Analytics Test Suite** — 19 dedicated unit tests in `tests/unit/services/analytics.test.ts` covering token validation, SSR guards, PII protection, and provider initialization
- **E2E Tests (Playwright)** — 6 test files covering auth, admin, billing, checkout, org invites, and account deletion; `requiresAuth()` env guard; local dev server targeting
- **Type-Safe Env Mocking** — `vi.stubEnv()` prevents cross-test pollution; `vi.resetModules()` avoided in favor of wrapper functions
- **Key Mocking Principle** — _"Mock boundaries, test real code"_ — external dependencies (`db`, `supabase`, `payments`) are mocked; the function under test runs real logic. See [BACKEND.md](docs/BACKEND.md) for detailed mocking patterns

### 🔧 Infrastructure

- **WebAuthn Cleanup Scheduling** — `lib/qstash/handlers/cleanup-webauthn.ts` (6th QStash handler) and `lib/trigger/handlers/cleanup-webauthn.ts` call `cleanup_expired_webauthn_challenges()` on an hourly schedule (`0 * * * *`)
- **Blog Schema** — `blog_categories` and `posts` tables in `supabase/schema.sql` with full RLS policies (admin CRUD + authenticated/public read)
- **CI Build Gating** — `.github/workflows/ci.yml` requires `quality` job (lint + type-check) to pass before builds run; `unit-tests` stays parallel for speed
- **CI Placeholder Documentation** — `.github/workflows/ci.yml` documents that environment variables are non-functional placeholders for Next.js build compilation
- **Trigger.dev Env Var** — `trigger.config.ts` uses `TRIGGER_PROJECT_ID` env var
- **Type Package Hygiene** — `@types/canvas-confetti` is in `devDependencies` (not `dependencies`)
- **Gitignore Coverage** — `.env.production`, `.env.staging`, `.env*.local` are excluded from version control
- **QStash Import Isolation** — All 6 QStash handlers import `TaskPayload` definitions from `lib/qstash/` (not from `app/api/` boundary), preventing import layer violations
- **OpenAPI Security Metadata** — `/health` routes include explicit `security: []` array in OpenAPI spec indicating zero-auth requirements; endpoint descriptions dynamically reflect "Development server" or "Production server" based on `NODE_ENV`
- **oRPC Standardized Errors** — All oRPC user routes use `ORPCError` with correct HTTP status codes (`NOT_FOUND`, `INTERNAL_SERVER_ERROR`) and i18n messaging instead of raw `throw new Error()`; `Common.serverErrors` namespace for consistent error resolution
- **oRPC Dynamic Client Origin** — `lib/rpc/client.ts` derives the RPC base URL from `config.app.url` instead of hardcoded `http://localhost:3000`
- **oRPC Lazy i18n Loading** — `lib/rpc/routers/billing.ts` defers `getTranslations()` until after `isCreditsEnabled()` early-return check, avoiding unnecessary i18n overhead on disabled features
- **Blog Import Consolidation** — `lib/blog/index.ts` imports from the barrel `@/lib/db` instead of the internal `@/lib/db/drizzle` path, maintaining standardized database access patterns
- **Comprehensive `lib/` Audit** — Deep audit across 42 files in 20+ `lib/` subdirectories with 22 fixes applied covering security (CSRF, TOCTOU, GDPR), performance (client caching, fire-and-forget), correctness (IPv6, currency, webhook counting), and standards compliance (oRPC, import paths)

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
