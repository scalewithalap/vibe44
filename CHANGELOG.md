# Changelog

All notable changes to **AgentNative SaaS Starter** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-02-12

### 🎉 Initial Release

The first production-ready release of AgentNative SaaS Starter — the AI-Agent-Friendly boilerplate for shipping revenue-generating SaaS in days, not months.

> 💡 **What this release represents:** Over 3 months of development, security auditing, and real-world testing distilled into a single, production-grade foundation. Every feature below has been battle-tested and shipped to production environments.

---

## ✨ Features

### 🎨 UI & UX Design System

A comprehensive visual identity system built on **Glassmorphism 2.0** principles — frosted glass surfaces, spring physics animations, and a professional tri-font typography stack.

| Feature                      | Implementation                                                 | Why It Matters                                                          |
| :--------------------------- | :------------------------------------------------------------- | :---------------------------------------------------------------------- |
| **Split-Screen Auth**        | 50/50 layout: `AuthBranding` left + form right                 | Social proof during auth reduces drop-off by up to 30%                  |
| **Dynamic Social Buttons**   | Config-driven `SocialButtons` component with SVG icons         | Adding a new OAuth provider takes one config object, not a code rewrite |
| **Centralized Testimonials** | Data in `lib/testimonials.ts`                                  | Single source of truth for social proof across auth and marketing pages |
| **Testimonial Carousel**     | Auto-rotating reviews in a glassmorphic card on auth pages     | Dynamic social proof visible during signup/login for trust building     |
| **Spring Animations**        | `stiffness: 50` via `motion/react` with staggered fade-ins     | Smooth, physics-based motion that feels natural, not jarring            |
| **Brand Identity**           | Official `logo-white.png` + mesh gradients on all auth pages   | Consistent, premium branding from the first touchpoint                  |
| **High-Conversion Copy**     | Agency-focused, persuasive language on auth pages              | Guides users toward conversion with clear value communication           |
| **Crystal UI Components**    | `bg-white/5 backdrop-blur-2xl border-white/10`                 | Modern glassmorphism that signals "premium tool" not "side project"     |
| **GlowCard**                 | Animated shine, mesh gradient, colored glow effects            | Draws attention to key conversion points (pricing cards, CTAs)          |
| **Bento Grid Layouts**       | 8-column responsive grid                                       | High information density without visual overload                        |
| **Tri-Font Typography**      | Host Grotesk (Display) + DM Sans (Body) + Fragment Mono (Data) | Professional typographic hierarchy that guides the reader's eye         |
| **OKLCH Color System**       | Perceptually uniform color tokens                              | Colors look consistent across all screens — no "muddy" gradient issues  |
| **Floating Label Inputs**    | `FloatingLabelInput` component across all auth forms           | Premium input UX with animated label transitions                        |
| **Password Strength Meter**  | Visual strength indicator on signup and reset password         | Guides users toward stronger passwords with real-time feedback          |

---

### 🔐 Authentication & Authorization

Enterprise-grade authentication with multiple sign-in methods, role-based access control, and defense-in-depth security layers. All four auth flows (Login, Signup, Forgot Password, Reset Password) use a unified premium split-screen design.

| Feature                      | Implementation                                    | Why It Matters                                                                                               |
| :--------------------------- | :------------------------------------------------ | :----------------------------------------------------------------------------------------------------------- |
| **Supabase Auth**            | Email/password, magic links, OAuth                | Handles session management, token refresh, and secure cookies automatically                                  |
| **Multi-Provider OAuth**     | Google, GitHub, Discord, Apple, Twitter, and more | Users sign up with what they already use — reduces friction                                                  |
| **Row-Level Security (RLS)** | Policies on all 14+ database tables               | Data isolation at the database level — even bugs in your code can't leak other users' data                   |
| **Platform Super-Admin**     | `role = 'super-admin'` in `profiles` table        | Distinct from org roles — platform-level admin access for you (the SaaS owner)                               |
| **Organization RBAC**        | Owner, Admin, Member roles within orgs            | Granular permissions for team features                                                                       |
| **Session Management**       | Secure refresh tokens with auto-rotation          | Prevents session hijacking and handles token expiry gracefully                                               |
| **Middleware Protection**    | IP banning + circuit breaker in `proxy.ts`        | Stops brute-force attacks and persistent abusers at the edge                                                 |
| **PKCE Password Reset**      | Server-side code exchange via `/auth/callback`    | Prevents "Invalid Link" 401 errors. Auto sign-out after password update forces re-login with new credentials |
| **Unified Auth Branding**    | Reusable `AuthBranding` component across all auth | Consistent gradients, mesh animations, and testimonials on Login, Signup, Forgot & Reset Password pages      |

