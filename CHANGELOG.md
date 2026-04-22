# 📋 Changelog

> All notable changes documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: [SemVer](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 23rd April, 2026

### 🎨 Design System — "Glassmorphism 2.0"

- **Crystal Card Surfaces** — `bg-white/50 backdrop-blur-2xl border-white/10` with iridescent shine overlays
- **Tri-Font Typography** — Space Grotesk (headings) + DM Sans (body) + Fragment Mono (data)
- **OKLCH Color System** — Perceptually uniform tokens for consistent cross-theme rendering
- **Touch-First Ergonomics** — Strict 44px minimum tap targets on all interactive elements
- **Fluid Layout** — Seamless padding/margin scaling, dynamic typography, and Bento Grid column collapse on `< 768px`
- **Safety UI Enhancement** — Apply Glassmorphism 2.0 to all error boundaries (`app/error.tsx`, `app/(protected)/error.tsx`) with animated mesh gradients and backdrop-blur-2xl
- **Standardized Container Padding** — All marketing sections use `container mx-auto px-4 md:px-8 max-w-7xl` on the inner wrapper
- **Mobile-First Content Alignment** — Split-layout sections center on mobile, left-align on desktop
- **Dynamic Theme-Aware Logos** — Header, Footer, and Sidebar conditionally render light/dark logo variants via `dark:hidden` / `hidden dark:block`
- **Dark Mode Deep Audit** — Comprehensive `dark:` overrides across all surfaces: pills, badges, inputs, tables, cards, and gradients
- **iOS Safe Area Integration** — `env(safe-area-inset-bottom)` and `min-h-screen-dvh` handling for browser chrome safety
- **Bento Grid Layouts** — 8-column responsive grid for high information density
- **GlowCard Component** — Animated shine, mesh gradients, and colored glow effects
- **Spring Animations** — `motion/react` with `stiffness: 300, damping: 30`, staggered fade-ins via LazyMotion
- **Floating Label Inputs** — Premium animated labels on all forms across auth, checkout, settings, and admin
- **Emoji Loader** — Spinning `⏳` as the universal loading indicator
- **Smart Sticky Header** — Scroll-aware header using `motion/react`; hides on scroll-down (>50px), reveals on accumulated scroll-up (>150px) with spring physics
- **Collapsible Nested Navigation** — Primary nav items expand into animated sub-link dropdowns on desktop (hover) and mobile (tap)
- **Sidebar Polish** — Scoped `group/name` hover namespaces, theme-aware collapsed branding, adaptive `LocaleSwitcher` visibility
- **Server-Driven Feature Stripping** — Disabled features are removed from the virtual DOM entirely — no hidden DOM, no bundle bloat
- **Next.js Image Compliance** — All `next/image` instances use `style={{ width: "auto", height: "auto" }}` for aspect ratio safety
- **Mobile Overlay Scroll Safety** — Navigation overlays use `max-h-[calc(100vh-6rem)]` + `overflow-y-auto`; CTAs hide when mobile menu is open
- **Granular Loading States** — Implement per-ticket `pendingTicketId` tracking in `TicketList` to isolate UI feedback during server operations, preventing universal UI blocking
- **Conditional Admin UI** — Dynamically render `Unarchive` and `Delete` actions only for archived tickets; remove redundant separators in the super-admin support panel

### 🔐 Authentication & Authorization

- **Supabase Auth** — Email/password, magic links, OAuth (Google, GitHub, Discord, Apple, Twitter+)
- **RLS** — Row-Level Security policies on all 30 tables for data isolation
- **Platform Super-Admin** — `role = 'super-admin'` in `profiles`, distinct from org-level roles
- **Organization RBAC** — Owner, Admin, Member roles with hierarchical permissions
- **Passkeys / WebAuthn** — Passwordless login via platform authenticators and security keys
- **MFA (TOTP)** — QR code enrollment with browser-client `mfa.challengeAndVerify()` for session integrity
- **Universal MFA Enforcement** — Edge middleware queries AAL for all authenticated users across all auth vectors (email, OAuth, magic link, passkeys); redirects to `/login?mfa=pending` if `aal2` is required
- **PKCE Password Reset** — Server-side code exchange via `/auth/callback`; Service Role escalation for MFA users
- **Split-Screen Auth UI** — 50/50 layout with `AuthBranding` + testimonial carousel; glassmorphism floating card on mobile
- **Hard Navigation After Login** — `window.location.href` ensures middleware runs with fresh auth cookies
- **Avatar System** — Two-letter initials fallback, `profiles.avatarUrl` as primary source, OAuth metadata fallback, presigned upload via `service_role` client to bypass RLS
- **Auth Callback Degradation** — Parses URL error params and displays localized toasts instead of raw errors
- **Supabase Key Architecture** — `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (client) + `SUPABASE_SECRET_KEY` (server) with independent rotation
- **Password Management UI** — Integrate dedicated `/reset-password` navigation within the dashboard security settings for improved accessibility
- **Step-Up Authentication** — Enforce mandatory identity re-verification (current password check) for high-risk actions such as accessing the password reset flow or disabling MFA
- **Premium 404 Experience** — Immersive Glassmorphism 2.0 design with animated background blobs and high-fidelity motion physics
- **Avatar Cache-Busting** — Implement mandatory path and tag revalidation for avatar updates to ensure sidebar synchronization without page refresh

### 💳 Universal Payment Adapter

- **Strategy Pattern** — `getPaymentProvider()` factory reads `PAYMENT_PROVIDER` env var
- **5 Providers** — Stripe, Polar, Lemon Squeezy, Dodo, Creem — all with webhook HMAC verification and idempotency via `webhook_logs`
- **Billing Models** — Subscriptions (monthly/yearly), one-time/lifetime, usage-based credits, seat-based billing
- **Digital Product Downloads** — Token-based secure signed download links for one-time digital purchases
- **Invoice PDF Service** — Dynamic generation, storage, and serving of PDF invoices across all 5 providers
- **Guest Checkout** — Unauthenticated purchases with post-payment account linking and orphan cleanup
- **Graceful Cancellation** — All providers default to cancel-at-period-end; immediate cancellation only for account deletion
- **Shared Tier Mapping** — `mapProductNameToTier()` resolves product names; "agency"/"enterprise" → `pro`
- **Feature Gates** — 16 centralized `is[Feature]Enabled()` helpers in `lib/config/app.ts` guard all revenue models
- **Credits** — `deduct_credits()` with `FOR UPDATE` row locking for atomic deduction
- **Checkout Pipeline Security** — Rate limiting on checkout/cancel/portal routes; data minimization on all queries
- **Pricing Transparency** — Update cost-benefit analysis and pricing tier metrics in `PRICING.md` to reflect the latest platform infrastructure costs
- **Webhook Documentation Audit** — Comprehensive synchronization of `WEBHOOKS_SETUP.md` and `PAYMENTS.md` with latest official API specifications for all 5 providers; updated 30+ event triggers and signature verification protocols

### 🧠 AI & Intelligence

- **Graphify Knowledge Graph** — Integrate AST-level codebase mapping via Graphify to eliminate AI agent hallucination and provide up to 71.5x token usage reduction
- **Universal AI Provider Adapter** — `getAIProvider()` factory with 4 providers: Gemini, OpenAI, Anthropic, DeepSeek
- **Core Capabilities** — `streamChat()` (SSE), `classifyIntent()` (multilingual), `generateStructuredOutput()` (typed JSON) — all across 4 providers
- **RAG Pipeline** — `gemini-embedding-2-preview` + pgvector (3072 dimensions) with admin-managed knowledge base
- **Universal Voice Adapter** — TTS and STT via ElevenLabs (`eleven_multilingual_v2`, 29+ languages) and Murf AI
- **100+ Language Chat** — AI Support Agent detects input language and responds in kind
- **Lazy Conversations** — DB record creates on first message, not widget open; guest voice requires no auth

### 🎫 Support System

- **AI Chat Widget** — 24/7 automated support on every page with guest access; lazy-loaded via `next/dynamic`
- **Supabase Realtime** — Live sync between user widget and admin panel
- **Ticket System** — Full CRUD with status, priority, category, and admin assignment
- **Human Escalation** — AI-to-ticket with conversation context and multilingual intent detection
- **Feature Flag** — `isSupportTicketsEnabled()` guards sidebar, routes, actions, and API
- **Advanced Lifecycle Management** — Support `archive`, `unarchive`, and `permanent delete` operations for comprehensive ticket oversight
- **Defensive Deletion** — Enforce archival as a prerequisite for permanent ticket deletion to prevent accidental data loss
- **Activity Audit Trail** — Integrate `ticket_unarchived` and `ticket_deleted_permanent` events into the platform's activity logging system

### 💻 Dashboard & Analytics

- **Overview Dashboard** — KPI metric cards, revenue area charts, activity bar charts via Recharts
- **Dynamic Chart Loading** — `next/dynamic` for Recharts (~100-150KB savings)
- **Recharts Hydration Safety** — `ResponsiveContainer` uses `minWidth={0}`, `minHeight={0}`, and `mounted` state guards
- **Real-Time Sync** — Supabase Realtime subscriptions for live data updates

### 📊 Universal Analytics Adapter

- **9 Providers** — DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric
- **Zero-Code Switching** — `NEXT_EXTERNAL_ANALYTICS_PROVIDER` env var with factory pattern and async `import()` for tree-shaking
- **10 Event Helpers** — `trackSignup()`, `trackPurchase()`, `trackPageView()`, etc.
- **Security** — NPM SDKs (not CDN scripts), regex token validation, `https:` host validation, PII exclusion for GDPR/CCPA
- **SSR Safety** — `SSR_NOOP_ADAPTER` prevents client analytics from running on server

### 🏢 Organizations (Multi-Tenancy)

- **Multi-Org Support** — Users belong to multiple orgs with Owner, Admin, Member roles
- **Team Management** — Invite, manage, and remove members; email invitations with unique tokens and expiry
- **Org Switcher** — Sidebar dropdown for context switching
- **Feature Flag** — `isOrganizationsEnabled()` guards server actions, API routes, sidebar, and pages

### 📁 Project Management

- **Tier-Based Limits** — Free: 3, Starter: 10, Pro: unlimited; enforced at creation with disabled UI states
- **Upgrade-Path Redirection** — "Limit Reached" indicators act as direct navigation triggers to `/pricing` for streamlined conversion
- **Deletion Protection** — Mandatory `AlertDialog` confirmation for all project deletions to mitigate accidental data loss
- **Full Feature Gating** — `isProjectsEnabled()` guards server actions, API routes, sidebar, and pages
- **Independence** — Projects and Orgs are fully decoupled — disabling one has zero effect on the other

### 🛡️ Admin Panel (Super Admin)

- **16 Modules** — Users, Organizations, Analytics, Affiliates, Blog, Blog Categories, Contacts, Conversations, Knowledge Base, Legal, Newsletter, Security, System Health, Support Tickets, Waitlist, Webhooks
- **Dynamic Sidebar** — `filteredAdminItems` respects feature flags; disabled modules are stripped entirely
- **User Impersonation** — Cookie-based with 1-hour auto-expiry, audit trail, and super-admin shielding
- **Effective User ID** — `getEffectiveUserId()` for read context-switching; writes remain on super-admin's ID
- **Route Protection** — `proxy.ts` uses `SUPABASE_SECRET_KEY` (bypasses RLS) for `super-admin` verification
- **Impersonation Safety** — `PATCH /api/user/profile` uses `getEffectiveUserId()` to ensure updates target the correct user context
- **Administrative UI/UX Overhaul** — Transition contact management to high-fidelity Glassmorphism 2.0 detail views with staggered animations and improved typography
- **Identity-Aware Contact Resolution** — Automatically resolve registered user profiles (avatars, names) for contact submissions via email lookup
- **Unified Administrative Search** — Implement debounced global search and CSV data extraction across Support and Contact modules
- **Premium Admin Controls** — Integrated theme-aware status management and internal staff notes for administrative modules
- **Ticket List Consolidation** — Merges `TicketFilters` directly into `TicketList` for zero-bloat state management via URL parameters and debounced search
- **Admin UI Theme Parity** — Resolves accessibility and contrast issues in Light mode for administrative controls, ensuring a consistent premium experience across all dashboard themes
- **Registered User Identity System** — Automatically associates incoming contact submissions with registered user profiles via email lookup, displaying official Supabase avatars in the admin view
- **Impersonation UI Synchronization** — Synchronize sidebar and main content layout reflow with impersonation banner exit transitions using reactive CSS variables
- **Instantaneous Layout Transitions** — Eliminate UI jitter during session exits via `useLayoutEffect` variable management and SSR-safe style injection
- **Automated Session Lifecycle** — Synchronize manual stop actions and auto-expiry countdowns to trigger identical, high-performance UI transitions

### 🔒 Security

> Audit: [SECURITY_AUDIT.md](docs/security/SECURITY_AUDIT.md) (33 findings, all resolved) · [THREAT_MODEL.md](docs/security/THREAT_MODEL.md) (STRIDE)

- **CSRF** — Double-submit cookie with future-timestamp guard, 1-hour expiry, `httpOnly` cookie, `CSRFProvider` auto-injection
- **XSS** — `lib/security/xss.ts` input sanitization + per-request CSP nonces via `proxy.ts` with `'strict-dynamic'`
- **HSTS** — 2-year `max-age`, `includeSubDomains`, `preload`
- **Rate Limiting** — Upstash Redis with tier-based limits, circuit breaker (auto IP ban), graceful degradation
- **Webhook Verification** — HMAC-SHA256 per provider; Creem uses `timingSafeEqual`; idempotency via `webhook_logs`
- **Input Validation** — Zod factory functions with i18n errors; UUID validation on all routes
- **RLS** — 30 tables; `profiles` UPDATE locks billing columns; `invoices` INSERT requires `service_role` + `amount > 0` CHECK
- **Data Minimization** — Explicit column selection on all user-facing queries; generic error messages; PII redaction
- **Pagination** — Cursor-based (max 100) on projects/orgs/affiliates/waitlist; offset (max 200) on invoices
- **Caching** — `cachedQuery()` with `CACHE_TAGS` and tiered `CACHE_TTL`; tag-based invalidation
- **Centralized Auth** — `verifyAdmin()` + `requireUser()` / `getUser()` from `lib/auth/server`
- **GDPR** — IP anonymization via SHA-256 hashing; Sentry `sendDefaultPii` gated behind env vars
- **Resilient Drizzle** — `Proxy` for lazy connection; no module-level crashes when `DATABASE_URL` is missing

#### 🛡️ OWASP Top 10 (2025) — Full Compliance

- ✅ **A01 — Broken Access Control** — SSRF blocking via `lib/security/ssrf.ts` with 25+ unit tests
- ✅ **A02 — Security Misconfiguration** — Build-time env validation; 9 HTTP header tests
- ✅ **A03 — Supply Chain** — `npm audit` in CI; CycloneDX SBOM; Dependabot
- ✅ **A04 — Cryptographic Failures** — `lib/security/crypto.ts` replaces all `Math.random()` in server code
- ✅ **A05 — SSRF** — LLM prompt injection audit; defense-in-depth via `ssrf.ts`
- ✅ **A06 — Insecure Design** — STRIDE threat model with 6 abuse case scenarios
- ✅ **A07 — Auth Failures** — Password strength meter; universal MFA across all auth vectors
- ✅ **A08 — Data Integrity** — SRI hashes on CDN scripts; all `JSON.parse()` calls verified safe
- ✅ **A09 — Logging & Alerting** — `auth_events` append-only; `logAuthEvent()` + brute-force detection
- ✅ **A10 — Exceptional Conditions** — Fail-closed MFA, graceful rate limiter degradation, payment timeouts

### 🏗️ Codebase Modularization

- **Schema Split** — 14 domain files under `lib/db/schema/` with barrel re-export
- **Config Split** — `pricing.ts`, `app.ts`, `environment.ts` with barrel re-export
- **Circular Deps** — FK constraints between `users.ts ↔ affiliates.ts` managed via migrations + `_relations.ts`

### 📰 Newsletter System

- **Independent Domain** — `newsletter_subscribers` table decoupled from waitlist and auth
- **Public API** — `subscribeToNewsletter` server action with IP-based rate limiting and Zod sanitization
- **Idempotent Signup** — Duplicate emails return success without creating duplicates
- **Admin Management** — `/super-admin/newsletter` interface with `NewsletterTable` for subscriber oversight

### 🔧 Server Action Architecture

- **`ActionResult` Type** — Single canonical response type across all 27 server action files
- **Centralized Auth** — `requireUser()` / `getUser()` + `verifyAdmin()` across all actions
- **Error Handler** — `handleActionError()` for consistent `{ success, error }` responses
- **Activity Logging** — `logActivity()` with 36 typed `ActivityAction` strings
- **Cursor Pagination** — `{ data, nextCursor, hasMore }` on projects, orgs, affiliates, waitlist
- **Export Compliance** — `"use server"` files export only async functions

### 🔍 SEO

- **`generatePageMetadata()`** — Centralized for 25+ pages with keywords from `config.app.seo.keywords`
- **JSON-LD** — Organization, WebSite, Product, FAQ schemas
- **Auto-Generated** — `sitemap.ts`, `robots.ts`, OpenGraph, Twitter cards

### 🌐 i18n

- **3 Languages** — EN, ES, FR via `next-intl` with cookie-based locale (`NEXT_LOCALE`, no URL prefix)
- **14 Sub-Modules** — `locales/frontend/` split into domain-specific files with 40+ namespaces
- **Full Coverage** — Marketing, auth, dashboard, admin, sidebar, email, onboarding
- **Global Translation Values** — `company` and `app_name` injected via `i18n.ts` `getRequestConfig()` — no per-component prop drilling
- **100% Key Parity** — ES/FR maintain full structural sync with EN, verified by `find-missing-locale-keys.ts` + `find-missing-translations.ts`
- **Error Contextualization** — Bifurcate `Error` namespace into `GlobalError` and `DashboardError` for precise localized messaging across EN, ES, and FR
- **Feature Flag** — `config.features.i18n` toggle

### 📧 Universal Email Adapter

- **4 Providers** — SendGrid (default), Resend, Postmark, Brevo via `EMAIL_PROVIDER` env var with automatic fallback
- **13 Templates** — Welcome, Password Reset, Receipt, Trial Expiring, Purchase Confirmation, Waitlist Approved, and more
- **i18n Content** — `getEmailContent(locale)` with per-locale catalogs
- **Batch Optimization** — SendGrid: 1000/batch, Resend: 100/batch (auto-chunked), Postmark: 500/batch (auto-chunked), Brevo: sequential
- **XSS-Safe** — `escapeHtml()` sanitizes user names in HTML templates

### 📡 Real-Time

- **Broadcast Utility** — `lib/realtime/broadcast.ts` for Supabase Realtime
- **Admin Channels** — `admin-support` + `admin-conversations` for live chat sync

### 🤝 Affiliate & Referral

- **Affiliate Application** — Bento Grid UI for onboarding and metrics
- **Click Tracking** — `affiliates` table with unique codes and conversion attribution via `referrals`
- **Payout Management** — `affiliate_payouts` with status tracking
- **Atomic Payouts** — Wrap payout deduction in serializable transactions to eliminate TOCTOU race conditions and prevent data loss
- **Resilient Code Generation** — Implement 3-attempt retry loop with fresh random suffixes for referral code generation on unique constraint collisions
- **Feature Flag** — `isAffiliatesEnabled()` guards sidebar, routes, actions, API

### 📚 Documentation

- **Fumadocs** — Content in `content/docs/`; search via `createFromSource()` API route; OKLCH-themed CSS
- **OpenAPI 3.0.3** — Interactive API docs with Scalar UI
- **3 SKILL.md** — Backend, frontend, i18n architecture guides for AI agents
- **16 Workflows** — Step-by-step playbooks in `.agents/workflows/` with frontmatter per Agent Skills standard
- **CLI Setup Wizard** — Interactive 10-question terminal setup via `@clack/prompts`; generates `.env.local` with auto-generated secrets
- **Feature Flags** — `isDocsEnabled()` and `isApiReferenceEnabled()` guard routes

### 📢 Marketing Pages

- **Hero** — Animated mockups with theme-aware switching (`resolvedTheme`), gradient backgrounds, CTAs
- **Bento Grid** — Interactive hover states
- **Pricing** — Annual/monthly toggle with savings badge
- **Testimonials** — Marquee animation
- **FAQ** — Expandable accordion
- **System Status** — Public health check
- **Contact Form** — Server action + Zod validation
- **Waitlist** — Pre-launch email capture

### ♿ Accessibility

- **Global Enter Key** — All dialogs/modals trigger primary action on Enter via `onKeyDown`
- **`CornerDownLeft` Indicator** — Visual keyboard shortcut cue on all action buttons
- **ARIA Labels** — All icon-only buttons have accessible names
- **Focus Management** — Visible focus rings; WCAG AA color contrast

### ⚡ Performance

- **LazyMotion** — ~85KB bundle reduction via `domAnimation`
- **Dynamic Imports** — Recharts, PDF generation, Scalar API docs loaded on-demand
- **Server-Only** — `@react-pdf/renderer` stays server-side (~200KB savings)
- **Parallel Queries** — `Promise.all` / `Promise.allSettled` for independent operations
- **O(1) Pricing Lookups** — Lazily-initialized `Map` for reverse price-ID-to-tier resolution
- **Request-Level Caching** — React `cache()` to deduplicate DB queries during webhook bursts
- **3-Tier Indexing** — Partial index for RLS admin, 20 composites for feeds/queues/analytics, single-column for low-cardinality
- **Structured Logging** — All `console.log`/`console.error` use `@/lib/system/logger` with production no-op
- **Code Splitting** — Per-route via App Router; named imports for tree-shaking

### 🛠️ Developer Experience

- **TypeScript Strict** — Zero `any` types; `DynamicT` type for dynamic i18n keys
- **Drizzle ORM** — Type-safe SQL with schema inference
- **Zod Factory** — i18n-aware validation with `ReturnType` inference
- **shadcn/ui** — 57 component primitives (developer owns the code)
- **API Route Constants** — `lib/constants/api-routes.ts` (~30 typed URLs)
- **`isDevMode()` / `getEnvironment()`** — Centralized `NODE_ENV` access
- **i18n Scripts** — `find-missing-locale-keys.ts` + `find-missing-translations.ts` with reports

### 🧪 Testing

- **Unit Tests (Vitest)** — 69 files, 770+ tests, all passing; real code, mocked boundaries
- **Coverage** — Utilities, services, API, validation, actions (auth, billing, MFA, passkeys, projects)
- **Security Tests** — SSRF (25+ tests), cryptographic security, CSP headers
- **Payment Tests** — All 5 webhook providers, product-name-mapping, provider factory, db-sync
- **Analytics Tests** — 19 tests for token validation, SSR guards, PII protection
- **E2E (Playwright)** — 9 spec files with dual-project architecture: `chromium` (public) + `chromium-authenticated` (pre-auth flows)
- **MFA & Passkey Suites** — TOTP enrollment, QR rendering, WebAuthn interactions with headless-safe assertions
- **Mocking Principle** — "Mock boundaries, test real code" via `vi.hoisted()` and `vi.stubEnv()`

### 🔧 Infrastructure

- **oRPC Type-Safe API** — Fully typed RPC routers with `ORPCError` and i18n messaging
- **Background Jobs** — Trigger.dev and QStash for event scheduling; hourly `cleanup_expired_webauthn_challenges()`
- **Blog Schema** — `blog_categories` + `posts` with full RLS (admin CRUD + public read)
- **CI Pipeline** — `quality` job (lint + type-check) gates builds; `unit-tests` runs in parallel; `npm audit` + CycloneDX SBOM
- **Dependabot** — `.github/dependabot.yml` monitors npm weekly
- **QStash Isolation** — 6 handlers import from `lib/qstash/`, not `app/api/`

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
