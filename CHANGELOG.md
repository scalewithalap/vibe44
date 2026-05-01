# 📋 Changelog

> All notable changes documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: [SemVer](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 7th May, 2026

### 🎨 Design System — "Glassmorphism 2.0"

- **Crystal Card Surfaces** — `bg-white/50 backdrop-blur-2xl border-white/10` with iridescent shine overlays
- **Tri-Font Typography** — Space Grotesk (headings) + DM Sans (body) + Fragment Mono (data)
- **OKLCH Color System** — Use perceptually uniform tokens for consistent cross-theme rendering
- **Touch-First Ergonomics** — Enforce strict 44px minimum tap targets on all interactive elements
- **Button Hit Targets** — Normalize `Button` variants to `min-h-11` and icon variants to `size-11` while preserving visual density
- **Fluid Layout** — Enable seamless padding/margin scaling, dynamic typography, and Bento Grid column collapse on `< 768px`
- **Safety UI Enhancement** — Apply Glassmorphism 2.0 to all error boundaries (`app/error.tsx`, `app/(protected)/error.tsx`) with animated mesh gradients and backdrop-blur-2xl
- **Standardized Container Padding** — All marketing sections use `container mx-auto px-4 md:px-8 max-w-7xl` on the inner wrapper
- **Mobile-First Content Alignment** — Split-layout sections center on mobile and left-align on desktop
- **Dynamic Theme-Aware Logos** — Header, Footer, and Sidebar conditionally render light/dark logo variants via `dark:hidden` / `hidden dark:block`
- **Dark Mode Deep Audit** — Perform comprehensive `dark:` overrides across all surfaces: pills, badges, inputs, tables, cards, and gradients
- **iOS Safe Area Integration** — Handle `env(safe-area-inset-bottom)` and `min-h-screen-dvh` for browser chrome safety
- **Bento Grid Layouts** — Deploy 8-column responsive grid for high information density
- **GlowCard Component** — Support animated shine, mesh gradients, and colored glow effects
- **Spring Animations** — Use `motion/react` with `stiffness: 300, damping: 30` and staggered fade-ins via LazyMotion
- **Floating Label Inputs** — Provide premium animated labels on all forms across auth, checkout, settings, and super-admin
- **Emoji Loader** — Spin `⏳` as the universal loading indicator
- **Smart Sticky Header** — Toggle scroll-aware header using `motion/react`; hide on scroll-down (>50px) and reveal on accumulated scroll-up (>150px) with spring physics
- **Collapsible Nested Navigation** — Primary nav items expand into animated sub-link dropdowns on desktop (hover) and mobile (tap)
- **Sidebar Polish** — Scope `group/name` hover namespaces, use theme-aware collapsed branding, and adapt `LocaleSwitcher` visibility
- **Server-Driven Feature Stripping** — Remove disabled features from the virtual DOM entirely to eliminate hidden DOM and bundle bloat
- **Next.js Image Compliance** — Enforce `style={{ width: "auto", height: "auto" }}` for all `next/image` instances to ensure aspect ratio safety
- **Mobile Overlay Scroll Safety** — Navigation overlays use `max-h-[calc(100vh-6rem)]` + `overflow-y-auto`; CTAs hide when mobile menu is open
- **Granular Loading States** — Implement per-ticket `pendingTicketId` tracking in `TicketList` to isolate UI feedback during server operations
- **Modular Super-Admin Architecture** — Organize the administrative system into a modular component-driven architecture in `components/super-admin/` for maximum logic reuse and cleaner routing separation. Standardize all 17 Super-Admin modules (including Contacts, Newsletter, Organizations, Security Events, Users, Waitlist, and Transactions) with consistent Glassmorphism 2.0 `CardHeader` layouts, central search, status filtering, and reusable CSV export logic in `lib/utils`.
- **Transaction Module** — Build a unified Super-Admin `Transactions` dashboard that aggregates subscriptions and one-time purchases via the `AdminTransaction` view, resolving paid amounts from recent invoices and mapping complex `priceId` strings to human-readable product tiers.
- **Documentation Parity Sync** — Synchronize the entire project documentation suite (`README.md`, `packages/setup-wizard/README.md`, `docs/**/*.md`) and AI agent workflows to maintain 100% parity with the latest V1.0.0 architecture and modular UI structures.
- **Identity-Aware Contact Sync** — Support direct database status synchronization for contact submissions in `ContactDetailView` with automatic sidebar identity resolution

### 🔐 Authentication & Authorization

- **Supabase Auth** — Handle email/password, magic links, passkeys, and enabled OAuth providers (Google, GitHub)
- **RLS** — Enforce Row-Level Security policies on all 32 tables for data isolation
- **Platform Super-Admin** — Use `role = 'super-admin'` in `profiles` for global management, distinct from org-level roles
- **Organization RBAC** — Define Owner, Admin, and Member roles with hierarchical permissions
- **Passkeys / WebAuthn** — Enable passwordless login via platform authenticators and security keys
- **Passkey Boundary Validation** — Validate WebAuthn registration and authentication route bodies with local Zod schemas before challenge lookup or verification
- **MFA (TOTP)** — Support QR code enrollment with browser-client `mfa.challengeAndVerify()` for session integrity
- **Universal MFA Enforcement** — Edge middleware queries AAL for all authenticated users across all auth vectors; redirect to `/login?mfa=pending` if `aal2` is required
- **PKCE Password Reset** — Facilitate server-side code exchange via `/auth/callback` with Service Role escalation for MFA users
- **Split-Screen Auth UI** — 50/50 layout with `AuthBranding` + testimonial carousel and glassmorphism floating card on mobile
- **Hard Navigation After Login** — Trigger `window.location.href` to ensure middleware runs with fresh auth cookies
- **Avatar System** — Use two-letter initials fallback, `profiles.avatarUrl` as primary source, and presigned upload via `service_role` client to bypass RLS
- **Avatar Request Validation** — Validate avatar upload and confirmation bodies before privileged storage operations
- **Auth Callback Degradation** — Parse URL error params and display localized toasts instead of raw errors
- **Passkey Error Containment** — Display localized passkey failure copy while suppressing expected browser cancellation and abort messages
- **Supabase Key Architecture** — Separate `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (client) and `SUPABASE_SECRET_KEY` (server) with independent rotation
- **Password Management UI** — Integrate dedicated `/reset-password` navigation within the dashboard security settings for improved accessibility
- **Step-Up Authentication** — Enforce mandatory identity re-verification (current password check) for high-risk actions such as accessing password reset or disabling MFA
- **Premium 404 Experience** — Deliver immersive Glassmorphism 2.0 design with animated background blobs and high-fidelity motion physics
- **Avatar Cache-Busting** — Implement mandatory path and tag revalidation for avatar updates to ensure sidebar synchronization without page refresh
- **Onboarding Metadata Sync** — Synchronize waitlist metadata (fullName) directly to user profiles during the authentication callback to ensure immediate onboarding parity
- **Waitlist Auth Gating** — Enforce waitlist approval checks during the auth callback; automatically delete unapproved auth users and redirect to signup with localized error states when the waitlist is enabled
- **WebAuthn Persistence** — Persist WebAuthn challenges as `registration_completed` or `authentication_completed` instead of deleting them to provide a tamper-evident audit trail
- **MFA Disable Flow Hardening** — Migrate MFA disablement to a server-side action using the Service Role client to bypass client-side AAL2 constraints
- **Password Logging Prevention** — Wrap passwords in `FormData` before passing them to server actions to prevent plain-text leakage in Next.js development server logs

### 💳 Universal Payment Adapter

- **Strategy Pattern** — `getPaymentProvider()` factory reads `PAYMENT_PROVIDER` environment variables
- **5 Providers** — Integrate Stripe, Polar, Lemon Squeezy, Dodo, and Creem with webhook HMAC verification and idempotency via `webhook_logs`
- **Retry-Safe Webhook Idempotency** — Reuse failed and stale processing `webhook_logs` rows with attempt increments while skipping completed success rows and active processing rows
- **Provider Resource Idempotency** — Enforce provider-scoped unique indexes on `(provider, provider_subscription_id)` and `(provider, provider_payment_id)` so duplicate subscription and purchase deliveries upsert or return the existing record instead of creating duplicate entitlements
- **Billing Models** — Support subscriptions (monthly/yearly), one-time/lifetime, usage-based credits, and seat-based billing
- **Billing Dashboard UI** — Implement high-fidelity `/billing` dashboard featuring dynamic tier display, active/lifetime subscription serialization, and localized string management across en/es/fr
- **Usage Limits Configuration** — Render the complete set of tier constraints (projects, team members, API requests, storage) in the "Usage Limits" billing card dynamically mapped to the central `pricing.ts` source of truth
- **Upgrade Guard Hardening** — Hide the "Upgrade Plan" checkout trigger exclusively when the user is on the most expensive variant (e.g., the Lifetime interval of the highest tier)
- **Checkout Success Portal** — Create `/checkout/success` page featuring conditional routing for subscription confirmations vs. digital product fulfillment (with token-based download polling), integrated with React Confetti and Glassmorphism 2.0 aesthetics
- **Billing Portal Return Synchronization** — Implement authenticated provider reconciliation via `syncBillingFromProvider()` to close race conditions when users return from customer portals prior to webhook delivery
- **Same-Origin Redirect Control** — Build checkout success/cancel and billing portal return URLs from `config.app.url` with allowlisted paths, rejecting external return targets before provider session creation
- **Billing Error Containment** — Return stable translated checkout and portal errors to clients while preserving provider diagnostics in server logs/Sentry
- **Guest Checkout Error Containment** — Display stable localized checkout failure copy in the modal while preserving diagnostics in server logs/Sentry
- **Creem Customer Portal Flow** — Provide localized UI warnings for Creem portal returns to instruct users on manual navigation
- **Billing Data Decoupling** — Centralize tier management via `TIER_IDS` in `lib/config/pricing.ts`, completely decoupling the system from hardcoded string identifiers
- **Paid Product Name Mapping** — Keep paid tier name mappings config-driven via `highIntentAliases` (e.g. `business`, `agency`, `enterprise`) resolve provider product names to the correct tier without hardcoded keyword lists
- **Paid Checkout Fallback** — Resolve unknown paid provider product names to the lowest paid tier instead of the default free tier, preventing under-granted one-time purchases
- **Digital Product Fulfillment** — Decouple digital product purchases from tier-granting logic, enabling secure download tokens without altering subscription states
- **Digital Product Tier Preservation** — Explicitly pass `tierGranted: null` during digital product purchases across all 5 providers to prevent inadvertent overwriting of a user's active subscription tier
- **Stripe Invoice Clean-up** — Format Stripe line items (`formatInvoiceDescription`) to strip auto-generated quantities and price suffixes for cleaner receipts
- **Enhanced Lifecycle Handling** — Support `paused`/`resumed` webhook events in Stripe and accurately calculate `cancelAtPeriodEnd` for `scheduled_cancel` events in Creem
- **Durable Creem Event IDs** — Reject Creem webhook payloads without a durable `event.id`, preventing timestamp-generated IDs from bypassing retry-safe webhook deduplication
- **Lifetime Access Serialization** — Refactor the billing portal to accurately display lifetime purchases within active subscriptions dynamically
- **Invoice PDF Service** — Generate, store, and serve PDF invoices dynamically across all 5 providers
- **Guest Checkout Provisioning** — Create public checkout sessions without pre-creating confirmed users; provision subscription buyers only from verified webhook completion and fulfill guest digital products by email/token
- **Scalable Guest Resolution** — Resolve verified subscription checkout buyers through provider metadata, customer IDs, and indexed profile email lookups inside webhook sync
- **Graceful Cancellation** — Default all providers to cancel-at-period-end; immediate cancellation only for account deletion
- **Fail-Closed Account Deletion** — Cancel every active-like stored provider subscription before local profile, storage, waitlist, or auth deletion; stop deletion when any provider cancellation cannot complete
- **Full Account Deletion Cleanup** — Delete user-owned storage objects across configured buckets, remove waitlist rows by email, and rely on Supabase Auth deletion to cascade profile removal after external cleanup succeeds
- **Account Deletion Error Containment** — Return stable account-deletion failure copy from `performAccountDeletion()` while logging root causes server-side
- **Payment Readiness Helper** — Validate selected-provider secrets and active paid-tier product IDs through `lib/payments/readiness.ts`, including `DODO_WEBHOOK_SECRET`
- **Shared Tier Mapping** — `mapProductNameToTier()` resolves paid product names via tier IDs, display names, and provider aliases; unknown paid names fall back to the lowest paid tier
- **Webhook Idempotency Documentation** — Formalize and document the `isWebhookEventProcessed → logWebhookEventStart → logWebhookEventComplete` idempotency pattern across all payment handlers.
- **Feature Gates** — Protect revenue models using centralized `is[Feature]Enabled()` helpers in `lib/config/app.ts`
- **Credits** — Use `deduct_credits()` with `FOR UPDATE` row locking for atomic credit deduction
- **Checkout Pipeline Security** — Enforce rate limiting on checkout/cancel/portal routes and minimize data on all queries
- **Billing Route Impersonation Parity** — Align checkout, portal, cancel, and subscription REST routes with Server Action effective-user semantics through `getEffectiveUserId()`
- **Route-Level Rate Limiting** — Enforce `checkRateLimit(request)` early-return pattern across 56+ public and authenticated API route files, including all Super-Admin endpoints
- **Data Minimization & Sanitization** — Strip raw Zod validation errors across user, support, developer, super-admin, and API-key action responses to prevent internal schema disclosure; refactor insecure bare `.select()` queries into explicit Drizzle column projections
- **Webhook Log Query Projection** — Project webhook retry, list, and detail reads through explicit column maps and clamp super-admin-controlled list limits to 100 rows
- **Background Job Payload Minimization** — Project subscription and trial reminder profile reads to `email`, `fullName`, and `subscriptionTier` only
- **Privilege Separation** — Standardize all administrative/webhook API clients to use `createServiceRoleClient()` to maintain strict privilege isolation
- **Pricing Transparency** — Update cost-benefit analysis and pricing tier metrics in `PRICING.md` to reflect platform infrastructure costs
- **Webhook Documentation Audit** — Synchronize `WEBHOOKS_SETUP.md` and `PAYMENTS.md` with the latest official API specifications; update event triggers and signature verification protocols

### 🧠 AI & Intelligence

- **Graphify Knowledge Graph** — Integrate AST-level codebase mapping via Graphify to eliminate AI agent hallucination and reduce token usage up to 71.5x
- **Agent-Native Architecture** — Ship with `AGENTS.md` and `CLAUDE.md` (for Claude Code) along with the `.agents/` folder containing standardized skills and workflows for zero-hallucination AI development
- **Universal AI Provider Adapter** — `getAIProvider()` factory supports 4 providers: Gemini, OpenAI, Anthropic, and DeepSeek
- **AI Provider Validation** — Validate `AI_PROVIDER` and `EMBEDDING_PROVIDER` before factory resolution and disable AI cleanly for unknown provider names
- **Current AI SDK Defaults** — Use `@google/genai` 1.51.0, `@anthropic-ai/sdk` 0.91.1, `claude-sonnet-4-6`, and `deepseek-v4-pro` with DeepSeek `max_tokens`
- **Core Capabilities** — Deliver `streamChat()` (SSE), `classifyIntent()` (multilingual), and `generateStructuredOutput()` (typed JSON) across 4 providers
- **RAG Pipeline** — Use `gemini-embedding-2-preview` + pgvector (3072 dimensions) with a super-admin-managed knowledge base
- **Universal Voice Adapter** — Support TTS and STT via ElevenLabs (`eleven_multilingual_v2`, 29+ languages) and Murf AI
- **Murf Audio URL Sanitization** — Validate provider-returned Murf `audioFile` URLs through `sanitizeUrl()` before server-side fetches to keep SSRF protections active on voice delivery
- **Murf Runtime Key Resolution** — Read `MURFAI_API_KEY` at request time inside the Murf provider so tests, deploy previews, and runtime env injection cannot inherit stale module-load state
- **Legal Document Schema Parity** — Align `generated_legal_docs` SQL and Drizzle schemas on `privacy_policy`, `terms_of_service`, `cookie_policy`, and `refund_policy`, with uniqueness on `type + locale + version`
- **100+ Language Chat** — AI Support Agent detects input language and responds in kind
- **Lazy Conversations** — Create DB records on first message only; guest voice requires no authentication

### 🎫 Support System

- **AI Chat Widget** — Provide 24/7 automated support on every page with guest access; lazy-load via `next/dynamic`
- **Supabase Realtime** — Sync user widget and super-admin panel live
- **Ticket System** — Support full CRUD with status, priority, category, and super-admin assignment
- **Human Escalation** — Escalate AI conversations to human tickets with context and multilingual intent detection
- **Feature Flag** — `isSupportTicketsEnabled()` guards sidebar, routes, actions, and API
- **Conversation Ownership Guard** — Resolve caller-provided AI conversation IDs by `getEffectiveUserId()` before loading history, appending messages, broadcasting updates, or creating escalation tickets
- **Advanced Lifecycle Management** — Support `archive`, `unarchive`, and `permanent delete` operations for comprehensive ticket oversight
- **Defensive Deletion** — Enforce archival as a prerequisite for permanent ticket deletion to prevent accidental data loss
- **Activity Audit Trail** — Integrate `ticket_unarchived` and `ticket_deleted_permanent` events into the platform activity logging system

### 💻 Dashboard & Analytics

- **Overview Dashboard** — Display KPI metric cards, revenue area charts, and activity bar charts via Recharts
- **Dynamic Chart Loading** — Use `next/dynamic` for Recharts to save ~100-150KB
- **Recharts Hydration Safety** — Mandate `ChartContainer` for all visualizations to eliminate hydration mismatches and remove deprecated manual `ResponsiveContainer` / `mounted` state guards
- **Pricing Render Parallelization** — Resolve authenticated pricing profile, lifetime purchase, and subscription reads with `Promise.all()` and commit one derived billing context state update
- **Stable Next.js Configuration** — Strip unstable Next.js config keys after plugin composition so production builds do not depend on `experimental` flags
- **Performance Regression Tests** — Add static contract tests for pricing parallelization, explicit projections, bounded webhook log limits, fixed image sizing, and stable Next.js config
- **Real-Time Sync** — Support Supabase Realtime subscriptions for live data updates

### 📊 Universal Analytics Adapter

- **9 Providers** — Support DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, and Vemetric
- **Zero-Code Switching** — Use `NEXT_EXTERNAL_ANALYTICS_PROVIDER` env var with a factory pattern and provider-scoped runtime guards
- **Consent-Gated Runtime** — Gate third-party analytics scripts and event helpers behind explicit analytics consent stored in localStorage/cookie state
- **Analytics CSP Allowlist** — Add provider-specific analytics endpoints to `connect-src` so consented clients can report events under strict CSP
- **DataFast Domain Contract** — Require `NEXT_PUBLIC_DATAFAST_DOMAIN` with `NEXT_PUBLIC_DATAFAST_WEBSITE_ID` before loading DataFast
- **10 Event Helpers** — Provide `trackSignup()`, `trackPurchase()`, `trackPageView()`, and more
- **Security** — Validate public tokens/hosts, exclude PII from event payloads, and avoid mounting third-party scripts before consent
- **SSR Safety** — `SSR_NOOP_ADAPTER` prevents client analytics from running on the server

### 🏢 Organizations (Multi-Tenancy)

- **Multi-Org Support** — Allow users to belong to multiple orgs with Owner, Admin, and Member roles
- **Team Management** — Invite, manage, and remove members; send email invitations with unique tokens and expiry
- **Org Switcher** — Provide sidebar dropdown for seamless context switching
- **Feature Flag** — `isOrganizationsEnabled()` guards server actions, API routes, sidebar, and pages

### 📁 Project Management

- **Tier-Based Limits** — Enforce limits (Free: 3, Starter: 10, Pro: unlimited) at creation with disabled UI states
- **Upgrade-Path Redirection** — "Limit Reached" indicators trigger direct navigation to `/pricing` for conversion
- **Deletion Protection** — Enforce mandatory `AlertDialog` confirmation for all project deletions
- **Full Feature Gating** — `isProjectsEnabled()` guards server actions, API routes, sidebar, and pages
- **Independence** — Decouple Projects and Orgs so disabling one has no effect on the other

### 🛡️ super-admin Panel (Super-Admin)

- **17 Modules** — Manage Users, Organizations, Analytics, Affiliates, Blog, Blog Categories, Contacts, Conversations, Knowledge Base, Legal, Newsletter, Security, System Health, Support Tickets, Waitlist, and Webhooks
- **Dynamic Sidebar** — `filteredAdminItems` respects feature flags and strips disabled modules entirely
- **User Impersonation** — Support cookie-based impersonation with 1-hour auto-expiry, audit trail, and super-admin shielding
- **Effective User ID** — Use `getEffectiveUserId()` for read context-switching while writes remain on super-admin ID
- **Route Protection** — `proxy.ts` uses `SUPABASE_SECRET_KEY` (bypassing RLS) for `super-admin` verification
- **Impersonation Safety** — `PATCH /api/user/profile` uses `getEffectiveUserId()` to target the correct user context
- **Administrative UI/UX Overhaul** — Transition contact management to high-fidelity Glassmorphism 2.0 detail views with staggered animations
- **Identity-Aware Contact Resolution** — Resolve registered user profiles (avatars, names) for contact submissions automatically
- **Unified Administrative Search** — Provide debounced global search and CSV data extraction across Support and Contact modules
- **Premium Super-Admin Controls** — Integrate theme-aware status management and internal staff notes for administrative modules
- **Ticket List Consolidation** — Merge `TicketFilters` into `TicketList` for zero-bloat state management via URL parameters
- **Super-Admin UI Theme Parity** — Resolve accessibility and contrast issues in Light mode for administrative controls
- **Registered User Identity System** — Associate incoming contact submissions with registered user profiles via email lookup
- **Impersonation UI Synchronization** — Synchronize sidebar and content layout reflow with impersonation banner exit transitions
- **Instantaneous Layout Transitions** — Eliminate UI jitter during session exits via `useLayoutEffect` variable management
- **Automated Session Lifecycle** — Synchronize manual stop actions and auto-expiry countdowns for identical UI transitions
- **Centralized Account Deletion** — Consolidate user deletion logic into a shared service to ensure atomic cleanup of subscriptions, storage, retained deletion audit events, and waitlist records across both super-admin and user-initiated paths

### 🔒 Security

- **CSRF** — Enforce HMAC-bound double-submit cookie validation with user binding, future-timestamp guard, 1-hour expiry, `httpOnly` cookie, and auto-injection
- **XSS** — Use `lib/security/xss.ts` input sanitization and per-request CSP nonces with `'strict-dynamic'`
- **HSTS** — Enforce 2-year `max-age`, `includeSubDomains`, and `preload`
- **Rate Limiting** — Implement exhaustive route-level rate limiting (`checkRateLimit`) across 56+ API route files, including all Super-Admin and User-management endpoints. Deploy Upstash Redis with tier-based limits, circuit breaker auto-bans, health visibility, and production fail-closed enforcement when credentials are absent.
- **API Rate Limiting Extension** — Enforce rate limiting on public `docs-search` and `voice` GET endpoints to prevent resource exhaustion.
- **Same-Origin Checkouts** — Implement `buildSameOriginUrl` in product checkout to prevent open-redirect vulnerabilities.
- **QStash Security Documentation** — Document the `QSTASH_ALLOW_DEV_BYPASS` security constraint with triple-guard mechanisms in environment configurations.
- **Trusted Client IP Attribution** — Centralize client IP parsing in `getClientIp()` and trust forwarding headers only on Vercel or when `TRUST_PROXY_HEADERS=true`
- **Minimal Public Health** — Restrict `/api/health` to public liveness metadata and keep dependency diagnostics behind authenticated super-admin health surfaces
- **Minimal Public RPC Health** — Restrict public oRPC health to the same aggregate liveness shape and expose dependency readiness only through super-admin procedures
- **Upload Quota Fail-Closed** — Reject signed upload URL creation when profile quota lookup or storage usage enumeration cannot be trusted
- **Upload Extension Derivation** — Derive storage object extensions from validated MIME type instead of client-provided filenames
- **Signed Impersonation Context** — Sign `impersonation-context` cookies with HMAC and revalidate super-admin/target roles at read time
- **Root CSRF Context** — Provide the middleware-seeded CSRF token from the root layout so authenticated public-page mutations can use `csrfFetch()` without route-local providers
- **Browser oRPC CSRF** — Send `X-CSRF-Token` from the same-origin browser oRPC client when the CSRF cookie is present
- **Authenticated Support CSRF** — Require CSRF for authenticated support chat mutations while preserving guest chat access
- **Invite Acceptance CSRF** — Wire organization invitation acceptance through `csrfFetch()` on the public invite page and redirect accepted users to the organization dashboard
- **Serializable Invitation Acceptance** — Execute organization invitation capacity checks and membership writes inside a serializable transaction
- **Webhook Verification** — Verify HMAC-SHA256 per provider; Creem uses `timingSafeEqual` with idempotency via `webhook_logs`
- **Input Validation** — Use Zod factory functions with i18n errors, UUID validation, and bounded query parsing on all routes. Sanitize Zod error details in API responses to prevent internal schema disclosure.
- **Voice Error Sanitization** — Keep voice TTS/STT validation details in server logs only and return stable generic API errors to public clients.
- **Voice SSRF Guard** — Sanitize Murf provider audio URLs before fetch, blocking private IPs, metadata endpoints, and non-HTTP(S) schemes in provider-returned media flows.
- **QStash Payload Validation** — Validate signed QStash payloads with a Zod loose object schema after Upstash signature verification, preserving handler-specific fields while requiring a task `type`
- **RLS** — Protect 32 tables; `profiles` UPDATE locks billing columns; `invoices` INSERT requires `service_role` + `amount > 0`; `purchases` UPDATE requires `service_role` for refund idempotency
- **Data Minimization** — Use explicit column selection, generic error messages, and PII redaction. Replace all insecure bare `.select()` queries with explicit column projections across API routes and Server Actions.
- **Pagination & Optimization** — Support cursor-based (max 100) and offset-based (max 200) pagination. Refactor user lookups to use index-optimized Drizzle queries instead of O(N) Supabase Admin API calls.
- **Caching** — Use `cachedQuery()` with `CACHE_TAGS` and tiered `CACHE_TTL` for tag-based invalidation
- **Centralized Auth** — Use `verifyAdmin()` and `requireUser()` / `getUser()` from `lib/auth/server`
- **GDPR** — Anonymize IP via SHA-256 hashing and gate Sentry `sendDefaultPii` behind env vars
- **Sentry Replay Opt-In** — Keep Session Replay disabled unless `NEXT_PUBLIC_SENTRY_REPLAY_ENABLED=true`
- **API Key Management UI** — Provide a dedicated interface in the developer settings for generating, revoking, and managing scoped API keys with SHA-256 hashing.
- **Resilient Drizzle** — Use `Proxy` for lazy connection to prevent module-level crashes
- **Mock Data Gate** — Keep dashboard mock data disabled by default and require `NEXT_PUBLIC_USE_MOCK_DATA=true` for demo-only fallback data
- **JSON-LD CSP Compliance** — Pass per-request nonces into Organization, WebSite, Product, and FAQ JSON-LD scripts so structured data works under strict CSP

#### 🛡️ OWASP Top 10 (2025) — Full Compliance

- ✅ **A01 — Broken Access Control** — Block SSRF via `lib/security/ssrf.ts` with 25+ unit tests
- ✅ **A02 — Security Misconfiguration** — Validate env at build-time; run 9 HTTP header tests
- ✅ **A03 — Supply Chain** — Run `npm run security:audit` in CI; maintain CycloneDX SBOM and Dependabot
- ✅ **A04 — Cryptographic Failures** — `lib/security/crypto.ts` replaces all `Math.random()` in server code
- ✅ **A05 — SSRF** — Audit LLM prompt injection; defense-in-depth via `ssrf.ts`
- ✅ **A06 — Insecure Design** — Maintain STRIDE threat model with 6 abuse case scenarios
- ✅ **A07 — Auth Failures** — Provide password strength meter and universal MFA across all vectors
- ✅ **A08 — Data Integrity** — Use SRI hashes on CDN scripts and verify all `JSON.parse()` calls
- ✅ **A09 — Logging & Alerting** — Maintain append-only `auth_events` with `logAuthEvent()` and brute-force detection
- ✅ **A10 — Exceptional Conditions** — Enforce fail-closed MFA, production fail-closed rate limiting, payment timeout handling, and graceful shutdown

### 🏗️ Codebase Modularization

- **Schema Split** — Separate 14 domain files under `lib/db/schema/` with barrel re-export
- **Config Split** — Divide `pricing.ts`, `app.ts`, and `environment.ts` with barrel re-export
- **Circular Deps** — Manage FK constraints between `users.ts ↔ affiliates.ts` via migrations and `_relations.ts`

### 📰 Newsletter System

- **Independent Domain** — Decouple `newsletter_subscribers` table from waitlist and auth
- **Public API** — Support `subscribeToNewsletter` server action with IP-based rate limiting
- **Idempotent Signup** — Duplicate emails return success without creating duplicate records
- **Super-Admin Management** — Provide subscriber oversight via `NewsletterTable` in `/super-admin/newsletter`

### 🔧 Server Action Architecture

- **`ActionResult` Type** — Use single canonical response type across all 29 TypeScript files under `app/actions`
- **Centralized Auth** — Enforce `requireUser()` / `getUser()` and `verifyAdmin()` across all actions. Standardize all Super-Admin client instantiations to `createServiceRoleClient()`.
- **Mutation Lifecycle** — Normalize audited actions to auth → Zod validation → Drizzle mutation → `revalidatePath()` / `revalidateTag(..., "max")`
- **Explicit Selection Hygiene** — Return only required fields from audited user, project, API-key, passkey, and super-admin blog queries. Refactor queries to avoid `.select()` without field specifications.
- **Error Handler** — Use `handleActionError()` for consistent `{ success, error }` responses
- **Activity Logging** — Support `logActivity()` with 36 typed `ActivityAction` strings
- **Cursor Pagination** — Provide `{ data, nextCursor, hasMore }` for paginated modules
- **Export Compliance** — Enforce `"use server"` files to export only async functions

### 🔍 SEO

- **`generatePageMetadata()`** — Centralize for 25+ pages with keywords from `config.app.seo`
- **JSON-LD** — Support Organization, WebSite, Product, and FAQ schemas
- **Auto-Generated** — Provide `sitemap.ts`, `robots.ts`, OpenGraph, and Twitter cards

### 🌐 i18n

- **3 Languages** — Support EN, ES, and FR via `next-intl` with cookie-based locale (`NEXT_LOCALE`)
- **14 Sub-Modules** — Split `locales/frontend/` into domain-specific files with 40+ namespaces
- **Full Coverage** — Translate marketing, auth, dashboard, super-admin, sidebar, email, and onboarding
- **Global Translation Values** — Inject `company` and `app_name` via `i18n.ts` `getRequestConfig()`
- **API Error Localization** — Standardize server error responses across upload, product checkout, and download routes by utilizing centralized `Common.serverErrors` i18n keys instead of hardcoded strings.
- **100% Key Parity** — Maintain structural sync across EN, ES, and FR via verification scripts
- **Error Contextualization** — Bifurcate `Error` namespace into `GlobalError` and `DashboardError`
- **Feature Flag** — Provide `isI18nEnabled()` helper for locale UI gating

### 📧 Universal Email Adapter

- **4 Providers** — Support SendGrid, Resend, Postmark, and Brevo with automatic fallback
- **Email Provider Validation** — Validate `EMAIL_PROVIDER` before adapter resolution and use configured-key fallback order: SendGrid, Resend, Postmark, Brevo
- **Current Email SDKs** — Use SendGrid 8.1.6, Resend 6.12.2, Postmark 4.0.7, and Brevo 5.0.4 through provider adapters
- **13 Templates** — Provide Welcome, Password Reset, Receipt, Trial Expiring, and other transactional templates
- **i18n Content** — Use `getEmailContent(locale)` with per-locale catalogs
- **Batch Optimization** — Chunk email sends automatically for SendGrid, Resend, and Postmark
- **XSS-Safe** — Sanitize user names in HTML templates via `escapeHtml()`
- **Provider Import Identity** — Load provider adapters through canonical `@/lib/email/providers/*` imports so runtime code, tests, and mocks resolve the same module identity
- **Postmark SDK Adapter** — Send single and batch email through the official Postmark `ServerClient` and preserve cc, bcc, headers, tags, and message streams
- **Localized Transactional Emails** — Deliver waitlist approval and other transactional emails in the user's preferred language by persisting locale metadata during signup

### 📡 Real-Time

- **Broadcast Utility** — Provide `lib/realtime/broadcast.ts` for Supabase Realtime
- **Super-Admin Channels** — Use `admin-support` and `admin-conversations` for live chat sync

### 🤝 Affiliate & Referral

- **Affiliate Application** — Deliver Bento Grid UI for onboarding and metrics oversight
- **Server-Action Application Submission** — Submit affiliate applications through `applyForAffiliate()` and refresh the dashboard after successful submission
- **Click Tracking** — Attribute conversions via `affiliates` table and unique codes
- **Tracked Referral Links** — Generate affiliate links through `/api/affiliate/track` so cookies and referral rows are created before redirect
- **Attribution Privacy** — Hash IP addresses and browser user agents before referral persistence and omit raw tracking identifiers from affiliate-facing stats
- **Self-Referral Guard** — Reject self-referral, expired referral, and non-positive payment conversions before commission credit
- **Affiliate Payout Profile** — Capture Wise, PayPal, and Payoneer payout email details during affiliate registration
- **Payout Management** — Track `affiliate_payouts` with status management
- **Config-Driven Payout Threshold** — Read the minimum payout threshold from `config.affiliate.minimumPayoutThresholdInCents`
- **Atomic Payouts** — Wrap payout deduction in serializable transactions to eliminate race conditions
- **Payout Completion Guard** — Complete only payouts that are still `pending` and return a stable error for stale payout actions
- **Resilient Code Generation** — Use 3-attempt retry loop for unique referral code generation
- **Feature Flag** — `isAffiliatesEnabled()` guards sidebar, routes, actions, and API

### 📚 Documentation

- **Fumadocs** — Serve MDX content from `content/` with OKLCH-themed CSS
- **OpenAPI 3.0.3** — Deliver interactive API docs via Scalar UI
- **OpenAPI Role Contract** — Publish only supported platform profile roles (`user`, `super-admin`) and keep the Scalar React API reference package current
- **4 SKILL.md** — Provide backend, frontend, graphify, and i18n architecture guides for AI agents
- **Skill Progressive Disclosure** — Keep agent skills valid, concise, and reference-driven with required `name` / `description` frontmatter and focused supporting reference files
- **18 Workflows** — Support step-by-step playbooks in `.agents/workflows/`
- **Project Setup Wizard** — Provide an interactive terminal setup wizard (`packages/setup-wizard`) via `@clack/prompts` for automated environment configuration and database bootstrapping
- **Windows-Safe Root Wizard Runner** — Run setup-wizard install, build, and CLI execution sequentially without shell command chaining
- **Wizard Preset System** — Add 6 preset configurations (minimal, indie, starter, eu, agency, enterprise) for one-command setup via `--preset <name>`
- **Wizard Env Import** — Support `--from-env <path>` to import API keys from existing `.env` files for migration and staging workflows
- **Wizard Dry-Run Mode** — Preview generated `.env.local` and `.env.local.example` to stdout without writing to disk via `--dry-run`
- **Wizard State Recovery** — Persist project-scoped wizard progress to `~/.vibe44/setup-wizard/{projectHash}.json`; resume interrupted sessions with `--resume` while never storing API keys
- **Wizard Conflict Resolution** — Detect existing `.env.local` and prompt for 4-strategy resolution: Merge (preserve values, add new keys), Backup & Overwrite (timestamped backup), Overwrite, or Abort
- **Wizard CI/CD Support** — Combine `--yes --overwrite` for fully non-interactive pipelines; merge existing env files by default in `--yes` mode and skip post-setup steps with `--skip-install` and `--skip-db`
- **Wizard API Key Validation** — Validate 20+ API key formats (prefix, length, pattern) in real time without network calls via a provider-keyed validator registry
- **Wizard Analytics Env Contract** — Generate DataFast env comments with both website ID and domain so setup output matches the runtime adapter requirements
- **Wizard Typed Error Hierarchy** — Implement `SetupWizardError` base class with `CancelError`, `FileSystemError`, `ValidationError`, and `TimeoutError` subclasses with remediation hints
- **Wizard Env Parser + Merge Engine** — Parse `.env` files with comment/quote handling and merge new content preserving non-empty existing values
- **Wizard Branded CLI** — Display Vibe44 ASCII art logo, color-coded provider status badges, and elapsed-time tracking in the summary output
- **Wizard Async Spawn Wrapper** — Stream bounded child process output with configurable timeout, Windows command normalization, typed error classification, and output truncation metadata
- **Wizard Preflight Checks** — Validate local project writability, Node.js version, package manager, `.env.local` conflict status, and Supabase config presence before prompts or writes
- **Wizard Dry-Run Preflight** — Suppress Supabase database preflight warnings when `--dry-run` or `--skip-db` prevents database mutation
- **Wizard Root Launcher Flag Bridge** — Forward npm-consumed flags such as `npm run setup-wizard --dry-run` to the compiled CLI instead of requiring npm's `--` separator
- **Wizard Generated Secrets** — Generate high-entropy `CSRF_SECRET` and `NEXT_AUTH_SECRET` values when missing and redact sensitive env values in dry-run output by default
- **Wizard Package Manager Awareness** — Detect npm, pnpm, yarn, and bun from package metadata or lockfiles and map install, add-dev, and exec commands without shell interpolation
- **Wizard Supabase Safety Gate** — Run `supabase db push --dry-run` before `supabase db push` and preserve a checkpoint with remediation when post-setup fails
- **Wizard Test Coverage** — Cover setup-wizard state-machine, secrets, package-manager, preflight, installer, generator, presets, validation, state, errors, exec, and env-parser contracts
- **Setup Wizard Source Flow Documentation** — Keep `packages/setup-wizard/README.md` locked to the `src/index.ts` execution order and required source files when behavior changes
- **Feature Flags** — `isDocsEnabled()` and `isApiReferenceEnabled()` guard documentation routes

### 📢 Marketing Pages

- **Hero** — Provide animated mockups with theme-aware switching and gradient backgrounds
- **Bento Grid** — Deliver interactive hover states for feature showcases
- **Pricing** — Support annual/monthly toggle with savings badge
- **Testimonials** — Use marquee animation for social proof
- **FAQ** — Provide expandable accordion for common questions
- **System Status** — Deliver public health check for service transparency
- **Contact Form** — Support server action submission with Zod validation
- **Waitlist System** — Facilitate pre-launch email capture with automatic locale persistence and approval-based authentication gating

### ♿ Accessibility

- **Global Enter Key** — Trigger primary actions on Enter via `onKeyDown` in all dialogs
- **`CornerDownLeft` Indicator** — Provide visual keyboard shortcut cues on all action buttons
- **ARIA Labels** — Assign accessible names to all icon-only buttons
- **Focus Management** — Enforce visible focus rings and WCAG AA color contrast

### ⚡ Performance

- **LazyMotion** — Reduce bundle size by ~85KB via `domAnimation`
- **Dynamic Imports** — Load Recharts, PDF generation, and Scalar API docs on-demand
- **Server-Only** — Keep `@react-pdf/renderer` server-side for ~200KB savings
- **Parallel Queries & Projections** — Use `Promise.all` for independent DB reads and explicit column projections to collapse TTFB
- **O(1) Pricing Lookups** — Use lazily-initialized `Map` for price-ID-to-tier resolution
- **Request-Level Caching** — Use React `cache()` to deduplicate DB queries
- **3-Tier Indexing** — Deploy partial, composite, and single-column indexes for performance
- **Structured Logging** — Enforce `@/lib/system/logger` with production no-op
- **Code Splitting** — Support per-route splitting via App Router and tree-shaking

### 🛠️ Developer Experience

- **TypeScript Strict** — Enforce zero `any` types and use `DynamicT` for i18n keys
- **External Boundary Narrowing** — Keep `unknown` only at catch blocks and JSON boundaries, then narrow before use
- **Drizzle ORM** — Support type-safe SQL with schema inference
- **Zod Factory** — Provide i18n-aware validation with `ReturnType` inference
- **shadcn/ui** — Deliver 57 component primitives for full developer ownership
- **API Route Constants** — Use `lib/constants/api-routes.ts` for typed URL management
- **`isDevMode()` / `getEnvironment()`** — Centralize `NODE_ENV` access
- **i18n Scripts** — Provide missing key and translation reporting scripts

### 🧪 Testing

- **Unit Tests (Vitest)** — Cover 890 tests across 84 unit test files; mock boundaries and test real code
- **Timeout Headroom** — Set 15,000ms global Vitest timeout to eliminate intermittent OS-level module resolution flakiness on dynamic imports
- **Payment Regression Coverage** — Cover one-time checkout mode, referral propagation, quantity propagation, generic checkout failure handling, and paid product-name tier mapping
- **Coverage** — Test utilities, services, API, validation, and core server actions
- **Security Regression Coverage** — Assert API/action surfaces do not return Zod `flatten()` details or raw checkout/passkey/provider error messages
- **Security Tests** — Verify SSRF, cryptographic security, and CSP headers
- **Payment Tests** — Test all 5 webhook providers and db-sync factory
- **Analytics Tests** — Verify token validation, SSR guards, and PII protection
- **E2E (Playwright)** — Deliver dual-project architecture for public and authenticated flows
- **MFA & Passkey Suites** — Support headless-safe assertions for TOTP and WebAuthn
- **Mocking Principle** — Enforce "Mock boundaries, test real code" via `vi.hoisted()`

### 🔧 Infrastructure

- **oRPC Type-Safe API** — Support fully typed RPC routers with i18n messaging
- **Background Jobs** — Use Trigger.dev and QStash for event scheduling and cleanup
- **Trigger.dev v4 Config Import** — Use the current `@trigger.dev/sdk` import path for Trigger.dev configuration
- **Blog Schema** — Support `blog_categories` and `posts` with full RLS
- **CI Pipeline** — Gate builds with quality jobs and run unit tests in parallel
- **Workspace Type Check Wrapper** — Run application and setup-wizard TypeScript checks from `npm run type-check` without relying on shell-specific command chaining
- **Dependabot** — Monitor npm weekly via `.github/dependabot.yml`
- **QStash Isolation** — Decouple handlers from `app/api/` for better isolation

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
| `super-admin` | Organization | Org membership  | Org-level super-admin                  |
| `member`      | Organization | Org membership  | Standard org member                    |
| `owner`       | Organization | Org membership  | Org creator, full ownership            |
| `user`        | Platform     | Default         | Standard authenticated user            |

> ⚠️ Platform `super-admin` uses hyphenated format (`super-admin`, not `super_admin`). All RLS, code, and docs use this consistently.

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