> 🔒 **Security depth:** Auth is protected at 4 layers: (1) Edge middleware, (2) Server Component auth checks, (3) Server Action auth checks, (4) Database RLS policies. An attacker would need to bypass all four simultaneously.

> 🔑 **PKCE Flow:** The `/auth/callback` route securely exchanges auth codes for session cookies using `@supabase/ssr`. The `/reset-password` route is excluded from `AUTH_ROUTES` in middleware to prevent premature dashboard redirects. A post-reset `signOut()` forces re-authentication with the new password.

---

### 💳 Payment System (Universal Payment Adapter)

A Strategy Pattern implementation that makes payment provider switching as simple as changing an environment variable. Supports subscriptions, one-time purchases, and usage-based billing.

| Feature                       | Implementation                                  | Why It Matters                                                               |
| :---------------------------- | :---------------------------------------------- | :--------------------------------------------------------------------------- |
| **Universal Payment Adapter** | `getPaymentProvider()` factory function         | Zero vendor lock-in. Switch providers without touching application code      |
| **Stripe Integration**        | Full subscriptions, one-time payments, webhooks | Industry standard with the broadest feature set                              |
| **Polar Integration**         | Open-source focused, EU-friendly                | Merchant of Record handles VAT/GST — no tax headaches                        |
| **Lemon Squeezy Integration** | Global tax handling, simple setup               | Merchant of Record for hassle-free international sales                       |
| **Dodo Payments**             | Emerging markets, local payment methods         | Reach customers in regions underserved by Stripe/Polar                       |
| **Creem Integration**         | Developer-first payments with MoR               | Merchant of Record with modern developer APIs                                |
| **Pricing Tiers**             | Free, Starter ($29/mo), Pro ($79/mo)            | Pre-configured in `lib/config.ts` — change prices in one place               |
| **Webhook Idempotency**       | `webhook_logs` table with `event_id` dedup      | Prevents duplicate payment processing — critical for financial integrity     |
| **Subscription Lifecycle**    | Create, upgrade, downgrade, cancel              | Full lifecycle management through the billing portal                         |
| **Usage-Based Billing**       | Credits system with atomic deduction            | `deduct_credits()` uses `FOR UPDATE` row locking to prevent race conditions  |
| **One-Time Payments**         | All three providers support single purchases    | Automatic tier upgrade based on product name (starter/pro/agency/enterprise) |
| **Customer ID Mapping**       | Stored in `profiles.customer_id`                | Enables future lookups and portal sessions without re-identification         |
| **Invoice Records**           | Auto-created on successful purchase             | Audit trail for all financial transactions                                   |

> 💡 **How the Universal Payment Adapter works:** Your application code calls `getPaymentProvider()`. This factory reads `PAYMENT_PROVIDER` from the environment and dynamically imports the correct implementation (Stripe, Polar, Lemon Squeezy, Dodo, or Creem). All providers implement the same `PaymentProvider` interface, so your business logic is provider-agnostic.

---

### 🧠 AI & Intelligence

A complete AI support infrastructure powered by Google Gemini, with RAG-based knowledge retrieval, voice chat, and real-time admin monitoring.

