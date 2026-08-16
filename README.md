# ⚡ Vibe44

> **The only 100% AI-Agents-Native Next.js Boilerplate.**
> The ultimate Next.js starter kit to launch your AI SaaS or Startup or any other web app, and hit your first revenue milestone really faster. Just build, ship & monetize. Built on Next.js 16, Supabase, and a Universal Payment Core.

[![License: Commercial](https://img.shields.io/badge/License-Commercial-blue.svg)](LICENSE.md)
[![Next.js](https://img.shields.io/badge/Next.js-16+-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue)](https://www.typescriptlang.org/)

---

## Table of Contents

1. [Why Vibe44?](#-why-vibe44)
2. [Who Is This For?](#-who-is-this-for)
3. [Architecture](#-architecture)
4. [Features](#-features)
5. [Tech Stack](#️-the-stack)
6. [Quick Start](#-quick-start)
7. [Project Structure](#-project-structure)
8. [Documentation](#-documentation-index)
9. [Competitive Comparison](#️-how-vibe44-compares)
10. [License](#-license)
11. [Support](#-support)

---

## 🚀 Why Vibe44?

Most boilerplates ship a landing page and a Stripe integration. You architect everything else from scratch. **Vibe44 is the complete** **production-grade** **infrastructure layer your product runs on** — engineered with ❤️ by Alap Putatunda (Scale with Alap) to help you build & ship your AI SaaS/Startup or web app in weeks instead of months.

> 💡 Every line of code exists because it solves a real problem between "idea" and "a ready product." Nothing vanity. Everything velocity.

| Problem                      | Real-World Cost                                                   | Vibe44 Solution                                                                                                                                                           |
| :--------------------------- | :---------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 💸**Payment vendor lock-in** | Migrations cost 50+ engineering hours                             | **Universal Payment Adapter** — swap 5 providers with one env var. Zero code changes.                                                                                     |
| 🌐**Expensive AI Tokens**    | AI burns massive tokens analyzing large codebases                 | **Graphify Knowledge Graph** — Built-in AST mapping cuts AI token usage by up to 71.5x.                                                                                   |
| 🎨**Generic UI**             | Users judge in ~50ms (Google research). Generic = "side project." | **Glassmorphism 2.0** — crystal surfaces, spring physics, tri-font typography, collapsible nested navigation, and fully localized marketing forms. Premium from pixel #1. |
| ⚖️**Expensive legal**        | $2,000–5,000+ for Privacy Policy + Terms                          | **AI Legal Generator** — Gemini-powered, versioned, consent-tracked.                                                                                                      |
| 🧠**No AI infra**            | Chat + RAG + voice = 2–4 weeks from scratch                       | **Gemini Chat + RAG + ElevenLabs/Murf Voice** — multi-turn, pgvector embeddings, 29+ language voice. Day 1.                                                               |
| 🔒**Security afterthought**  | ~47% of cyberattacks target small businesses (Verizon DBIR)       | **Enterprise security from Day 1** — RLS on 32 SQL tables, edge + 56+ route-level rate-limited API route files, circuit breaker, OWASP Top 10 (2025) compliant.           |
| 🤖**AI tools hallucinate**   | No architectural context = broken code                            | **Agent-Native Architecture** — `AGENTS.md`, `CLAUDE.md` (for Claude Code), along with the `.agents/` folder (skills, workflows) = zero hallucination.                    |

## 💎 Stack Value Breakdown

Built this yourself? Here's what you'd pay for each module separately:

| Component                       | Market Value | Why                                                           |
| :------------------------------ | :----------- | :------------------------------------------------------------ |
| **Enterprise Auth (RBAC)**      | $500+        | Multi-tenancy, roles, invitations, sessions — pre-configured  |
| **Universal Payment Adapter**   | $2,000+      | Unified interface for 5 providers. Months saved.              |
| **AI Chat + RAG Pipeline**      | $1,500+      | Vector embeddings, retrieval, chat UI with optimistic updates |
| **ElevenLabs Voice**            | $800+        | Real-time TTS/STT with audio wave visualization               |
| **super-admin Dashboard & CMS** | $1,000+      | Full CRUD for users, tickets, content. Not a DB viewer.       |
| **OWASP Security Audit**        | $3,000+      | Published PDF for enterprise sales closings                   |
| **Total Value**                 | **$8,800+**  | **You pay: $197** (Starter) — **96.74% off**                  |

---

## 🎯 Who Is This For?

### 🏗️ Solo Founders & Indie Hackers

Product idea + limited time. Need production infra on Day 1 to focus on core business logic.

**You get:** Auth, payments, AI chat, super-admin panel, legal docs, deployment — pre-wired. Add your feature. Ship.

### 👥 Small Teams (2–5 Devs)

Skip the "infrastructure sprint." Go straight to feature development. Need a codebase everyone can onboard to fast.

**You get:** AI-readable architecture docs, 18 workflow playbooks, typed everything, super-admin dashboard your non-technical co-founder uses from Day 1.

### 🏢 Agencies & Consultancies (5+ Devs)

Build SaaS for clients. Need a reusable, white-label foundation. Each project: 3 weeks, not 3 months.

**You get:** Unlimited deployed products per license. Rebrand via `lib/config.ts` in 5 minutes. Swap payment providers per client. One-click deploy.

---

## 🏛️ Architecture

RSC + Server Actions architecture. Minimal client JavaScript. Server does the heavy lifting. Database enforces security at the row level.

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                              VIBE44 ARCHITECTURE                                     │
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                      │
│   ┌──────────────┐     ┌──────────────────┐     ┌──────────────────┐                 │
│   │   Browser    │────→│  Next.js 16      │────→│   Supabase       │                 │
│   │   (React 19) │     │  (App Router)    │     │   (PostgreSQL)   │                 │
│   └──────────────┘     └──────────────────┘     └──────────────────┘                 │
│          │                      │                         │                          │
│          │                      ├─────────────────────────┼──────────────┐           │
│          │                      │                         │              │           │
│          ▼                      ▼                         ▼              ▼           │
│   ┌──────────────┐     ┌──────────────────┐     ┌──────────────┐ ┌──────────────┐    │
│   │  Supabase    │     │   Payment        │     │   Gemini     │ │   Upstash    │    │
│   │  Auth + RLS  │     │   Providers      │     │   AI + RAG   │ │ Redis/QStash │    │
│   └──────────────┘     └──────────────────┘     └──────────────┘ └──────────────┘    │
│                               │                        │                             │
│                               ▼                        ▼                             │
│                        ┌──────────────────┐     ┌──────────────┐                     │
│                        │   Webhooks       │     │  ElevenLabs  │                     │
│                        │  (Idempotent)    │     │  + Murf AI   │                     │
│                        └──────────────────┘     └──────────────┘                     │
│                                                                                      │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

### 🔄 Request Lifecycle

1. **Browser** → Next.js route
2. **Middleware** (`proxy.ts`) → IP ban → rate limit (fail-closed in production) → HMAC-bound CSRF (1-hour TTL, authenticated page-route seeding) → session refresh → MFA enforcement (fail-closed) → feature flag redirect → route auth
3. **Server Component** → renders with Supabase data (RLS-enforced isolation)
4. **Server Actions** → auth check → Zod validation → Drizzle query → `revalidatePath()` + `revalidateTag(..., "max")`
5. **Webhooks** → HMAC-SHA256 verified → durable event ID required → retry-safe `webhook_logs` claim → provider-resource upsert/dedup → synced to DB

**Performance posture:** Production config avoids unstable Next.js flags; independent reads parallelize via `Promise.all()`; Drizzle reads use explicit projections; webhook super-admin lists clamp to 100 rows; hydration-stable `ChartContainer`; fixed-aspect `next/image` assets preserve intrinsic ratios with explicit auto sizing; above/below fold hybrid rendering via client-side dynamic loading (`BelowFoldSections.tsx`) cuts main-thread blocking time; CSS-native glassmorphic avatars replace remote HTTP avatar requests to eliminate DNS/network bottlenecks; health check and liveness validation is highly optimized using database-free config checks (`lib/jobs/config.ts`).

---

## ✨ Features

### 💳 Universal Payment Adapter

Vendor lock-in is dead. Switch providers with **one env var** — zero code changes.

| Provider          | Config          | Best For                 | Tax Handling       |
| :---------------- | :-------------- | :----------------------- | :----------------- |
| **Stripe**        | `stripe`        | Global, full-featured    | You handle         |
| **Polar**         | `polar`         | Open-source, EU-friendly | Merchant of Record |
| **Lemon Squeezy** | `lemon-squeezy` | Simple global tax        | Merchant of Record |
| **Dodo**          | `dodo`          | Emerging markets         | Merchant of Record |
| **Creem**         | `creem`         | Global tax compliance    | Merchant of Record |

Average SaaS changes payment providers at least once in 3 years. Traditional migration = weeks. Vibe44:

```bash
PAYMENT_PROVIDER=polar  # Was "stripe". Done.
```

**Built-in security:**

- ✅ Webhook idempotency via `webhook_logs` (success skips, active processing skips, failed/stale processing retries)
- ✅ Provider-resource idempotency via unique `(provider, provider_subscription_id)` and `(provider, provider_payment_id)` indexes
- ✅ Decoupled Billing Architecture — `TIER_IDS` central registry eliminating hardcoded tiers
- ✅ Dynamic Usage Limits — Render tier constraints (projects, team members, API requests, storage) directly from central pricing configs
- ✅ Upgrade Guard Hardening — Intelligently hide "Upgrade Plan" buttons for users already on the most expensive plan
- ✅ Paid product-name mapping — config-driven `highIntentAliases` per tier (e.g. `business`, `agency`, `enterprise`) resolve provider product names to the correct tier without hardcoded keyword lists
- ✅ Digital Product Fulfillment — Secure downloads decoupled from tier-granting logic
- ✅ HMAC-SHA256 signature verification on every webhook
- ✅ Replay protection with timestamp validation
- ✅ Same-origin checkout/portal redirects via allowlisted return paths
- ✅ Generic billing API errors with provider details retained server-side
- ✅ Impersonation-aware REST billing routes via `getEffectiveUserId()` parity with Server Actions
- ✅ Provider readiness checks — selected-provider secrets and active paid-tier product IDs validated from one helper
- ✅ Fail-closed paid account deletion — every active-like provider subscription is canceled by stored provider before storage, waitlist, profile, or Auth deletion proceeds
- ✅ Guest Checkout — public checkout creates provider sessions only; subscription users are provisioned from verified webhook completion, and digital products use email/token fulfillment
- ✅ Subscription Cancellation — AlertDialog with "Canceling" badge + period-end banner
- ✅ Lifetime Access Rendering — Dynamic active subscription state for lifetime purchases
- ✅ Atomic credit deduction with PostgreSQL `FOR UPDATE` row locking
- ✅ Token-Based Fulfillment — Secure signed download links for digital products
- ✅ Independent billing toggles — credits and seats independently enabled; seat billing auto-disables when orgs disabled

### 🎨 Glassmorphism 2.0 — Crystal UI Design System

Looks like you had a dedicated design team. You didn't.

| Element                        | Implementation                                               | Why                                              |
| :----------------------------- | :----------------------------------------------------------- | :----------------------------------------------- |
| **Crystal Surfaces**           | `bg-white/5 backdrop-blur-2xl border-white/10`               | Depth without heaviness — premium feel           |
| **Touch-First UI**             | Strict 44px tap targets, iOS safe-zones (`min-h-dvh`)        | Native mobile app feel on the web                |
| **GlowCard**                   | Animated shine, mesh gradient, colored glow                  | Conversion-point attention magnet                |
| **Spring Animations**          | `stiffness: 50`, staggered fade-ins via `motion/react`       | Alive and responsive, not janky                  |
| **Bento Grids**                | 8-column responsive system                                   | High info density, zero overload                 |
| **Tri-Font Stack**             | Space Grotesk + DM Sans + Fragment Mono                      | Professional hierarchy that guides the eye       |
| **Split-Screen Auth**          | `AuthBranding` left + form right                             | Social proof during auth reduces drop-off        |
| **OKLCH Colors**               | Perceptually uniform tokens                                  | No "muddy" gradients across screens              |
| **Emoji Loader**               | Spinning `⏳` replaces spinner icons                         | Distinctive, lightweight, consistent             |
| **Pixel-Perfect Mobile**       | `px-4 md:px-8 max-w-7xl` standardized + adaptive align       | Consistent boundaries, no layout drift           |
| **Theme-Aware Logos**          | `dark:hidden` / `hidden dark:block` conditional render       | Brand integrity across light and dark modes      |
| **Collapsible Nav**            | Animated dropdown sub-links on Home (hover + tap)            | Clean header with deep navigation hierarchy      |
| **Localized Forms**            | Newsletter inputs use `next-intl` translation keys           | End-to-end i18n across all marketing surfaces    |
| **Sidebar Hover Isolation**    | Scoped `group/name` namespaces (`group/text`, `group/theme`) | CSS-safe child animations without parent leakage |
| **Collapsed Sidebar Branding** | Theme-aware compact icons in `collapsible=icon` mode         | Professional brand identity at every density     |
| **Bifurcated Errors**          | `GlobalError` (Public) vs `DashboardError` (Protected)       | Context-aware recovery paths for better UX       |

> 💡 Built on Tailwind v4 CSS custom properties. Override any design token in global CSS — no component files touched.

### 🌐 Search & Answer Engine Optimization (SEO & AEO)

Engineered for both traditional search indexing and modern AI answer engines:

- 🖼️ **Social Sharing Preview** — `public/opengraph.webp` (1200x630) generates high-contrast OpenGraph and Twitter cards across X/Twitter, LinkedIn, Facebook, Slack, Discord, WhatsApp, Telegram, and iMessage.
- 🤖 **AEO Structured Data** — Emits `WebSite`, `SoftwareApplication`, `Organization`, and `FAQPage` JSON-LD schemas on marketing surfaces for Google Rich Snippets, Perplexity, and ChatGPT search.
- 🔍 **AI Search Crawler Rules** — `app/robots.ts` includes rule groups for `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `anthropic-ai`, `Google-Extended`, `Applebot-Extended`, `cohere-ai`, `Diffbot`, and `Bytespider`.
- 📄 **LLM Context Files** — Standardized `public/llms.txt` and `public/llms-full.txt` files provide machine-readable documentation, route indexes, and architecture summaries for AI agents and LLM scrapers.
- 🗺️ **Dynamic Sitemap** — `app/sitemap.ts` indexes all public routes, docs, and published blog posts with graceful offline build fallbacks.

### ⚖️ AI Legal Compliance Engine

Traditional cost: $2,000–5,000+ in legal fees. Vibe44 includes AI-powered generation:

- 📄 **Privacy Policies** — GDPR, CCPA, PIPEDA compliant
- 📄 **Terms of Service** — Liability, acceptable use, termination clauses
- 📄 **Refund Policies** — Subscription + one-time purchase coverage
- 🔄 **Version Control** — Every document versioned per `type + locale`; supported types are `privacy_policy`, `terms_of_service`, `cookie_policy`, and `refund_policy`
- ✅ **Consent Tracking** — `user_legal_consents` tracks agreement timestamps

> ⚠️ AI-generated legal docs are a starting point. Have a lawyer review before going live with sensitive data (health, finance, children).

### 🧠 AI-Powered Support & RAG Knowledge Base

Complete AI support infrastructure — chat to knowledge base:

| Feature                 | Technology                           | Description                                                         |
| :---------------------- | :----------------------------------- | :------------------------------------------------------------------ |
| **100+ Language Chat**  | Gemini 3.5 Flash                     | Detects input language, responds in kind                            |
| **AI Intent Detection** | Gemini `classifyIntent()`            | Escalation, priority classification — any language                  |
| **RAG Pipeline**        | `gemini-embedding-2` + pgvector      | Semantic search with strict 3072-dim pgvector verification          |
| **Multilingual Voice**  | ElevenLabs/Murf TTS + ElevenLabs STT | Voice conversations with speech output and ElevenLabs transcription |
| **Voice Boundary**      | Adapter factory + SSRF guard         | Murf `audioFile` URLs are sanitized before server-side fetches      |
| **Real-Time Sync**      | Supabase Realtime Broadcasts         | Live sync between user widget and super-admin                       |
| **Lazy Creation**       | Server Actions                       | Conversations created on first message — zero empty records         |
| **Escalation**          | Support Tickets                      | AI escalates complex issues to human queue                          |
| **Lifecycle**           | Archive / Unarchive / Delete         | Full management flow with defensive deletion safeguards             |
| **UX Polish**           | Granular Loading States              | Per-ticket UI feedback prevents universal dashboard blocking        |
| **Guest Access**        | localStorage persistence             | Non-auth users chat with history preserved                          |
| **Ownership Guard**     | Drizzle owner lookup                 | Authenticated conversation IDs are resolved by effective user       |

### 🤝 Affiliate & Referral System

Built-in referral tracking with full attribution:

- **Tracked Links** - approved affiliates use `/api/affiliate/track` links that set 30-day attribution cookies before redirect.
- **Conversion Attribution** - payment providers pass referral ID and buyer user ID so self-referrals and expired referrals are rejected before commission credit.
- **Privacy-Minimized Clicks** - IP addresses and browser user agents are hashed before referral persistence.
- **Payout Profile** - affiliates select Wise, PayPal, or Payoneer during registration; payout method and email are stored on `affiliates`.
- **Payout Management** - `affiliate_payouts` uses the stored payout profile, `config.affiliate.minimumPayoutThresholdInCents`, serializable deduction, and pending-only completion.
- **Dashboard** - affiliates view performance metrics without raw tracking identifiers.

### 📊 Dashboard Analytics

- **Overview Dashboard** — KPI metric cards, revenue area charts, activity bar charts
- **Dynamic Chart Loading** — `next/dynamic` for Recharts (~100-150KB savings)
- **Real-Time Sync** — Supabase Realtime subscriptions

### 🛡️ super-admin Dashboard (17 Modules / Super-Admin RBAC)

Full-featured super-admin panel at `/super-admin` — no third-party tools. All 17 modules feature standardized Glassmorphism 2.0 `CardHeader` layouts, client-side filtering, and unified CSV export.

- 👥 **User Management** — Search, metrics, roles, subscription status, org hierarchy badges, deletion (via centralized `account-deletion` service), super-admin shielding, and automatic waitlist-to-profile metadata synchronization.
- 🏢 **Organization Management** — List, search, members, deletion
- 💳 **Transaction Management** — Unified dashboard for all recurring subscriptions and one-time purchases with granular statuses, intelligent product-name resolution, and CSV exports.
- 📈 **Affiliate System** — Referral code tracking, click metrics, payout status management
- 📬 **Contact Submissions** — Premium Glassmorphism 2.0 interface with status tracking, identity-aware avatar resolution for registered users, CSV export, defensive deletion dialogs, and interactive 'Reply to Sender' / 'Copy Message' actions
- 🎫 **Support Tickets** — Human support queue with priority management, advanced lifecycle (Archive/Delete), and granular loading states
- 💬 **Conversation Monitoring** — AI chat history oversight and sentiment analysis
- 📚 **Knowledge Base** — CRUD for RAG documents with Markdown editor + embedding management
- 📊 **Analytics Dashboard** — KPI cards, revenue area charts, and geographic distribution
- 📝 **Blog & CMS** — Full CRUD for articles and categories with SEO fields and publishing workflow
- 🛡️ **Security Dashboard** — `auth_events` stat cards, event table, severity badges, brute-force alerts
- 📜 **Legal Document Generator** — AI-powered generation and versioning of compliance docs
- 📰 **Newsletter Management** — Subscriber CRUD, source tracking, and list export
- ⏱️ **Waitlist Management** — Early-access queue management, bulk approval, and localized transactional emails (persisted via `locale` metadata).
- 🔗 **Webhook Operations** — Real-time event logging, status monitoring, and replay history
- 📊 **System Health** — Real-time service status, database metrics, uptime monitoring
- 🔄 **User Impersonation** — Cookie-based "view as user" with read/write isolation, UI safeguards, 1-hour auto-expiry, and instantaneous layout synchronization via reactive CSS variables to eliminate UI jitter during transitions

### 🔒 Enterprise Security (Baked In, Not Bolted On)

Security isn't a feature you add later. It's in every layer:

| Layer                    | Implementation                                                                                                                                                                                                                  | Protects Against                                         |
| :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------- |
| **RLS**                  | Policies on all 32 tables                                                                                                                                                                                                       | Data isolation between users/tenants                     |
| **API Key Hashing**      | SHA-256 with salt + prefix-only storage                                                                                                                                                                                         | Zero plaintext exposure of developer keys                |
| **Edge Rate Limiting**   | Upstash Redis at middleware; fail-closed in production                                                                                                                                                                          | DDoS, brute force, credential stuffing                   |
| **Circuit Breaker**      | Auto IP ban after 5 violations                                                                                                                                                                                                  | Persistent attackers                                     |
| **CSP Headers**          | Nonce-based via `proxy.ts` + `'strict-dynamic'`                                                                                                                                                                                 | XSS, code injection, clickjacking                        |
| **Webhook Verification** | HMAC-SHA256 signature validation                                                                                                                                                                                                | Forged webhook attacks                                   |
| **Input Validation**     | Zod i18n-aware factories for bodies, params, and query strings                                                                                                                                                                  | SQLi, XSS, malformed data                                |
| **Error Containment**    | Generic translated API/action failures; no Zod `flatten()` payloads or raw provider errors                                                                                                                                      | Schema disclosure, noisy UX, support escalations         |
| **Session Management**   | Supabase Auth with auto-refresh                                                                                                                                                                                                 | Session hijacking, token expiry                          |
| **Email Verification**   | Intermediate confirmation page (`/confirm-email`), server-side PKCE verification, and fail-closed middleware enforcement                                                                                                        | Email scanner/prefetcher OTP consumption                 |
| **QStash Security**      | Triple-guard bypass constraints (`QSTASH_ALLOW_DEV_BYPASS`)                                                                                                                                                                     | Unauthorized background job execution                    |
| **Step-Up Auth**         | Server-side password re-verification via `FormData` for high-risk actions (MFA disablement) to prevent log leakage                                                                                                              | Account takeover, log-exposure of secrets                |
| **AAL Enforcement**      | Middleware blocks `/dashboard` until TOTP done; administrative bypassing restricted to secure server actions                                                                                                                    | MFA bypass                                               |
| **WebAuthn Auditing**    | Challenge lifecycle persistence (`status`) creates immutable audit trails for passkey events                                                                                                                                    | Repudiation of authentication events                     |
| **CSRF Protection**      | HMAC-bound double-submit cookie with root-level client context, authenticated page-route token seeding,`csrfFetch()` for browser mutations, and same-origin oRPC CSRF headers; guest chat remains public only without a session | Cross-site request forgery                               |
| **Impersonation State**  | HMAC-signed `impersonation-context` cookie with read-time super-admin/target revalidation                                                                                                                                       | Local cookie tampering and stale target privilege drift  |
| **SSRF Protection**      | `lib/security/ssrf.ts` blocks private IPs, metadata, and provider-returned Murf audio URLs                                                                                                                                      | Server-Side Request Forgery                              |
| **XSS Protection**       | `lib/security/xss.ts` input sanitization + CSP nonces                                                                                                                                                                           | Cross-site scripting (XSS)                               |
| **Crypto Security**      | `lib/security/crypto.ts` — zero `Math.random()` in server code                                                                                                                                                                  | Predictable token generation                             |
| **Credit Guard**         | `p_amount > 0` check in `deduct_credits()`                                                                                                                                                                                      | Credit inflation via negatives                           |
| **Profiles Lock**        | RLS blocks 6 billing fields from user UPDATEs                                                                                                                                                                                   | Privilege escalation                                     |
| **Cursor Pagination**    | All super-admin queries cursor-based                                                                                                                                                                                            | Memory exhaustion                                        |
| **Invoice Lockdown**     | INSERT restricted to `service_role` + `amount > 0` CHECK                                                                                                                                                                        | User-fabricated or negative invoices                     |
| **Storage Scoping**      | `post-images` INSERT scoped to user folder; upload object extensions derive from validated MIME type                                                                                                                            | Cross-user file uploads and active-content confusion     |
| **Avatar Storage**       | `api/user/avatar` uses service role client for presigned URL generation and file deletion, bypassing `storage.objects` RLS after session identity validation                                                                    | Storage RLS blocking avatar uploads                      |
| **CI Build Gating**      | `build: needs: [quality]` — lint + type-check first                                                                                                                                                                             | Deploying broken code                                    |
| **Deletion Safety**      | Mandatory `AlertDialog` confirmation guards + fail-closed paid account deletion                                                                                                                                                 | Prevents accidental data loss and paid entitlement drift |
| **Explicit Projections** | Explicit column projection across Drizzle `.select()` and `.returning()`                                                                                                                                                        | Unintended column leaks (hashes, internal IDs)           |
| **Legal API Hardening**  | Zod enum parameter validation with zero user input reflection in errors                                                                                                                                                         | Content injection, enum enumeration, stack fingerprinting|
| **Structured Logging**   | `@/lib/system/logger` (`log.error`) + Sentry `captureError` replacing `console.error`                                                                                                                                            | Unmonitored runtime exceptions and log stream fragmentation|
| **Resource Gating**      | Tier-based limits enforced in UI + server-side                                                                                                                                                                                  | Prevents resource exhaustion                             |

> 🔒 **Zero critical vulnerabilities.** Full OWASP Top 10 (2025) compliance. See [SECURITY_AUDIT.md](docs/security/SECURITY_AUDIT.md) · [THREAT_MODEL.md](docs/security/THREAT_MODEL.md)

#### 🛡️ OWASP Top 10 (2025) — Full Compliance

| Category                          | Implementation                                                                                                 |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------- |
| **A01** Broken Access Control     | SSRF validator (`lib/security/ssrf.ts`) — blocks private IPs, cloud metadata, non-HTTP schemes; 25+ unit tests |
| **A02** Security Misconfiguration | Build-time env validation (`scripts/validate-config.ts`); 9 HTTP header tests                                  |
| **A03** Supply Chain              | `npm run security:audit` in CI; CycloneDX SBOM via `npm run sbom`; Dependabot; `.npmrc` audit config           |
| **A04** Cryptographic Failures    | `lib/security/crypto.ts` replaces all `Math.random()` in server code; 12-secret key rotation                   |
| **A05** SSRF                      | LLM prompt injection audit; SSRF defense-in-depth via `ssrf.ts`                                                |
| **A06** Insecure Design           | STRIDE threat model with 6 abuse case scenarios                                                                |
| **A07** Auth Failures             | Password strength meter; universal MFA; server-side step-up auth via `FormData`                                |
| **A08** Data Integrity            | SRI hashes on CDN scripts; 11 `JSON.parse()` calls verified safe                                               |
| **A09** Logging & Alerting        | `auth_events` append-only table; `logAuthEvent()` + brute-force detection; Security Dashboard                  |
| **A10** Exceptional Conditions    | Fail-closed MFA and production rate limiting, payment timeout handling, graceful shutdown                      |

### 💸 Pricing (One-Time Payment — No Subscriptions, Ever)

One-time purchase. No monthly fees. No per-seat SaaS tax. Pay once, own forever, deploy unlimited projects.

👉 Check our **[Pricing page](https://vibe44.com/#pricing "https://vibe44.com/#pricing")** for detailed tier breakdowns (Starter, Growth, Agency), ROI calculations, and latest infrastructure cost-benefit analysis in `PRICING.md`.

### 🤖 Agent-Native Architecture (100/100 Machine Readability)

Designed from the ground up for AI-assisted development. Your AI coding agent (Cursor, Trae, Copilot, Windsurf, Gemini CLI, Claude Code, Antigravity, Codex, Jules) reads `.agents/` and immediately understands your entire architecture:

```
AGENTS.md                               # Root agent instruction contract
CLAUDE.md                               # Persistent instruction manual for Claude Code
.agents/
├── rules/
│   └── system-prompt.md                # Always-on system prompt (role, anti-hallucination, verification)
├── skills/
│   ├── backend/SKILL.md    # Backend architecture bible
│   ├── frontend/SKILL.md   # Frontend design system bible
│   └── i18n/SKILL.md       # i18n namespace routing & locale architecture
└── workflows/
    ├── add-feature.md          # End-to-end feature building
    ├── add-api-route.md        # API route with auth + validation + rate limiting
    ├── add-ui-component.md     # Glassmorphism 2.0 component creation
    ├── add-payment-provider.md # Payment provider integration (strategy pattern)
    ├── add-ai-provider.md  # AI provider integration (AIProvider interface)
    ├── add-email-provider.md # Email provider integration (EmailProvider interface)
    ├── add-email-template.md   # React Email + i18n + provider adapter
    ├── add-locale.md           # Language addition across 14 sub-modules
    ├── add-oauth-provider.md   # Social auth provider setup
    ├── database-migration.md   # Schema change + migration + RLS
    ├── debugging.md            # Systematic debugging with Sentry + logs
    ├── security-audit.md       # OWASP-aligned security review
    ├── testing.md              # Vitest unit + Playwright E2E
    ├── deploy.md               # Vercel / Railway deployment (auto-invocation disabled)
    ├── remove-org-feature.md   # Safe org feature removal (auto-invocation disabled)
    └── remove-mock-data.md     # Production data cleanup (auto-invocation disabled)
```

- 🎯 **Zero hallucination** — AI reads your actual schema, not guessed table names; `<investigate_before_answering>` XML tags enforce read-before-answering
- 🎯 **Knowledge Graph Navigation** — Built-in Graphify MCP integration maps your entire AST, allowing AI to query codebase relationships directly.
- 🎯 **Pattern consistency** — Every new feature follows established conventions
- 🎯 **Token efficiency** — Modular files + progressive disclosure = AI reads only what's relevant
- 🎯 **Workflow automation** — `"/add-feature"` triggers a proven playbook; all 18 workflows include standardized frontmatter (`name`, `description`, `argument-hint`)
- 🎯 **Safety-first** — Destructive workflows (deploy, migration, removal) include `disable-model-invocation: true` to prevent accidental agent execution
- 🎯 **Verification mandate** — System prompt requires `tsc --noEmit`, test suite run, and build confirmation before marking work complete

### 📰 Newsletter System

Independent newsletter subscription infrastructure — decoupled from waitlist and auth:

- 📧 **Public Subscription** — `subscribeToNewsletter` server action with IP-based rate limiting and Zod input validation
- 🔁 **Idempotent Signup** — Duplicate email submissions return success without creating duplicate records
- 📊 **Source Tracking** — `source` column tracks subscription origin (`website`, `landing_page`, `footer`)
- 🛡️ **Super-Admin Management** — Dedicated `/super-admin/newsletter` interface with subscriber CRUD and oversight
- ⚙️ **13 i18n Templates** — Welcome, Password Reset, Receipt, Trial Expiring, Purchase Confirmation, Waitlist Approved, Onboarding Day 3, Org Joined, Credits Low, Payment Failed, Weekly Digest, and more.
- 🎨 **Brand-Consistent UI** — `NewsletterForm` component with `motion/react` success/error states and `next-intl` label resolution

### 🏢 Multi-Tenancy & Organizations

Built-in team/org system with role-based access:

- 🏗️ **Organizations** — Create, manage, invite members
- 👤 **RBAC** — Owner, Admin, Member with granular permissions
- 📨 **Invitations** — Email-based with acceptance flow
- 🔄 **Context Switching** — Personal ↔ org contexts
- 📊 **Member Limits** — Configurable per subscription tier
- 🔀 **Feature Flags** — Orgs and Projects independently toggleable; disabling one has zero effect on the other
- 💺 **Seat Billing** — `isSeatsEnabled()` auto-returns `false` when orgs disabled (seats are per-org)

### 🛠️ Developer Tools

- 🔑 **API Key Management** — Secure developer keys with SHA-256 hashing, scopes, rate limits, and usage tracking
- 📊 **Usage Analytics** — `api_usage_logs` for tracking API consumption, status codes, and latency
- 📖 **API Documentation** — OpenAPI 3.0.3 with Scalar interactive docs; platform profile roles document only `user` and `super-admin`
- 🩺 **Health Endpoint** — `/api/health` and public oRPC health expose minimal liveness; super-admin-only health surfaces show dependency readiness
- 🔄 **Onboarding Flow** — Multi-step wizard with Enter key progression, `useCallback`-stabilized refs, dynamic `config.app.shortName` branding
- ♻ **Keyboard Accessibility** — Enter key on all dialogs/modals/forms, `CornerDownLeft` indicators, keyboard-only operation across entire app
- 🔍 **i18n Validation** — `find-missing-locale-keys.ts` + `find-missing-translations.ts` with automated reporting

---

## 🛠️ The Stack

Every technology choice is strategic:

| Layer               | Technology                                                  | Why                                                                                                                                         |
| :------------------ | :---------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| **Framework**       | Next.js 16 (App Router)                                     | Server Actions eliminate API boilerplate. RSC reduces client bundle. Edge middleware for CDN-level security.                                |
| **Styling**         | Tailwind v4 + shadcn/ui                                     | Native CSS approach. Component ownership (no npm dependency).                                                                               |
| **Language**        | TypeScript 6 (Strict) + Zod                                 | Strict = compile-time safety. Zod = runtime boundaries. Zero-gap type coverage.                                                             |
| **Database**        | Supabase (PostgreSQL 15)                                    | RLS. Realtime. pgvector. Auth. One provider.                                                                                                |
| **ORM**             | Drizzle ORM                                                 | Type-safe. SQL-like syntax. `drizzle-kit push` for instant updates.                                                                         |
| **Payments**        | Universal Adapter                                           | Strategy Pattern — 5 providers. Swap via env var.                                                                                           |
| **Email**           | Universal Adapter (SendGrid, Resend, Postmark, Brevo)       | Validated provider keys, SDK-backed adapters, configured-key fallback, and 13 i18n-ready React Email templates.                             |
| **AI**              | Universal Adapter (Gemini, OpenAI, Anthropic, DeepSeek)     | Defaults to `gemini-3.5-flash` & `gpt-5.4-mini` with streaming, intent classification, and unified JSON schemas.                            |
| **Background Jobs** | QStash / Trigger.dev Adapter                                | Swappable transport layers with decoupled database-free configuration checks (`lib/jobs/config.ts`) to avoid health-check side effects.     |
| **Embeddings**      | `gemini-embedding-2`                                        | Stable 3072-dim vector embedding pipeline with strict runtime dimensionality assertion and zero pgvector pollution.                         |
| **Voice**           | ElevenLabs + Murf AI + Web Audio API                        | High-quality TTS via both providers; STT requires ElevenLabs.                                                                               |
| **Queue**           | Upstash QStash + Trigger.dev                                | QStash verifies signed ingress at `/api/qstash`; Trigger.dev handles configured scheduled jobs and retries.                                 |
| **Analytics**       | Universal Adapter (9 providers)                             | Mixpanel (default), DataFast, GA4, PostHog, Plausible, Pirsch, Umami, Vercel Analytics, and Vemetric run only after consent.                |
| **Rate Limit**      | Upstash Redis                                               | Edge-compatible. Sub-ms latency. Sliding window. Circuit breaker.                                                                           |
| **i18n**            | next-intl (EN/ES/FR)                                        | Cookie-based locale switcher. 14 sub-modules. Global translation values via `i18n.ts`. Automated discrepancy detection.                     |
| **Performance**     | RSC boundaries + explicit projections + lazy client bundles | Stable Next.js config, parallel Promise.all() reads, bounded list queries, LazyMotion, hydration-stable ChartContainer, fixed image ratios. |

---

## ⚡ Quick Start

### Prerequisites

| Requirement | Min Version | Check            |
| :---------- | :---------- | :--------------- |
| **Node.js** | 20.0+       | `node --version` |
| **npm**     | 10.0+       | `npm --version`  |
| **Git**     | 2.0+        | `git --version`  |

Service accounts needed:

| Service               | Required?        | What You Need                                                     | Free Tier?          |
| :-------------------- | :--------------- | :---------------------------------------------------------------- | :------------------ |
| **Supabase**          | ✅ Yes           | `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `DATABASE_URL` | ✅ 2 free projects  |
| **Payments**          | ⚡ For billing   | Stripe, Polar, Lemon Squeezy, Dodo, or Creem credentials          | ✅ Test mode        |
| **AI (Universal)**    | ⚡ For AI        | Gemini (Free), OpenAI, Anthropic, or DeepSeek API Keys            | ✅ Free (Gemini)    |
| **Email (Universal)** | ⚡ For emails    | Postmark, Resend, SendGrid, or Brevo API Keys                     | ✅ Free tiers       |
| **Voice (Universal)** | ⚡ For voice     | ElevenLabs or Murf AI API Keys                                    | ✅ Free (10K chars) |
| **Analytics**         | ⚡ For analytics | DataFast, GA4, PostHog, Mixpanel, Umami, or Vercel IDs            | ✅ Free tiers       |
| **Upstash**           | ⚡ For speed     | `UPSTASH_REDIS_REST_URL` + `QSTASH_TOKEN`                         | ✅ Free (10K/day)   |
| **Monitoring**        | ⚡ For errors    | `SENTRY_DSN`                                                      | ✅ Free (5K events) |
| **Background Jobs**   | ⚡ For tasks     | QStash keys or Trigger.dev credentials                            | ✅ Free tiers       |

> 💡 Only Supabase is required to start. Everything else degrades gracefully — features simply disable without credentials.

### Step 1: Clone & Install

```bash
git clone https://github.com/scalewithalap/vibe44.git my-saas-app
cd my-saas-app
npm run setup-wizard # Run the interactive CLI wizard.
```

The wizard runs a source-controlled execution flow: preflight checks, project-scoped resume state, project identity, infrastructure choices, provider-specific API keys, generated app secrets, env-file planning, and optional post-setup commands. It validates key formats locally, generates high-entropy `CSRF_SECRET` and `NEXT_AUTH_SECRET` values when absent, leaves `DATABASE_URL` as a Supabase connection-string slot, and creates two files:

- `.env.local` — your fully configured environment (with security secrets and `DATABASE_URL`)
- `.env.example` — a reference copy with placeholder instructions

**Import keys from an existing environment:**

```bash
npm run setup-wizard -- --from-env .env.production
```

**Preview without writing (dry-run):**

```bash
npm run setup-wizard -- --dry-run
```

The root launcher also accepts npm-consumed flags, so `npm run setup-wizard --dry-run` is equivalent for preview mode in PowerShell.

For CI/automated environments (not recommended for beginners):

```bash
npm run setup-wizard -- --yes --overwrite --skip-install
```

`--yes` accepts defaults. Existing `.env.local` files are merged unless `--overwrite` is passed. `--dry-run` prints redacted env previews and writes nothing unless `--show-secrets` is also passed.

> 💡 If the wizard is interrupted, resume with `npm run setup-wizard -- --resume`. Progress is checkpointed per project at `~/.vibe44/setup-wizard/{projectHash}.json` (API keys are never persisted). See [packages/setup-wizard/README.md](packages/setup-wizard/README.md) for the exact execution flow.

### Step 3: Apply Database Schema

To maximize reliability and compatibility across all platforms (including Windows and restricted sandboxes), apply the schema directly via Supabase:

1. **Option A: Supabase Web Dashboard SQL Editor (Recommended)**
   - Open your project on the [Supabase Dashboard](https://supabase.com/dashboard).
   - Go to the **SQL Editor** tab.
   - Open a new query, paste the contents of `supabase/schema.sql`, and click **Run**. This bootstraps all 32 tables, indexes, custom functions, and Row-Level Security (RLS) policies.

2. **Option B: Supabase MCP (AI Agent Native)**
   - If using AI agents, leverage the Supabase Model Context Protocol (MCP) server to apply and manage database state seamlessly.
   - Refer to: [Supabase MCP Integration](https://supabase.com/docs/guides/ai-tools/mcp).

3. **Option C: Drizzle Kit (For subsequent schema changes)**
   - To push schema updates from local code, run Drizzle Kit directly:
     ```bash
     npm run db:push
     ```

### Step 4: Launch

```bash
npm run dev
```

**`http://localhost:3000`** — your SaaS is running. 🚀

### Step 5: Verify

| Check           | URL                        | Expect                        |
| :-------------- | :------------------------- | :---------------------------- |
| 🏠**Landing**   | `localhost:3000`           | Hero, pricing, features       |
| 🩺**Health**    | `localhost:3000/system`    | Green status for all services |
| 🔐**Auth**      | `localhost:3000/signup`    | Registration form renders     |
| 📊**Dashboard** | `localhost:3000/dashboard` | Loads after auth              |

### Step 6: Rebrand (5 Minutes)

All brand identity in **one file**: `lib/config/app.ts`

```typescript
app: {
  name: "Your SaaS Name",
  shortName: "YourSaaS",
  description: "Your compelling tagline...",
  author: { name: "Your Company" },
  links: { twitter: "...", github: "..." },
  legal: { companyName: "Your Company LLC" },
}
```

Edit this file → entire app updates. Header logo to email footer. No search-and-replace.

---

## 📂 Project Structure

```
/.agents
  /rules                   # 📜 Always-on system prompt (anti-hallucination, verification)
  /skills                  # 🧠 Authoritative Architecture Standards
    /backend   #    Backend SKILL.md (DB, payments, security)
    /frontend  #    Frontend SKILL.md (design system, motion)
    /graphify  #    Graphify SKILL.md (knowledge graph generation)
    /i18n      #    i18n SKILL.md (locales, namespaces, routing)
  /workflows               # 📋 18 step-by-step task playbooks

/app
  /actions                 # ⚡ Server Actions (mutations, form handlers)
    /api                     # 🌐 API Routes (REST, webhooks, super-admin, billing, support, upload)
    /webhooks              #    Payment webhook handlers
    /super-admin           #    Super-Admin-only endpoints
    /billing               #    Checkout, portal, subscription
    /support               #    AI chat, RAG, voice, tickets
  /(auth)                  # 🔐 Auth Pages (login, signup, forgot/reset password, invite, verified)
  /(marketing)             # 📢 Public Pages (landing, pricing, blog, legal)
  /(protected)             # 🛡️ Authenticated Routes
    /dashboard             #    Home, settings, projects, support
    /super-admin           # 🛡️ super-admin Panel Pages
    /onboarding            #    Multi-step setup wizard

/components
  /analytics               # 📈 Analytics Tracking Providers
  /auth                    # 🔐 Auth Patterns (login, signup, OAuth buttons, MFA, passkeys)
  /blog                    # 📝 Blog Layout & Cards
  /dashboard               # 📊 Authenticated Dashboard Views
  /global                  # 🌍 Cross-Layout Components
  /i18n                    # 🌐 Locale Switcher UI
  /marketing               # 📢 Landing Page Components
  /providers               # 🔌 Global Context Providers
  /seo                     # 🔍 Metadata & JSON-LD Scripts
  /super-admin             # 🛡️ super-admin Panel UI Modules
  /support                 # 💬 Live Chat Widget & Tickets
  /ui                      # 🎨 shadcn/ui Design System (57 components)

/lib
  /payments                # 💳 Universal Payment Adapter
    /providers             #    Stripe, Polar, LemonSqueezy, Dodo, Creem
    /readiness.ts          #    Selected-provider environment and product ID readiness
    /types.ts              #    PaymentProvider interface contract
  /ai                      # 🧠 Universal AI Adapter — 4 providers + RAG utilities
  /db                      # 🗄️ Drizzle schema barrel + domain files; raw Supabase SQL defines 32 tables
  /email                   # 📧 Universal Email Adapter — 4 providers + 12 templates
  /security                # 🛡️ SSRF validator, crypto utilities, security alerts
  /config.ts               # ⚙️ Central configuration (brand, pricing, features)
  /realtime                # 📡 Supabase Realtime broadcast utilities
  /docs                    # 📚 Fumadocs source loader (source.ts)

/content                   # 📝 MDX documentation pages (Fumadocs collection)

/packages
  /setup-wizard  # 🛠️ Interactive CLI setup wizard

/docs                      # 📖 Comprehensive architecture documentation suite

/supabase
  /schema.sql              # 📋 Raw SQL (RLS policies, functions)

/tests
  /e2e                     # 🧪 Playwright E2E test suite
```

---

## 📚 Documentation Index

### 🏁 Getting Started

| Document                                                      | Description                                    |
| :------------------------------------------------------------ | :--------------------------------------------- |
| [GETTING_STARTED.md](docs/getting-started/GETTING_STARTED.md) | Zero-to-localhost in 5 minutes                 |
| [BACKEND.md](docs/architecture/BACKEND.md)                    | Backend config (Supabase, payments, email, AI) |
| [FRONTEND.md](docs/architecture/FRONTEND.md)                  | Frontend development workflow                  |
| [EMAIL.md](docs/architecture/EMAIL.md)                        | SMTP and email setup                           |

### 🏗️ Architecture & Design

| Document                                               | Description                               |
| :----------------------------------------------------- | :---------------------------------------- |
| [ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)   | System architecture, data flows, ERD      |
| [PAYMENTS.md](docs/architecture/PAYMENTS.md)           | Payment system architecture               |
| [AI_AGENT_READINESS.md](docs/ai/AI_AGENT_READINESS.md) | AI agent integration, machine readability |
| [DATABASE.md](docs/architecture/DATABASE.md)           | Schema and conventions                    |
| [i18n SKILL.md](.agents/skills/i18n/SKILL.md)          | Namespace routing, locale architecture    |

### 🔒 Security & Quality

| Document                                                           | Description                               |
| :----------------------------------------------------------------- | :---------------------------------------- |
| [SECURITY_AUDIT.md](docs/security/SECURITY_AUDIT.md)               | Transparency report — zero critical vulns |
| [THREAT_MODEL.md](docs/security/THREAT_MODEL.md)                   | STRIDE analysis + 6 abuse case scenarios  |
| [LLM_SECURITY.md](docs/security/LLM_SECURITY.md)                   | Prompt injection audit, SSRF protections  |
| [SUPPLY_CHAIN_SECURITY.md](docs/security/SUPPLY_CHAIN_SECURITY.md) | SBOM, Dependabot, CI audit pipeline       |
| [WORKFLOWS.md](docs/operations/WORKFLOWS.md)                       | `.agents/workflows` system guide          |
| [GOD_LEVEL_PROMPTS.md](docs/GOD_LEVEL_PROMPTS.md)                  | AI agent's prompt library                 |

### 🚀 Deployment & Operations

| Document                                                                  | Description                     |
| :------------------------------------------------------------------------ | :------------------------------ |
| [DEPLOYMENT.md](docs/operations/DEPLOYMENT.md)                            | Vercel (recommended) or Railway |
| [TROUBLESHOOTING_GUIDE.md](docs/getting-started/TROUBLESHOOTING_GUIDE.md) | Common issues + debugging       |

---

## ⚖️ How Vibe44 Compares

| Feature                         | Vibe44                                                          | ShipFast          | Supastarter              | LaunchFast |
| :------------------------------ | :-------------------------------------------------------------- | :---------------- | :----------------------- | :--------- |
| **Multi-Payment Provider**      | ✅ 5 providers, swappable                                       | ⚠️ Stripe / LS    | ✅ 5 providers           | ⚠️ 1 only  |
| **Knowledge Graph (AI)**        | ✅ Graphify (71.5x save)                                        | ❌ N/A            | ❌ N/A                   | ❌ N/A     |
| **AI Chat + RAG**               | ✅ 4-provider + pgvector RAG                                    | ❌ N/A            | ⚠️ Vercel AI             | ❌ N/A     |
| **Voice Chat (TTS/STT)**        | ✅ ElevenLabs + Murf AI                                         | ❌ N/A            | ❌ N/A                   | ❌ N/A     |
| **Glassmorphism Design**        | ✅ Complete                                                     | ⚠️ Basic          | ⚠️ Basic                 | ⚠️ Basic   |
| **AI Agent Architecture**       | ✅ AGENTS.md + CLAUDE.md + 4 SKILL.md + 18 Workflows + Graphify | ⚠️ Basic          | ✅ AGENTS.md             | ⚠️ CLI AI  |
| **RLS (Row Level Security)**    | ✅ All 32 tables                                                | ⚠️ Partial        | ✅ Built-in              | ❌ N/A     |
| **Multi-Tenancy / Orgs**        | ✅ Full RBAC                                                    | ❌ N/A            | ✅ Built-in              | ❌ N/A     |
| **Affiliate System**            | ✅ Built-in                                                     | ❌ N/A            | ❌ N/A                   | ❌ N/A     |
| **Analytics System**            | ✅ 9 analytics providers, swappable                             | ❌ N/A            | ⚠️ Basic                 | ❌ N/A     |
| **oRPC Type-Safe API**          | ✅ Built-in                                                     | ❌ N/A            | ✅ Hono/oRPC             | ❌ N/A     |
| **AI Legal Generator**          | ✅ Gemini-powered                                               | ❌ N/A            | ❌ N/A                   | ❌ N/A     |
| **super-admin Dashboard**       | ✅ 17 Modules + Impersonation                                   | ⚠️ Basic          | ✅ Admin + Impersonation | ❌ N/A     |
| **E2E + Unit Tests + CI**       | ✅ 900+ tests across 87 files + CI                              | ❌ N/A            | ✅ Playwright            | ❌ N/A     |
| **Rate Limiting + Breaker**     | ✅ Edge Redis + Circuit Breaker                                 | ❌ N/A            | ❌ N/A                   | ❌ N/A     |
| **Seat-Based Billing**          | ✅ Stripe-native + DB                                           | ❌ N/A            | ✅ Built-in              | ❌ N/A     |
| **Universal Email Adapter**     | ✅ 4 providers + 13 templates                                   | ⚠️ Mailgun/Resend | ✅ Built-in              | ⚠️ Basic   |
| **i18n (Internationalization)** | ✅ 3 locales + 14 modules                                       | ❌ N/A            | ✅ Built-in              | ❌ N/A     |
| **OWASP Top 10 Compliance**     | ✅ Full (2025 edition)                                          | ❌ N/A            | ❌ N/A                   | ❌ N/A     |
| **Newsletter System**           | ✅ Built-in + source tracking                                   | ❌ N/A            | ❌ N/A                   | ❌ N/A     |
| **Background Jobs**             | ✅ Swappable (QStash / Trigger.dev)                             | ❌ N/A            | ✅ trigger.dev           | ❌ N/A     |
| **SEO & AEO Engine**            | ✅ OpenGraph 1200x630, JSON-LD, AEO Robots, llms.txt            | ⚠️ Basic meta     | ⚠️ Basic meta            | ⚠️ Basic   |
| **In-App Notifications**        | ⚠️ Coming Soon                                                  | ❌ N/A            | ✅ Built-in              | ❌ N/A     |

> [!NOTE]
> **Fair Comparison Disclaimer**
> This comparison is based on publicly available information from each product's
> official website as of the 1st week of May 2026. We respect ShipFast,
> Supastarter, and LaunchFast — they are all solid products serving different
> needs. The key differentiator for Vibe44 is depth: AI infrastructure
> (multi-provider RAG, voice, legal gen), a premium Glassmorphism design system,
> built-in affiliate engine, 9-provider analytics, OWASP-audited enterprise
> security, and the Graphify knowledge graph — features that go beyond what
> typical boilerplates ship. Feature availability may change as competitors
> update their products.

---

## 📜 License

Commercial Source Code License.

| ✅ You Can                              | ❌ You Cannot                        |
| :-------------------------------------- | :----------------------------------- |
| Build & sell**unlimited** SaaS products | Resell source code as-is             |
| Modify for your projects                | Redistribute as template/boilerplate |
| Deploy to any hosting platform          | Share with unlicensed parties        |
| Use AI tools to modify code             | Claim authorship of original code    |

> **Seat-Based Licensing.** Unlimited projects. Constraint = Developer Seats (individuals accessing source code). See [LICENSE.md](LICENSE.md).

---

## 💬 Support

| Channel             | Link                                           | Best For                             |
| :------------------ | :--------------------------------------------- | :----------------------------------- |
| 📚**Documentation** | `docs/` folder                                 | Setup, architecture, troubleshooting |
| 🐛**Bug Reports**   | GitHub Issues                                  | Bugs, feature requests               |
| 📧**Email**         | [alap@vibe44.com](mailto:alap@vibe44.com)      | Technical questions, license         |
| 🌐**Website**       | [scalewithalap.com](https://scalewithalap.com) | Updates, blog                        |

---

**_Built with_ ❤️ _by Scale with Alap._**
Copyright © 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [X](https://x.com/scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [Facebook](https://www.facebook.com/scalewithalap)
