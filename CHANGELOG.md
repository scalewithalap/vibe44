# 📋 Changelog

> All notable changes documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: [SemVer](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 22nd April, 2026

### 🎨 Design System — "Glassmorphism 2.0"

- **Crystal Card Surfaces** — `bg-white/50 backdrop-blur-2xl border-white/10` with iridescent shine overlays
- **Tri-Font Typography** — Space Grotesk (headings) + DM Sans (body) + Fragment Mono (data)
- **OKLCH Color System** — Perceptually uniform tokens for consistent rendering
- **Touch-First Ergonomics** — Strict minimum 44px tap targets (`min-h-[44px] min-w-[44px]`) mapped across all interactive elements
- **Fluid Layout Architecture** — Seamless scaling padding/margins (`p-4` to `p-6`), dynamic typography headers (`text-3xl` to `text-5xl`), and automatic Bento Grid column collapse (`grid-cols-1` on `< 768px`)
- **Standardized Container Padding** — All marketing/landing page sections use `container mx-auto px-4 md:px-8 max-w-7xl` on the inner wrapper for pixel-perfect left/right alignment across Hero, Features, Problems, ROI Calculator, Pricing, Digital Products, Testimonials, Comparison, FAQ, and Developer Experience sections
- **Mobile-First Content Alignment** — Split-layout text sections (Problems, Hero, DX) center headings and descriptions on mobile (`text-center items-center`) and left-align on desktop (`lg:text-left lg:items-start`)
- **Dynamic Theme-Aware Logos** — Header, Footer, and Sidebar conditionally render `logo.png` (light) / `logo-light.png` (dark) via `dark:hidden` / `hidden dark:block` classes
- **Dark Mode Deep Audit** — Systematic pass across all landing page surfaces: header pills (`dark:bg-white/5`), terminal badges (`dark:border-white/5`), floating inputs (`dark:bg-white/5`), comparison tables, testimonial cards, ROI calculator controls, and footer CTA gradients
- **iOS Safe Area Integration** — Comprehensive `env(safe-area-inset-bottom)` and `min-h-screen-dvh` handling to prevent browser chrome collisions and overlapping sticky overlays
- **Bento Grid Layouts** — 8-column responsive grid for high information density
- **GlowCard Component** — Animated shine, mesh gradients, colored glow effects
- **Spring Animations** — `motion/react` with `stiffness: 50`, staggered fade-ins via LazyMotion
- **Floating Label Inputs** — Premium animated labels on all forms (auth, checkout, contact, onboarding, settings, projects, org, tickets, admin)
- **Emoji Loader** — Spinning `⏳` replaces spinner icons across all interaction points
- **Affiliate Card** — Bento Grid with `lucide-react` icons, `backdrop-blur-3xl`, iridescent shines, staggered springs, `rounded-4xl` panels
- **Sidebar Polish** — Admin/Dashboard buttons match `NavMain` styling; Rocket icon centered when collapsed; invite card hides for admins
- **Sidebar Hydration Safety** — Resolve Radix `useId` mismatches in tooltips/collapsible primitives (`sidebar-main-nav.tsx`, `sidebar-user-nav.tsx`)
- **Server-Driven Feature Stripping** — Disable features remove from virtual DOM via `if (!is[Feature]Enabled()) return null` — no hidden DOM, no bundle bloat
- **Search Icon Alignment** — Vertically centered across all searchbar instances
- **Input Typography** — Global CSS: `font-heading` + `-tracking-[0.3px]` + `font-medium` on inputs/selects; `[type="file"]` inherits button tracking
- **Collapsible Nested Navigation** — Primary navigation items (e.g., "Home") expand into sub-link dropdowns with animated chevrons on both desktop (hover) and mobile (tap), using `motion/react` for smooth height and opacity transitions
- **Mobile Footer Ergonomics** — Brand column (logo, tagline, social links) centers horizontally on mobile; link sections use `grid-cols-2` for compact dual-column layouts; legal links wrap into a tight `flex-wrap` row
- **Localized Newsletter Forms** — Footer email placeholders and "Subscribe" button text use `next-intl` translation keys (`tCommon("emailPlaceholder")`, `tCommon("subscribe")`) across all 3 locales (en, es, fr)
- **Mobile Overlay Scroll Safety** — Navigation overlays apply `max-h-[calc(100vh-6rem)]` + `overflow-y-auto` with a `custom-scrollbar` class to prevent content cutoff on short devices; header CTAs gracefully hide when the mobile menu is open
- **Sidebar Hover Isolation** — Scoped `group/name` namespaces (`group/text`, `group/theme`) prevent parent container hover states from triggering child component animations in `LocaleSwitcher` and `ThemeToggle`
- **Collapsed Sidebar Branding** — Theme-aware compact icons (`sidebar-icon.png` / `sidebar-icon-light.png`) replace the full logo when sidebar enters `collapsible=icon` mode; pixel-perfect icon centering via symmetric flex context
- **Adaptive Sidebar Visibility** — `LocaleSwitcher` hides via `group-data-[collapsible=icon]:hidden` in collapsed sidebar to maintain aesthetic density
- **Next.js Image Compliance** — Enforce explicit `style={{ width: "auto", height: "auto" }}` on all `next/image` instances (Header, Footer, Sidebar, Hero) to resolve aspect ratio and layout shift warnings

### 🔐 Authentication & Authorization

- **Supabase Auth** — Email/password, magic links, OAuth (Google, GitHub, Discord, Apple, Twitter+)
- **RLS** — Policies on all 30 tables for data isolation
- **Platform Super-Admin** — `role = 'super-admin'` in `profiles` (distinct from org `admin`)
- **Organization RBAC** — Owner, Admin, Member roles
- **PKCE Password Reset** — Server-side code exchange via `/auth/callback`
- **Split-Screen Auth UI** — 50/50 layout with `AuthBranding` + testimonial carousel
- **Passkeys / WebAuthn** — Passwordless login via platform authenticators and security keys
- **MFA (TOTP)** — QR code enrollment; browser-client `mfa.challengeAndVerify()` for session integrity; stale factors auto-cleaned
- **MFA AAL Enforcement** — Middleware block `/dashboard` until TOTP verification
- **Supabase Key Architecture** — `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (client) + `SUPABASE_SECRET_KEY` (server) — independent rotation
- **Email Verification** — `/verified` page with `signOut()` + redirect to `/login`; GlowCard (emerald) + spring animations
- **Signup Validation** — Real-time password match feedback, auto error cleanup, duplicate email detection via `identities` array
- **Client-Side MFA** — Browser Supabase client runs `getAuthenticatorAssuranceLevel` + `listFactors` after signin — no stale-cookie issues
- **AAL-Aware Middleware** — `proxy.ts` blocks `/dashboard` until TOTP complete; applies across all auth vectors (email, OAuth, magic link, passkeys)
- **Universal MFA Enforcement** — Edge middleware queries AAL for all authenticated users; redirects to `/login?mfa=pending` if `aal2` required — eliminates OAuth/magic-link/passkey bypass
- **Passkey AAL Check** — `handlePasskeyLogin()` checks AAL after `verifyOtp()`; mounts `MfaChallenge` inline if `aal2` needed — no redirect flash
- **API Password Reset** — `/api/auth/reset-password` escalates to Service Role for MFA users; recovery sessions destroyed on success/failure
- **Hard Navigation After Login** — `window.location.href` replaces `router.push()` — ensures middleware runs with fresh auth cookies
- **Avatar Initials** — Two-letter fallback from full name ("Agent Native" → "AN")
- **Avatar Sync** — `profiles.avatarUrl` is primary source; OAuth metadata fallback only without profile record
- **Avatar Upload State** — Spinner with "Uploading..." during processing; `undefined` (not empty string) prevents React warnings
- **Auth Branding** — Synchronize carousel/text widths; no overflow scrollbars; remove redundant "Remember Me" (Supabase uses persistent sessions)
- **Magic Link Enter Key** — Empty password triggers Magic Link submission
- **Auth Callback Degradation** — Parses `error`, `error_code`, `error_description` from URL; displays localized toasts instead of raw errors
- **Error Toast Duration** — Auth failure toasts display 5 seconds minimum
- **Waitlist Auth Toast** — Non-waitlisted OAuth/magic-link users get descriptive access messages
- **Sidebar i18n Context** — `AppSidebar` resolves `NextIntlClientProvider` correctly
- **Avatar Upload RLS Resolution** — Use `service_role` client for storage operations in `api/user/avatar` to bypass RLS `403` violations while maintaining session-based identity validation

### 💳 Universal Payment Adapter

- **Billing Components** — Comprehensive checkout, subscription management, and portal UI
- **Digital Product Downloads** — Added backend processing for one-time digital purchases
- **Token-Based Fulfillment** — Secure signed download links for digital products
- **Invoices PDF Service** — Dynamically generate, store, and serve PDF invoices
- **Strategy Pattern** — `getPaymentProvider()` factory reads `PAYMENT_PROVIDER` env var
- **5 Providers** — Stripe, Polar, Lemon Squeezy, Dodo, Creem
- **Billing Models** — Subscriptions (monthly/yearly), one-time/lifetime, usage-based credits
- **Webhook Header Passthrough** — `handleProviderWebhook()` builds flat `Record<string, string>` for HMAC verification
- **Entity-Only Idempotency** — Entity-ID-only keys; event type prefixes excluded to deduplicate `order.created` + `order.paid`
- **Webhook Idempotency** — `webhook_logs` + `isWebhookEventProcessed()` + `logWebhookEventStart()`
- **Invoice Linkage** — All 5 providers pass `providerInvoiceId` to `createInvoice()`
- **Cross-Provider Invoices** — All 5 providers create records for subscriptions and one-time purchases
- **Credits** — `deduct_credits()` with `FOR UPDATE` row locking
- **Guest Checkout** — Unauthenticated purchases with post-payment account linking
- **Graceful Cancellation** — All 5 providers default to cancel-at-period-end; immediate cancellation for account deletion only
- **Subscription Cancellation** — AlertDialog, "Canceling" badge, period-end banner
- **Thank-You Page** — Glassmorphism success with deferred confetti (SSR-safe) and guest password-reset banner
- **Seat-Based Billing** — Per-seat pricing ($10/seat/mo default); `isSeatsEnabled()` auto-returns `false` when orgs disabled
- **Quantity Passthrough** — All providers pass `quantity` to `syncSubscription()`, auto-calling `updateOrgSeatCount()`
- **Shared Tier Mapping** — `mapProductNameToTier()` resolves product names; "agency"/"enterprise" → `pro` tier
- **Independent Billing** — Credits and seats independently toggleable; `isCreditsEnabled()` / `isSeatsEnabled()` runtime guards
- **Feature Gates** — 16 centralized `is[Feature]Enabled()` helpers in `lib/config/app.ts`
- **Checkout Pipeline Security** — Rejects disabled revenue models via centralized helpers
- **Billing Rate Limiting** — `checkRateLimit()` on checkout, cancel, portal routes
- **Subscription Lookup** — Queries by `providerSubscriptionId` (not internal UUID)
- **Data Minimization** — Explicit column selection; success URLs exclude internal `userId`
- **Pagination Safety** — `listUsers({ perPage: 1000 })` avoids Supabase 50-user default
- **Creem HMAC** — `crypto.timingSafeEqual`; 5 lifecycle events → `syncSubscriptionToDb`; `resolveProductIdToTier()` falls back to `"free"`; dynamic currency
- **Creem Customer Persistence** — `getOrCreateCustomer()` checks DB before API; persists new IDs
- **Dodo Safety Guard** — `if (userId)` check prevents orphaned records; singleton SDK client
- **Dodo Immediate Cancel** — `immediate` parameter for instant cancellation
- **Support Ticket System** — Comprehensive help desk with `support_tickets` and `ticket_replies` schema; server actions for status transitions (`open`, `in-progress`, `resolved`, `closed`); localized UI for both users and admins; Zod-validated reply forms; admin dashboard filtering and assignment
- **Dodo Customer Persistence** — DB-persisted customer IDs reduce API lookups
- **Polar Event Routing** — `mapPolarEventType()` handles `checkout.updated`, `order.created`, `order.paid`
- **Sentry Integration** — `captureError()` replaces `console.error` across all providers
- **Config Toggle Compliance** — `isOrganizationsEnabled()` wrapper instead of direct boolean

### 🧠 AI & Intelligence

- **Universal Voice Adapter** — Abstracted TTS and STT with ElevenLabs and Murf AI providers
- **Universal AI Provider Adapter** — `getAIProvider()` factory reads `AI_PROVIDER` env var; ships with 4 providers: Gemini (`@google/genai` v1.43.0), OpenAI (`openai` v6.27.0), Anthropic (`@anthropic-ai/sdk` v0.78.0), DeepSeek (via OpenAI SDK, zero additional dependencies)
- **100+ Language Chat** — AI Support Agent detects input language, responds in kind
- **Intent Classification** — `getAIProvider().classifyIntent()` detects escalation, confirmation, priority in any language across all 4 providers
- **Structured Output** — `getAIProvider().generateStructuredOutput()` produces typed JSON for legal doc generation across all 4 providers
- **Streaming Chat** — `getAIProvider().streamChat()` provides SSE responses across all 4 providers
- **Embedding Provider** — `getEmbeddingProvider()` factory; `gemini-embedding-2-preview` (3072 dimensions); Anthropic and DeepSeek require explicit `EMBEDDING_PROVIDER` fallback
- **DeepSeek Models** — `deepseek-chat` (V3.2 standard) and `deepseek-reasoner` (V3.2 advanced reasoning)
- **Centralized Title** — `DEFAULT_CONVERSATION_TITLE` constant for i18n readiness
- **Feature Gate** — `isAIEnabled()` checks all 4 provider API keys
- **RAG Pipeline** — `gemini-embedding-2-preview` + pgvector (3072 dimensions)
- **Knowledge Base** — Admin-managed docs with vector embeddings
- **ElevenLabs Voice** — TTS (`eleven_multilingual_v2`, 29+ languages) + STT (`scribe_v2`, diarization, event tagging) + Web Audio API
- **STT API Route** — `POST /api/support/voice/stt` with file validation (25MB, 6 formats), optional diarization and event tagging
- **Lazy Conversations** — DB record on first message, not widget open
- **Guest Voice** — No auth required

### 🎫 Support System

- **AI Chat Widget** — 24/7 automated support on every page with guest access
- **Lazy-Loaded Widget** — `next/dynamic` (`ssr: false`) defers ~38KB+ from initial bundle
- **Supabase Realtime** — Live sync between user widget and admin panel
- **Ticket System** — Full CRUD with status, priority, category, admin assignment
- **Human Escalation** — AI-to-ticket with conversation context; multilingual intent detection
- **Message Deduplication** — Client-side + event ID tracking
- **Feature Flag** — `isSupportTicketsEnabled()` guards sidebar, routes, actions, API
- **Sidebar Group Collapse** — "Help & Support" hides when both `supportTickets` and `docs` disabled

### 💻 Dashboard & Analytics

- **Dashboard Analytics** — Integrate Recharts for revenue and activity insights
- **Overview Dashboard** — KPI metric cards, revenue area charts, activity bar charts
- **Dynamic Chart Loading** — `next/dynamic` for Recharts (~100-150KB savings)
- **Real-Time Sync** — Supabase Realtime subscriptions
- **Recharts Hydration Stabilization** — Standardize `ResponsiveContainer` with `minWidth={0}` and `minHeight={0}` plus `mounted` state guards to eliminate SSR dimension mismatch warnings

### 📊 Universal Analytics Adapter

- **9 Providers** — DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric
- **Zero-Code Switching** — `NEXT_EXTERNAL_ANALYTICS_PROVIDER` env var
- **10 Event Helpers** — `trackSignup()`, `trackPurchase()`, `trackPageView()`, etc.
- **Modern Module Loading** — Factory pattern with async `import()` for tree-shaking
- **NPM SDK Integration** — PostHog/Mixpanel use NPM packages, not CDN scripts — eliminates XSS surface
- **Token Validation** — Regex format checks before initialization prevent script injection
- **Host URL Validation** — PostHog/Umami validated for `https:` before DOM injection
- **Auto-Track No-Ops** — Plausible, Pirsch, DataFast `trackPageView()` are no-ops (auto-track via scripts)
- **GA4-Only Regex** — Rejects legacy `UA-` IDs, accepts `G-` only
- **SSR Safety** — `SSR_NOOP_ADAPTER` prevents client analytics on server
- **PII Protection** — `trackSignup()` excludes email for GDPR/CCPA
- **Umami V2 API** — `identify()` passes merged `{ id, ...traits }` object
- **Promise Guards** — Vemetric async calls include `.catch()` handlers
- **Secure Queries** — `getRecentApiLogs()` excludes `ipAddress`, `userAgent`, `errorMessage` from frontend
- **Complete Auth Types** — `trackSignup`/`trackLogin` unions include `discord`, `apple`, `twitter`, `passkey`
- **19 Unit Tests** — Covers validation, SSR guards, PII protection

### 🏢 Organizations (Multi-Tenancy)

- **Multi-Org Support** — Users belong to multiple orgs
- **Team Management** — Invite, manage, remove members with roles
- **Org Switcher** — Sidebar dropdown for context switching
- **Email Invitations** — Unique tokens with expiry and status tracking
- **Feature Flag** — `isOrganizationsEnabled()` guards server actions, API routes, sidebar, pages

### 📁 Project Management

- **Feature Flag** — `isProjectsEnabled()` toggle for entire project system
- **Guard Architecture** — Server actions, API routes, sidebar, pages all gated
- **Tier-Based Limits** — Free: 3, Starter: 10, Pro: unlimited; enforced at creation
- **Independence** — Projects and Orgs fully decoupled — disabling one has zero effect on the other

### 🛡️ Admin Panel (Super Admin)

- **16 Modules** — Users, Organizations, Analytics, Affiliates, Blog, Blog Categories, Contacts, Conversations, Knowledge Base, Legal, Newsletter, Security, System Health, Support Tickets, Waitlist, and Webhooks.
- **Dynamic Sidebar** — `filteredAdminItems` respects feature flags; disabled modules stripped entirely
- **Iconography** — High-fidelity `lucide-react` icons per module
- **User Impersonation** — Cookie-based with 1-hour auto-expiry and audit trail
- **Effective User ID** — `getEffectiveUserId()` for read context-switching; writes remain on super-admin's ID
- **Impersonation Safeguards** — Delete Account hidden, auth provider hidden, admin link role-aware
- **Route Protection** — `proxy.ts` uses `SUPABASE_SECRET_KEY` (bypasses RLS) for `super-admin` verification
- **Org Role Hierarchy** — `enrichUsersWithOrgRoles` calculates Owner > Admin > Member; color-coded badges
- **User Deletion** — `auth.admin.deleteUser()` purges Auth + `profiles`; UI confirmation prevents accidents
- **Super-Admin Shielding** — Impersonate/Delete actions hidden for `super-admin` targets

### 🔒 Security

> Audit: [SECURITY_AUDIT.md](docs/security/SECURITY_AUDIT.md) (33 findings, all resolved) · [THREAT_MODEL.md](docs/security/THREAT_MODEL.md) (STRIDE)

- **CSRF** — Double-submit cookie; future-timestamp guard; 1-hour token expiry enforcement; `CSRFProvider` auto-injects `X-CSRF-Token`; guest checkout uses `X-Requested-With`; middleware appends CSRF cookies to cloned headers; `httpOnly: true` cookie; `generateCSRFToken()` for SSR delivery
- **XSS Protection** — `lib/security/xss.ts` input sanitization + per-request CSP nonces
- **CSP** — Nonce-based via `proxy.ts` with `'strict-dynamic'`; `'unsafe-eval'` in dev only
- **HSTS** — 2-year `max-age`, `includeSubDomains`, `preload`
- **Rate Limiting** — Upstash Redis, tier-based limits, circuit breaker (auto IP ban), `x-real-ip` preference; graceful degradation (tier-based fails open, edge fails closed when Redis unavailable)
- **Webhook Verification** — HMAC-SHA256 per provider; Creem uses `timingSafeEqual`; idempotency via `webhook_logs`
- **Input Validation** — Zod factory functions with i18n errors; UUID validation on all routes; `z.enum()` for query params
- **RLS** — 30 tables; `profiles` UPDATE locks billing columns; `invoices` INSERT = `service_role` + `amount > 0` CHECK; `post-images` scoped per user; `auth_events` append-only
- **Data Minimization** — Explicit column selection on all user-facing queries
- **Error Sanitization** — Generic/translated errors; no `error.message` exposure; PII redacted in QStash logs
- **Pagination** — Cursor-based (max 100) on projects, orgs, affiliates, waitlist; offset (max 200) on invoices; knowledge base capped at 100
- **Caching** — `cachedQuery()` with `CACHE_TAGS` and tiered `CACHE_TTL`; tag-based invalidation
- **Centralized Auth** — `verifyAdmin()` + `requireUser()` / `getUser()` from `lib/auth/server`
- **Legal Atomicity** — `db.transaction()` wraps read-unpublish-insert to prevent TOCTOU races
- **Storage Cleanup** — `createServiceRoleClient()` bypasses RLS for avatar cleanup during account deletion
- **Upload Auth** — `Bearer` token in `XMLHttpRequest` for presigned URL RLS validation
- **GDPR IP Anonymization** — SHA-256 hashing before affiliate click storage
- **IPv6 Validation** — Structural validator accepts `::1`, `2001:db8::1`; rejects bare hex and SQLi payloads
- **Currency Formatting** — `-$500` not `$-500` via `Math.abs()` mapping
- **Activity Logging** — `logActivity()` with 36 typed `ActivityAction` strings
- **Environment Logger** — `log.debug()` no-op in production; all providers use `lib/system/logger.ts`
- **Upload Security** — 50MB server-side ceiling; generic error messages
- **Sentry PII Opt-In** — `sendDefaultPii` gated behind env vars — GDPR-safe by default
- **Guest Checkout Atomicity** — Orphaned auth users are cleaned if checkout fails after user creation
- **Profile Resilience** — `user_metadata` fallback; JSONB `goals`; `referrerPolicy="no-referrer"` on avatars
- **ESLint** — `react-hooks/exhaustive-deps` set to `"warn"` for stale closure detection
- **Dependency Mitigation** — `minimatch`, `next-mdx-remote`, `rollup`, `serialize-javascript` vulnerabilities are resolved
- **Analytics XSS Prevention** — All 9 provider tokens validated before DOM injection; NPM SDKs, not CDN scripts
- **Analytics PII** — `trackSignup()` excludes email; `getRecentApiLogs()` excludes PII from frontend
- **QStash Stream Protection** — `req.clone()` before body consumption
- **Synchronous Service Role** — `createServiceRoleClient()` prevents session injection
- **Resilient Drizzle** — `Proxy` for lazy connection; no module-level crashes when `DATABASE_URL` missing
- **Browser Client Validation** — Runtime guards on `SUPABASE_URL` and `PUBLISHABLE_KEY`
- **Fire-and-Forget** — `trackApiKeyUsage()` runs as `void`, not `await`
- **Health Check Coverage** — `checkPaymentProvider()` includes Dodo and Creem env mappings

#### 🛡️ OWASP Top 10 (2025) — Full Compliance

- ✅ **A01 — Broken Access Control** — `lib/security/ssrf.ts` blocks private IPs, cloud metadata, non-HTTP schemes, numeric obfuscation; 25+ unit tests
- ✅ **A02 — Security Misconfiguration** — Build-time env validation; 9 HTTP header tests (CSP, HSTS, X-Frame-Options)
- ✅ **A03 — Supply Chain** — `npm audit --audit-level=high` in CI; CycloneDX SBOM; Dependabot; `.npmrc` audit config
- ✅ **A04 — Cryptographic Failures** — `lib/security/crypto.ts` replaces all `Math.random()` in server code; 12-secret key rotation
- ✅ **A05 — SSRF** — LLM prompt injection audit; SSRF defense-in-depth via `ssrf.ts`
- ✅ **A06 — Insecure Design** — STRIDE threat model with 6 abuse case scenarios
- ✅ **A07 — Auth Failures** — Password strength meter; universal MFA across all auth vectors
- ✅ **A08 — Data Integrity** — SRI hashes on CDN scripts; 11 `JSON.parse()` calls verified safe
- ✅ **A09 — Logging & Alerting** — `auth_events` append-only; `logAuthEvent()` + brute-force detection; Security Dashboard
- ✅ **A10 — Exceptional Conditions** — Fail-closed MFA, fail-open/fail-closed rate limiter degradation, payment timeouts, graceful shutdown

### 🏗️ Codebase Modularization

- **Schema Split** — Monolithic `schema.ts` (1772 lines) → 14 domain files under `lib/db/schema/` with barrel re-export
- **Config Split** — `config.ts` (652 lines) → `pricing.ts`, `app.ts`, `environment.ts` with barrel re-export
- **Circular Deps** — `users.ts ↔ affiliates.ts` FK constraints managed via migrations + `_relations.ts`

### 📰 Newsletter System

- **Independent Subscription Domain** — `newsletter_subscribers` table decoupled from waitlist and auth layers for maximum conversion potential
- **Public Subscription API** — `subscribeToNewsletter` server action with IP-based rate limiting and Zod input sanitization
- **Idempotent Signup** — Duplicate email submissions return success without creating duplicate records
- **Source Tracking** — `source` column tracks subscription origin (e.g., `website`, `landing_page`, `footer`)
- **Super-Admin Management** — Dedicated `/super-admin/newsletter` interface with `NewsletterTable` for CRUD operations and subscriber oversight
- **Client-Side Integration** — Brand-consistent `NewsletterForm` with `motion/react` success/error states and `next-intl` label resolution

### 🔧 Server Action Architecture

- **`ActionResult` type** — Single canonical response type for all 27 server action files
- **Centralized Auth** — `requireUser()` / `getUser()` + `verifyAdmin()` across all actions
- **Error Handler** — `handleActionError()` for consistent `{ success, error }` responses
- **Activity Logging** — `logActivity()` with 36 typed `ActivityAction` strings
- **Cursor Pagination** — `{ data, nextCursor, hasMore }` on projects, orgs, affiliates, waitlist
- **Caching** — `unstable_cache` on `getOverviewMetrics()` (60s per user)
- **Export Compliance** — `"use server"` files export only async functions

### 🔍 SEO

- **`generatePageMetadata()`** — Centralized for 25+ pages; keywords from `config.app.seo.keywords`
- **JSON-LD** — Organization, WebSite, Product, FAQ schemas
- **Auto-Generated** — `sitemap.ts`, `robots.ts`, OpenGraph, Twitter cards

### 🌐 i18n

- **3 Languages** — EN, ES, FR via `next-intl`
- **Full Coverage** — Marketing, auth, dashboard, admin, sidebar, email, onboarding
- **14 Sub-Modules** — `locales/frontend/` split into domain-specific files
- **40+ Namespaces** — Complete routing table maps every namespace to sub-module
- **Admin Nav Keys** — Localized strings for all admin modules across 3 locales
- **Dedicated SKILL.md** — Full i18n architecture doc for AI agents
- **Cookie-Based** — `NEXT_LOCALE` cookie, no URL prefix
- **Global Translation Values** — `company` and `app_name` variables injected via `i18n.ts` request config using `next-intl` v4's `getRequestConfig()` pattern — available in all server and client components without per-component prop drilling
- **Add-Locale Workflow** — `.agents/workflows/add-locale.md`
- **Feature Flag** — `config.features.i18n` toggle
- **Discrepancy Detection** — `find-missing-locale-keys.ts` + `find-missing-translations.ts` with reports
- **100% Key Parity** — ES/FR maintain full structural sync with EN, verified by automation

### 📧 Universal Email Adapter

- **4 Providers** — SendGrid (`@sendgrid/mail` v8.1.6, default), Resend (`resend` v6.8.0), Postmark (native `fetch`), Brevo (`@getbrevo/brevo` v4.0.1) via `EMAIL_PROVIDER` env var
- **Automatic Fallback** — Sequential fallback order: SendGrid → Resend → Postmark → Brevo
- **13 Templates** — Welcome, Password Reset, Receipt, Trial Expiring, Purchase Confirmation, Waitlist Approved, Onboarding Day 3, Org Joined, Credits Low, Payment Failed, Weekly Digest, and more.
- **Strict Types** — `EmailTemplateType` union of template names
- **i18n Content** — `getEmailContent(locale)` with per-locale catalogs
- **Provider-Specific Batch Limits** — SendGrid: 1000/batch (native parallel), Resend: 100/batch (auto-chunked), Postmark: 500/batch (auto-chunked), Brevo: sequential via `Promise.allSettled`
- **XSS-Safe** — `escapeHtml()` sanitizes user names in HTML templates
- **Validated Delivery** — `result.value.success` checked before recording stats
- **Dynamic Pricing** — Trial/subscription handlers resolve plans from `getPricingTier()` — zero hardcoded strings

### 📡 Real-Time

- **Broadcast Utility** — `lib/realtime/broadcast.ts` for Supabase Realtime
- **Admin Channels** — `admin-support` + `admin-conversations`
- **Chat Sync** — Live message delivery widget ↔ admin

### 🤝 Affiliate & Referral

- **Affiliate Application** — Bento Grid UI for affiliate onboarding and metrics
- **Click Tracking** — `affiliates` table with unique codes
- **Conversion Attribution** — `referrals` links clicks to signups/purchases
- **Payout Management** — `affiliate_payouts` with status tracking
- **Feature Flag** — `isAffiliatesEnabled()` guards sidebar, routes, actions, API

### 📚 Documentation

- **Fumadocs** — `fumadocs-ui`, `fumadocs-core`, `fumadocs-mdx` power the docs engine; content in `content/docs/`; sidebar via `meta.json`; search via `createFromSource()` API route; OKLCH-themed CSS variables; `postinstall: fumadocs-mdx` auto-generates `.source` virtual modules
- **OpenAPI 3.0.3** — Interactive API docs with Scalar UI
- **3 SKILL.md** — Backend, frontend, i18n architecture bibles
- **16 Workflows** — Step-by-step playbooks in `.agents/workflows/` including `add-ai-provider.md` and `add-email-provider.md`
- **Workflow Frontmatter** — All workflows include `name`, `description`, and `argument-hint` per Agent Skills open standard
- **Destructive Workflow Safety** — `disable-model-invocation: true` on deploy, database-migration, remove-mock-data, remove-org-feature — prevents accidental agent auto-invocation
- **System Prompt** — `.agents/rules/system-prompt.md` with `description` frontmatter, CTO-level role definition, progressive disclosure skill pointers, `<investigate_before_answering>` XML-tagged anti-hallucination rules, and mandatory verification section (`tsc --noEmit`, test suite, build check)
- **Feature Flags** — `isDocsEnabled()` and `isApiReferenceEnabled()` guard routes
- **CLI Setup Wizard** — `setup-wizard` (`packages/setup-wizard/`); interactive 10-question terminal setup powered by `@clack/prompts` v0.10.1, `picocolors` v1.1.1, `commander` v14.0.3; generates `.env.local` and `.env.local.example` with auto-generated `CSRF_SECRET`, `NEXT_AUTH_SECRET`, and `DATABASE_URL` placeholders; auto-installs `supabase@latest` as a devDependency before `db push`; supports `--yes` and `--skip-install` flags for CI; runs in-place (no `cd` required); Universal Voice Adapter integration (ElevenLabs/Murf AI); TypeScript 6+ strict, `tsup` ESM bundle, 16 Vitest unit tests

### 📢 Marketing Pages

- **Hero** — Animated mockups, gradient backgrounds, CTAs
- **Hero Theme-Awareness** — Implement dynamic dashboard mockup switching based on `resolvedTheme` (`dashboard-mockup-light.png` / `dashboard-mockup.png`) with hydration guards to prevent visual flickering
- **Bento Grid** — Interactive hover states
- **Pricing** — Annual/monthly toggle with savings badge
- **Testimonials** — Marquee animation from `lib/testimonials.ts`
- **FAQ** — Expandable accordion
- **System Status** — Public health check
- **Contact Form** — Server action + Zod validation
- **Waitlist** — Pre-launch email capture

### ♿ Accessibility

- **Global Enter Key** — `AlertDialogContent`/`DialogContent` wrappers include `onKeyDown` for keyboard-only operation
- **`CornerDownLeft` Indicator** — Visual keyboard shortcut cue on all action buttons
- **Onboarding Enter Key** — `<m.form>` components with `type="submit"` buttons enable Step 1 → Complete via Enter
- **Org Settings Enter Key** — `onKeyDown` handler triggers save on Enter
- **Delete Account Enter Key** — `onKeyDown` triggers after confirmation email typed

### ⚡ Performance

- **LazyMotion** — ~85KB bundle reduction
- **Dynamic Imports** — Recharts, PDF generation on-demand
- **Server-Only** — `@react-pdf/renderer` stays server-side (~200KB savings)
- **Parallel Queries** — `Promise.all` for independent DB queries
- **Concurrent MFA Unenrollment** — `Promise.allSettled()` for batch factor cleanup instead of sequential loop
- **Concurrent Lemon Squeezy Fetches** — `Promise.all` for subscription data, resolving N+1 API bottleneck
- **O(1) Pricing Lookups** — Lazily-initialized `Map` for reverse price-ID-to-tier resolution in `db-sync.ts`
- **Request-Level Caching** — React `cache()` on `getUserIdBySubscriptionId` to deduplicate DB queries during webhook bursts
- **Avatar Memoization** — `useMemo` on settings form avatar fallback to prevent redundant computations per render
- **Bulk Email** — 3 queries + O(1) map lookups via `inArray` + `groupBy`
- **Batch Reset** — `inArray` operations, no per-user updates
- **Email Batch Optimization** — SendGrid: 1000/batch native parallel, Resend: 100/batch auto-chunked, Postmark: 500/batch auto-chunked, Brevo: sequential `Promise.allSettled`
- **Module Client** — `lib/billing/usage.ts` caches Service Role client at module scope
- **Code Splitting** — Per-route via App Router
- **Environment Logger** — `log.debug()` no-op in production across webhook handlers + `db-sync.ts`
- **Structured Logging Migration** — All `console.log`/`console.error` replaced with `@/lib/system/logger` across support chat, QStash handlers, and usage-reset
- **3-Tier Indexing** — Partial index for RLS admin, 20 composites for feeds/queues/analytics, single-column for low-cardinality
- **RLS Admin Index** — `profiles(id) WHERE role = 'super-admin'` eliminates sequential scans across 15+ policies
- **Composite Indexes** — `activity_logs`, `api_usage_logs`, `invoices`, `ai_conversations`, `support_tickets`, `webhook_logs`, `org_members`, `org_invitations`, `referrals`
- **Zero-Redundancy Indexes** — Single-column covered by composite leading columns removed; Drizzle ↔ SQL synced
- **React Compiler** — `useCallback` on onboarding `updateStep`; memoized `CSRFContext`; `stopPropagation()` on checkboxes
- **Dynamic App Name** — `config.app.shortName` replaces hardcoded strings

### 🛠️ Developer Experience

- **TypeScript Strict** — Zero `any` types
- **`DynamicT` Type** — `(key: string) => string` for dynamic i18n keys (11 instances, 6 files)
- **`isDevMode()` / `getEnvironment()`** — Centralized `NODE_ENV` access
- **API Route Constants** — `lib/constants/api-routes.ts` (~30 typed URLs)
- **Storage Key Constants** — `lib/constants/storage.ts` for `localStorage`/`sessionStorage`
- **SEO Keywords** — Single source of truth in `config.app.seo.keywords`
- **Org Auth Helpers** — `isOrgAdmin()` / `isOrgMember()`
- **Drizzle ORM** — Type-safe SQL with schema inference
- **Zod Factory** — i18n-aware with `ReturnType` inference
- **`handleActionError()`** — Standardized error responses
- **File Headers** — ASCII headers + architecture summaries
- **shadcn/ui** — 57 component primitives (you own the code)
- **i18n Scripts** — `find-missing-locale-keys.ts` + `find-missing-translations.ts` with reports

### 🧪 Testing

- **Unit Tests (Vitest)** — 69 files, 770+ tests, all passing; real code, mocked boundaries
- **Coverage** — Utilities, services, API, validation, actions (auth, billing, MFA, passkeys, projects)
- **Security Tests** — SSRF protection (25+ tests covering internal IPs, obfuscated formats, cloud metadata), cryptographic security (`secureRandomString`, `secureRandomHex`), CSP headers
- **Service Tests** — Downloads (JWT tokens, expiry, signed URLs), billing-usage (atomic credit deduction, usage limits), legal-generator (AI doc synthesis, versioning), blog (3-way SQL joins, i18n fallback), account-deletion (multi-step orchestration with failure recovery)
- **Analytics Tests** — 19 dedicated tests for token validation, SSR guards, PII protection
- **Payment Tests** — All 5 webhook providers, product-name-mapping (case-insensitive, fuzzy matching), provider factory, one-time checkout, db-sync purchases
- **E2E (Playwright)** — 9 spec files: auth, admin, billing, checkout, org invites, account deletion, MFA, passkeys, example
- **MFA E2E Suite** — TOTP enrollment dialog, QR code rendering, manual secret display, 6-digit OTP input validation
- **Passkey E2E Suite** — WebAuthn security tab rendering, passkey section visibility, Add Passkey button interaction with headless-safe assertions
- **Playwright Projects** — Dual-project architecture: `chromium` (public pages) + `chromium-authenticated` (pre-authenticated flows)
- **Auth Setup** — `auth.setup.ts` pre-authenticates test user, saves session to `storageState` for reuse across authenticated tests
- **Custom Fixtures** — `fixtures.ts` extends Playwright with `authenticatedPage` fixture including auto-login and hydration guards
- **Hydration Guards** — Authenticated tests wait for React component rendering (Profile tab) before interacting with UI elements
- **Env Mocking** — `vi.stubEnv()` prevents pollution; wrapper functions over `vi.resetModules()`
- **Mocking Principle** — "Mock boundaries, test real code" — external deps mocked, function logic runs real
- **`vi.hoisted()` Pattern** — Service-level tests use `vi.hoisted()` for complex dependency mocking (DB, AI, Supabase) to resolve Vitest factory hoisting order
- **Env Stub Pattern** — `beforeAll`/`afterAll` hooks stub `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY` for service tests that call `getSupabaseClient()`

### 🔧 Infrastructure

- **oRPC Type-Safe API** — Replaced conventional route handlers with fully typed RPC routers
- **Background Jobs** — Implemented Trigger.dev and QStash event scheduling and processing
- **WebAuthn Cleanup** — QStash + Trigger.dev handlers; hourly `cleanup_expired_webauthn_challenges()`
- **Blog Schema** — `blog_categories` + `posts` with full RLS (admin CRUD + public read)
- **CI Build Gating** — `quality` job (lint + type-check) gates builds; `unit-tests` parallel
- **CI Supply Chain** — `npm audit`; CycloneDX SBOM; GitHub Actions artifact upload
- **Dependabot** — `.github/dependabot.yml` monitors npm weekly
- **Trigger.dev** — `TRIGGER_PROJECT_ID` env var
- **Type Hygiene** — `@types/canvas-confetti` in `devDependencies`
- **Gitignore** — `.env.production`, `.env.staging`, `.env*.local` excluded
- **QStash Isolation** — 6 handlers import from `lib/qstash/`, not `app/api/`
- **OpenAPI Security** — Health routes include `security: []`; dynamic server descriptions
- **oRPC Errors** — `ORPCError` with correct HTTP codes + i18n messaging
- **oRPC Client** — Base URL from `config.app.url`, not hardcoded localhost
- **oRPC Lazy i18n** — `getTranslations()` deferred until after `isCreditsEnabled()` check
- **Blog Imports** — `@/lib/db` barrel instead of `@/lib/db/drizzle` internal path
- **`lib/` Audit** — 42 files, 22 fixes: security, performance, correctness, standards
- **Concurrency Utilities** — Added `mapConcurrent` to `lib/utils.ts` for controlled parallel execution

---

## 🏗️ Technical Stack

| Category        | Technology                                              | Version |
| :-------------- | :------------------------------------------------------ | :------ |
| Framework       | Next.js (App Router, RSC)                               | 16+     |
| Language        | TypeScript (Strict Mode)                                | 6+      |
| Styling         | Tailwind CSS                                            | 4+      |
| Components      | shadcn/ui                                               | Latest  |
| Animation       | motion/react (LazyMotion)                               | Latest  |
| Database        | PostgreSQL (Supabase)                                   | Latest  |
| ORM             | Drizzle ORM                                             | Latest  |
| Auth            | Supabase Auth                                           | Latest  |
| Payments        | Stripe / Polar / LS / Dodo / Creem                      | Latest  |
| Analytics       | Universal Adapter (9 providers)                         | Latest  |
| AI              | Universal Adapter (Gemini, OpenAI, Anthropic, DeepSeek) | Latest  |
| Voice           | Universal Adapter (ElevenLabs, Murf AI)                 | Latest  |
| Vector Search   | pgvector                                                | 0.7.x   |
| Embeddings      | `gemini-embedding-2-preview`                            | Latest  |
| Docs            | Fumadocs                                                | Latest  |
| Validation      | Zod                                                     | Latest  |
| Forms           | React Hook Form                                         | Latest  |
| Rate Limiting   | Upstash Redis                                           | Latest  |
| Background Jobs | Upstash QStash + Trigger.dev                            | Latest  |
| Testing         | Vitest (Unit) + Playwright (E2E)                        | Latest  |
| API Docs        | OpenAPI 3.0.3 + Scalar                                  | Latest  |

---

## 🔧 Role Terminology

| Role          | Scope        | DB Value        | Description                            |
| :------------ | :----------- | :-------------- | :------------------------------------- |
| `super-admin` | Platform     | `'super-admin'` | Global owner — distinct from org roles |
| `admin`       | Organization | Org membership  | Org-level admin                        |
| `member`      | Organization | Org membership  | Standard org member                    |
| `owner`       | Organization | Org membership  | Org creator, full ownership            |
| `user`        | Platform     | Default         | Standard authenticated user            |

> ⚠️ Platform `super-admin` uses hyphenated format (`super-admin`, not `super_admin`). All RLS, code, and docs use this consistently.

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