| Feature                        | Implementation                                              | Why It Matters                                                             |
| :----------------------------- | :---------------------------------------------------------- | :------------------------------------------------------------------------- |
| **Gemini AI Chat**             | `gemini-2.5-flash-lite` model                               | Fast inference, large context window, cost-effective for support use cases |
| **RAG Pipeline**               | `text-embedding-004` + pgvector (768 dimensions)            | AI answers are grounded in your actual documentation, not hallucinations   |
| **Knowledge Base**             | `knowledge_base` table with vector embeddings               | Admin-managed: add, edit, or remove docs and the AI instantly learns       |
| **ElevenLabs Voice Chat**      | TTS (`eleven_multilingual_v2`) + STT (`scribe_v1`)          | Users can speak to the AI and hear responses — full voice interaction      |
| **Web Audio API Playback**     | Direct Web Audio API for cross-browser audio                | Reliable playback without framework dependencies                           |
| **Lazy Conversation Creation** | DB record created on first message, not widget open         | No empty conversation records cluttering the database                      |
| **Conversation Management**    | Resume, delete, search conversations                        | Users and admins can manage the full conversation lifecycle                |
| **Embedding Config**           | `apiVersion: "v1"` required for `text-embedding-004`        | Critical configuration detail — v2 API returns errors for this model       |
| **Guest Voice Access**         | No authentication required for voice features               | Lowers the barrier for potential customers to experience AI support        |
| **Microphone Error Handling**  | User-friendly messages for permission denied, no mic, HTTPS | Graceful degradation instead of cryptic error messages                     |

---

### 🎫 Support System

Multi-channel support combining AI automation with human escalation, real-time sync, and complete conversation visibility for admins.

| Feature                        | Implementation                                     | Why It Matters                                                                    |
| :----------------------------- | :------------------------------------------------- | :-------------------------------------------------------------------------------- |
| **AI-Powered Chat Widget**     | 24/7 automated support on every page               | Instant answers reduce support ticket volume by 40-60%                            |
| **Message Deduplication**      | Client-side + event ID tracking                    | Clean conversational UI without duplicate messages on reconnect                   |
| **Real-Time Admin Broadcasts** | `admin-support` and `admin-conversations` channels | Admins see live updates without refreshing — instant awareness                    |
| **Ticket System**              | Full CRUD with status tracking and priority        | Escalated issues get human attention with full context from AI conversation       |
| **Conversation History**       | Searchable, filterable conversation list           | Both users and admins can find and review past interactions                       |
| **Human Escalation**           | AI-to-ticket workflow                              | Complex issues automatically create support tickets with conversation context     |
| **Guest Support**              | No authentication required                         | Potential customers can get help before signing up — reduces acquisition friction |
| **Supabase Realtime**          | Channel-based live message sync                    | Messages appear instantly in both the user widget and admin panel                 |

---

### 📊 Dashboard & Analytics

A data-rich dashboard with KPI cards, visualizations, and real-time data sync — designed to give SaaS founders immediate visibility into business health.

- 📈 **Overview Dashboard** — KPI metric cards showing key business metrics at a glance
- 📊 **Revenue Visualizations** — Area charts with trend lines for revenue tracking
- 📉 **Activity Tracking** — Bar charts for user engagement and feature usage
- 💰 **Recent Sales** — Transaction list with customer details and amounts
- ⚡ **Dynamic Chart Loading** — Charts are code-split with `next/dynamic` to reduce initial bundle (~100-150KB savings)
- 🔄 **Real-Time Data Sync** — Supabase Realtime subscriptions for live dashboard updates

---

### 📊 Universal Analytics Adapter

A swappable analytics layer mirroring the payment adapter pattern — switch between **9 providers** with a single env var. Built using a factory pattern with lazy loading to ensure zero bundle bloat.

| Feature                        | Implementation                                                               | Why It Matters                                                      |
| :----------------------------- | :--------------------------------------------------------------------------- | :------------------------------------------------------------------ |
| **9 Analytics Providers**      | DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric | More provider options than any competing SaaS boilerplate           |
| **Zero-Code Switching**        | `NEXT_PUBLIC_ANALYTICS_PROVIDER` env var                                     | Change providers without touching a single line of application code |
| **10 Pre-Built Event Helpers** | `trackSignup()`, `trackPurchase()`, `trackPageView()`, etc.                  | Consistent event tracking regardless of provider                    |
| **User Identification**        | `identifyUser()` + `resetAnalytics()`                                        | Supported by Mixpanel, PostHog, GA4, Umami, and Vemetric            |
| **Lazy Loading**               | Factory pattern with `require()` imports                                     | Only the active provider's code is loaded — zero bundle bloat       |
| **Auto Page Views**            | `AnalyticsProvider` component in root layout                                 | Page views tracked automatically on route changes                   |
| **CDN + NPM Support**          | CDN scripts for most, npm packages for Vercel/Vemetric                       | Best integration method per provider                                |

#### Provider Integration Matrix

| Provider      | Integration             | Script / Package                | Identify | Reset |
| :------------ | :---------------------- | :------------------------------ | :------: | :---: |
| **DataFast**  | CDN script              | `datafast.js`                   |    ✅    |  ✅   |
| **GA4**       | CDN script              | `gtag.js`                       |    ✅    |  ❌   |
| **Mixpanel**  | CDN script              | `mixpanel-2-latest.min.js`      |    ✅    |  ✅   |
| **PostHog**   | CDN script              | `posthog.js`                    |    ✅    |  ✅   |
| **Plausible** | CDN script              | `script.js`                     |    ❌    |  ❌   |
| **Pirsch**    | CDN script              | `pa.js` + `data-code`           |    ❌    |  ❌   |
| **Umami**     | CDN script              | `script.js` + `data-website-id` |    ✅    |  ❌   |
| **Vercel**    | npm `@vercel/analytics` | `<Analytics />` component       |    ❌    |  ❌   |
| **Vemetric**  | npm `@vemetric/web`     | Lazy SDK init                   |    ✅    |  ✅   |

> 💡 **Vercel** is unique: it renders a React `<Analytics />` component in `provider.tsx` (conditionally via `isAnalyticsProviderActive("vercel")`). Custom events use `track()` from the npm package. **Vemetric** uses lazy async initialization — all calls are fire-and-forget to avoid blocking the UI thread.

---

### 🏢 Organization & Teams (Multi-Tenancy)

A full multi-tenancy implementation with team management, role-based permissions, and organization switching.

- 🏗️ **Multi-Organization Support** — Users can belong to multiple organizations simultaneously
- 👥 **Team Member Management** — Invite, manage, and remove team members with role assignments
- 🔄 **Organization Switcher** — Sidebar dropdown for switching between personal and org contexts
- 📨 **Email Invite System** — Invitation flow with unique tokens and expiry
- ⚙️ **Organization Settings** — Name, slug, preferences, and member limit management
- 🔐 **Organization RBAC** — Owner, Admin, Member roles with permission-based UI rendering

---

### 🛡️ Admin Panel (Super Admin)

A comprehensive admin dashboard for platform management — no third-party admin tools needed. The global Super-Admin role (`role = 'super-admin'`) is architecturally distinct from organization-level Admin roles.

| Module                      | Route                   | Description                                                               |
| :-------------------------- | :---------------------- | :------------------------------------------------------------------------ |
| **User Management**         | `/admin/users`          | Search, filter, view metrics, manage roles and subscriptions              |
| **Organization Management** | `/admin/organizations`  | List, search, view members, and delete organizations                      |
| **Contact Submissions**     | `/admin/contacts`       | View and manage contact form submissions                                  |
| **Knowledge Base**          | `/admin/knowledge-base` | CRUD for RAG documents with Markdown editor and embedding management      |
| **Support Tickets**         | `/admin/tickets`        | Prioritized queue — admins see all tickets, users see only their own      |
| **AI Conversations**        | `/admin/conversations`  | Full history viewer for AI chat conversations                             |
| **System Health**           | `/admin/system`         | Real-time status monitoring of all connected services                     |
| **Blog CMS**                | `/dashboard/blog`       | Full CRUD editor with SEO fields, tags, and publishing workflow           |
| **Legal Generator**         | `/dashboard/legal`      | AI-powered Privacy Policy, Terms of Service, and Refund Policy generation |
| **Affiliate Manager**       | `/dashboard/affiliate`  | Partner tracking, referral metrics, and payout management                 |
| **Webhook Logs**            | `/admin` sidebar        | Complete audit trail of all incoming webhook events                       |
| **Activity Logs**           | `/admin` sidebar        | Chronological record of all admin actions                                 |
| **User Impersonation**      | `/admin/users`          | Context-switch into any user's view for debugging and support             |

---

### 🎭 Admin Impersonation

Cookie-based context-switching for super-admin user impersonation — debug customer issues by seeing exactly what they see.

| Feature                         | Implementation                                             | Why It Matters                                                            |
| :------------------------------ | :--------------------------------------------------------- | :------------------------------------------------------------------------ |
| **Cookie-Based Context Switch** | httpOnly cookie stores impersonation context               | Admin's real Supabase session stays intact — no auth token swapping       |
| **Super-Admin Only**            | Server-side role check on every start action               | Non-admins cannot initiate impersonation — enforced at the action layer   |
| **Self + Admin Protection**     | Blocks impersonation of self and other super-admins        | Prevents privilege escalation and recursive impersonation                 |
| **1-Hour Auto-Expiry**          | `IMPERSONATION_MAX_AGE_SECONDS` in `config.ts`             | Stale sessions automatically terminate — no indefinite impersonation      |
| **Full Audit Trail**            | Start/stop events logged to `activity_logs`                | Who impersonated whom, when, and for how long — complete accountability   |
| **Impersonation Banner**        | Fixed amber banner with target email and remaining time    | Impossible to forget you're impersonating — visual reminder on every page |
| **Effective User ID Pattern**   | `getEffectiveUserId()` for data-fetching context switching | All data queries respect impersonation context automatically              |

---

### 📡 Real-Time Broadcast System

A standardized Supabase Realtime implementation for live data updates across the application.

- 📻 **Broadcast Utility** — `lib/realtime/broadcast.ts` provides a consistent API for Realtime messaging
- 📊 **Admin Channels** — `admin-support` and `admin-conversations` for live admin panel updates
- 💬 **Chat Sync** — Real-time message delivery between user-facing chat widget and admin panel
- 🔌 **Supabase Realtime REST API** — Server-side broadcast integration for Server Actions and API routes

---

### 📢 Marketing & Landing Pages

A complete marketing site with conversion-optimized sections and SEO best practices.

- 🎨 **Glassmorphism 2.0 Design** — Consistent visual language across all marketing pages
- 🦸 **Hero Section** — Animated mockups with gradient backgrounds and clear CTAs
- 🧊 **Bento Grid** — Feature showcase with interactive hover states
- 💰 **Pricing Section** — Annual/monthly toggle with savings badge and tier comparison
- 💬 **Testimonials** — Marquee animation with real customer quotes
- ❓ **FAQ Accordion** — Expandable Q&A section for common questions
- 🩺 **System Status Page** — Public health check page showing service status and uptime
- 📬 **Contact Form** — Server-action-powered contact page with Zod validation and `contact_submissions` table
- 🔍 **SEO Optimization** — Full metadata, OpenGraph tags, structured data, `sitemap.xml`, and `robots.txt`

---

### 🤝 Affiliate & Referral System

Built-in referral tracking with full attribution and payout management.

- 📊 **Click Tracking** — `affiliates` table with unique referral codes and click counts
- 💰 **Conversion Attribution** — `referrals` table linking referral clicks to signups and purchases
- 💳 **Payout Management** — `affiliate_payouts` table with status tracking (pending, paid, rejected)
- 📈 **Affiliate Dashboard** — Performance metrics, earnings, and referral history

---

### 📚 Nextra Documentation System

A fully integrated self-hosted documentation site powered by **Nextra V4**, serving 19 MDX pages from the `content/` directory at the `/docs` route.

| Feature                   | Implementation                                                | Why It Matters                                                        |
| :------------------------ | :------------------------------------------------------------ | :-------------------------------------------------------------------- |
| **Nextra V4 Integration** | `content/` → catch-all `[[...mdxPath]]/page.tsx` → DocsLayout | Self-hosted docs with zero external dependencies                      |
| **19 MDX Pages**          | 5 sections: Getting Started, Features, Guides, Reference, FAQ | Comprehensive end-user and developer documentation shipped out of box |
| **`_meta.ts` Navigation** | Declarative sidebar config with section grouping              | Adding a new doc page requires only an MDX file and one meta entry    |
| **MDX Components**        | `mdx-components.tsx` at project root for custom rendering     | Code blocks, callouts, and tables render with the design system       |
| **Content Sections**      | Getting Started, Features, Security, Backend Setup, Recipes   | Covers onboarding, architecture, security, API setup, and tutorials   |

> 📖 **Adding a new doc page:** Create an `.mdx` file in `content/`, add an entry to `content/_meta.ts`, and the page is instantly accessible at `/docs/<slug>`.

---

### 🌐 Internationalization (i18n)

Full internationalization stack supporting 3 languages out of the box, with a developer workflow for adding more. All locale files are verified for **100% key parity** across `en`, `es`, and `fr`.

| Feature                    | Implementation                                                    | Why It Matters                                                   |
| :------------------------- | :---------------------------------------------------------------- | :--------------------------------------------------------------- |
| **next-intl Integration**  | `useTranslations()` + `generateMetadata()` for SSR                | Type-safe translations with server-side rendering support        |
| **3 Languages**            | English, Spanish, French (`locales/frontend/{en,es,fr}.ts`)       | Ship globally from Day 1 without additional i18n setup           |
| **Locale Switcher**        | Glassmorphism dropdown with cookie persistence                    | Users choose their language; preference persists across sessions |
| **Marketing Localization** | Hero, Pricing, Bento, Comparison, ROI sections                    | Full marketing page localization — not just UI chrome            |
| **Auth Page Localization** | Login, Signup, Forgot Password, Reset Password forms              | Complete auth flow in the user's language                        |
| **Email Localization**     | All 6 templates via `getEmailContent(locale)` TypeScript catalogs | Transactional emails in the user's language — welcome to receipt |
| **Add-Locale Workflow**    | `.agent/workflows/add-locale.md` — 6-step guide                   | Adding a new language takes minutes, not days                    |
| **Feature Flag Gated**     | `config.features.i18n` toggle                                     | Disable i18n entirely for English-only products                  |
| **Super Admin Localized**  | All admin panel pages use `useTranslations()`                     | Every admin module (users, orgs, tickets, etc.) is localized     |
| **Sidebar Localized**      | `AppSidebar`, `NavMain`, `NavUser`, `NavAdmin` localized          | Navigation labels render in the user's selected locale           |
| **100% Key Parity**        | Verified via `audit_locales.js` — 0 missing keys                  | No broken UI from missing translations in any language           |
| **Email Locale Parity**    | `locales/emails/` verified with `audit_email_locales.js`          | All 6 transactional email templates fully localized              |

---

### 📧 Email System (Universal Email Adapter)

A provider-agnostic email system with internationalized React Email templates and a content adapter pattern.

| Feature                     | Implementation                                             | Why It Matters                                                                                                                       |
| :-------------------------- | :--------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------- |
| **Universal Email Adapter** | Postmark / Resend via `EMAIL_PROVIDER` env var             | Switch email providers without code changes — same pattern as payments                                                               |
| **React Email Templates**   | 6 production templates in `lib/email/templates/`           | Type-safe, responsive emails: welcome, password-reset, subscription-confirmed, payment-receipt, trial-expiring, contact-notification |
| **i18n Content Adapter**    | `getEmailContent(locale)` + TypeScript catalogs per locale | All email templates are fully internationalized — subject lines, body copy, CTAs                                                     |
| **Locale-Resolved Content** | Sender functions accept `locale`, pass `content` prop      | Emails are sent in the user's language automatically                                                                                 |
| **Interpolation Engine**    | `interpolate(template, vars)` helper                       | Dynamic content (names, dates, amounts) inserted into localized copy                                                                 |
| **English Fallback**        | Falls back to `en.ts` when locale is unavailable           | Graceful degradation — no broken emails for unsupported languages                                                                    |
| **BaseLayout Component**    | Shared layout with consistent branding across all emails   | Professional, on-brand emails without per-template styling                                                                           |

---

### 🛠️ Developer Experience

First-class developer tooling with strict type safety, automated testing, comprehensive API documentation, and standardized code commenting.

| Feature                       | Implementation                                            | Why It Matters                                                           |
| :---------------------------- | :-------------------------------------------------------- | :----------------------------------------------------------------------- |
| **TypeScript Strict Mode**    | Zero `any` types across the codebase                      | Compile-time error catching eliminates entire categories of runtime bugs |
| **Drizzle ORM**               | Type-safe SQL queries with schema inference               | SQL-like syntax with TypeScript type safety — no surprises at runtime    |
| **Zod Validation**            | Schema validation on all API/action boundaries            | Input data is guaranteed to match expected types before processing       |
| **E2E Test Suite**            | Playwright tests for auth, admin, billing, checkout, orgs | Critical user flows are automatically tested — catches regressions early |
| **Custom Auth Fixtures**      | `authenticatedPage`, `isAuthenticated`, `testUserEmail`   | Pre-authenticated test pages for faster E2E test execution               |
| **React Hook Form**           | Form state management with Zod resolver                   | Type-safe forms with automatic validation and error display              |
| **shadcn/ui**                 | 53 component primitives (you own the code)                | No npm dependency for UI — full control over component source            |
| **ESLint + Prettier**         | Consistent code style enforcement                         | Uniform code formatting across the entire codebase                       |
| **OpenAPI 3.0.3**             | API spec with Scalar interactive UI                       | Interactive API documentation at `/docs` for testing endpoints           |
| **Standardized File Headers** | ASCII headers + architecture summaries on all page files  | Every file self-documents its purpose, route, and dependencies           |
| **12 Agent Workflow Files**   | Step-by-step playbooks in `.agent/workflows/`             | AI agents can follow reproducible procedures for common tasks            |

---

### 🤖 AI Agent Readiness (100/100 Machine Readability)

The codebase is designed from the ground up for AI-assisted development, achieving a perfect machine readability score.

- 📂 **`.agent/skills/` folder** — Backend and frontend SKILL.md files as authoritative architecture references
- 📋 **12 workflow files** — Step-by-step playbooks for common development tasks
- 📖 **JSDoc documentation** — Inline documentation on all exported components and functions
- 🧮 **Machine-readable architecture** — Typed schema, consistent patterns, zero magic
- ⚙️ **Zero hardcoded values** — All configuration centralized in `lib/config.ts`
- 🌳 **Token-efficient structure** — Modular files for surgical AI edits without loading entire codebase

---

### ⚡ Performance Optimizations

Targeted bundle size reductions and rendering optimizations for production performance.

| Optimization                | Component                             | Impact                 | Why It Matters                                                 |
| :-------------------------- | :------------------------------------ | :--------------------- | :------------------------------------------------------------- |
| **LazyMotion**              | `MotionProvider` wrapper              | ~85KB bundle reduction | Motion features loaded on-demand, not upfront                  |
| **Dynamic Chart Imports**   | `next/dynamic` for Recharts           | ~100-150KB savings     | Charts only loaded on dashboard pages                          |
| **Named Exports**           | `lib/ai/index.ts` barrel file         | Full tree-shaking      | Unused AI functions eliminated from client bundles             |
| **Server-Only Imports**     | `@react-pdf/renderer`                 | ~200KB savings         | PDF generation stays server-side, never shipped to browser     |
| **Parallelized DB Queries** | `Promise.all` for independent queries | Reduced latency        | Multiple database calls execute concurrently, not sequentially |
| **Batch Email Concurrency** | 10 emails/chunk processing            | Rate limit compliance  | Prevents email provider throttling during bulk operations      |
| **Code Splitting**          | Per-route splitting via App Router    | Minimal initial JS     | Each page loads only the JavaScript it needs                   |
| **Image Optimization**      | Next.js `Image` component             | Automatic WebP/AVIF    | Responsive images with lazy loading and format negotiation     |

---

### 🚀 Deployment

Production-ready deployment configurations for multiple hosting platforms. Deployment guides are located in the `docs/deployment/` directory.

- ☁️ **Vercel Deployment** — One-click setup with edge function support and preview deployments (`docs/deployment/VERCEL_DEPLOYMENT.md`)
- 🚂 **Railway Deployment** — Container-based deployment with Dockerfile and built-in database (`docs/deployment/RAILWAY_DEPLOYMENT.md`)
- 📋 **Environment Variable Templates** — `.env.example` with all variables documented
- 🗄️ **Database Migration Scripts** — `npm run db:push` for schema synchronization
- 🩺 **Health Check Endpoint** — `/api/health` for uptime monitoring and load balancer integration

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
| Background Jobs | Upstash QStash                                | Latest  |
| Testing         | Playwright                                    | Latest  |
| API Docs        | OpenAPI 3.0.3 + Scalar                        | Latest  |

---

## 📚 Documentation

| Document                             | Purpose                                      |
| :----------------------------------- | :------------------------------------------- |
| `README.md`                          | Product overview, architecture, quick start  |
| `GETTING_STARTED.md`                 | Zero-to-localhost setup guide                |
| `CHANGELOG.md`                       | This file — release history                  |
| `LICENSE.md`                         | Commercial source code license               |
| `docs/TECHNICAL_ARCHITECTURE.md`     | System architecture, data flows, ERD, Nextra |
| `docs/FRONTEND_ARCHITECTURE.md`      | RSC model, design system, animation engine   |
| `docs/BACKEND_SETUP.md`              | Backend service configuration                |
| `docs/FRONTEND_SETUP.md`             | Frontend development workflow                |
| `docs/SECURITY_AUDIT.md`             | Security transparency report                 |
| `docs/PAYMENT_ARCHITECTURE_AUDIT.md` | Payment system architecture and security     |
| `docs/AI_AGENT_READINESS.md`         | AI agent integration and readability report  |
| `docs/QA_STEPS.md`                   | Pre-launch testing checklist                 |

| `docs/TROUBLESHOOTING_GUIDE.md` | Common issues and debugging solutions |
| `docs/SUPABASE_SMTP_EMAIL_SETUP.md` | Custom SMTP and branded email templates |
| `docs/GOD_LEVEL_PROMPTS.md` | AI assistant prompt library |
| `docs/deployment/VERCEL_DEPLOYMENT.md` | Vercel deployment guide |
| `docs/deployment/RAILWAY_DEPLOYMENT.md` | Railway deployment guide |
| `content/*.mdx` (19 pages) | Self-hosted Nextra docs at `/docs` |

---

## 🔒 Security

AgentNative passed a comprehensive security audit with **no critical vulnerabilities found**:

| Security Layer           | Implementation                                 | Protection Against                                         |
| :----------------------- | :--------------------------------------------- | :--------------------------------------------------------- |
| **Input Sanitization**   | Zod validation on all user inputs              | SQL injection, XSS, malformed data                         |
| **CSRF Protection**      | Built into Server Actions by default           | Cross-site request forgery                                 |
| **Rate Limiting**        | Upstash Redis at edge with tier-based limits   | DDoS, brute force, credential stuffing                     |
| **Circuit Breaker**      | Auto IP ban after 5 violations in 5 minutes    | Persistent attackers and automated scanners                |
| **Webhook Verification** | HMAC-SHA256 signature validation               | Forged webhook attacks, replay attacks                     |
| **Session Security**     | Secure cookies with auto-refresh               | Session hijacking, token theft                             |
| **RLS Policies**         | Applied on all 14+ tables                      | Multi-tenant data isolation                                |
| **CSP Headers**          | Strict `Content-Security-Policy`               | XSS, code injection, clickjacking                          |
| **Admin Audit Logging**  | `activity_logs` table                          | Accountability and forensic analysis                       |
| **Platform Super-Admin** | `role = 'super-admin'` distinct from org admin | Role separation between platform and tenant administration |

> 🔒 Full details in [SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md)

---

## 🔧 Role Terminology

Throughout the codebase and documentation, roles follow a strict naming convention:

| Role          | Scope        | Value in DB     | Description                                          |
| :------------ | :----------- | :-------------- | :--------------------------------------------------- |
| `super-admin` | Platform     | `'super-admin'` | Global platform owner — distinct from org roles      |
| `admin`       | Organization | Org membership  | Organization-level admin — manages team and settings |
| `member`      | Organization | Org membership  | Standard organization member                         |
| `owner`       | Organization | Org membership  | Organization creator — full org admin with ownership |
| `user`        | Platform     | Default         | Standard authenticated user                          |

> ⚠️ **Important:** The platform-level `super-admin` role uses the hyphenated format (`super-admin`, not `super_admin`). All RLS policies, code references, and documentation use this consistent format.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
