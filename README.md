# ⚡ AgentNative

> **The only 100% AI-Agents-Ready Next.js Boilerplate.**
> The ultimate Next.js starter kit to launch your AI SaaS or Startup or any other web app, and hit your first revenue milestone really faster. Just build, ship & monetize. Built on Next.js 16, Supabase, and a Universal Payment Core.

[![License: Commercial](https://img.shields.io/badge/License-Commercial-blue.svg)](LICENSE.md)
[![Next.js](https://img.shields.io/badge/Next.js-16.1-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)

---

## Table of Contents

1. [Why AgentNative?](#-why-agentnative)
2. [Who Is This For?](#-who-is-this-for)
3. [Architecture](#-architecture)
4. [Features](#-features)
5. [Tech Stack](#️-the-stack)
6. [Quick Start](#-quick-start)
7. [Project Structure](#-project-structure)
8. [Documentation](#-documentation-index)
9. [Competitive Comparison](#️-how-agentnative-compares)
10. [License](#-license)
11. [Support](#-support)

---

## 🚀 Why AgentNative?

Most boilerplates ship a landing page and a Stripe integration. You architect everything else from scratch. **AgentNative is the complete** **production-grade** **infrastructure layer your product runs on** — engineered with ❤️ by Alap Putatunda (Scale with Alap) to help you build & ship your AI SaaS/Startup or web app in weeks instead of months.

> 💡 Every line of code exists because it solves a real problem between "idea" and "a ready product." Nothing vanity. Everything velocity.

| Problem                      | Real-World Cost                                                   | AgentNative Solution                                                                                                                                                      |
| :--------------------------- | :---------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 💸**Payment vendor lock-in** | Migrations cost 50+ engineering hours                             | **Universal Payment Adapter** — swap 5 providers with one env var. Zero code changes.                                                                                     |
| 🎨**Generic UI**             | Users judge in ~50ms (Google research). Generic = "side project." | **Glassmorphism 2.0** — crystal surfaces, spring physics, tri-font typography, collapsible nested navigation, and fully localized marketing forms. Premium from pixel #1. |
| ⚖️**Expensive legal**        | $2,000–5,000+ for Privacy Policy + Terms                          | **AI Legal Generator** — Gemini-powered, versioned, consent-tracked.                                                                                                      |
| 🧠**No AI infra**            | Chat + RAG + voice = 2–4 weeks from scratch                       | **Gemini Chat + RAG + ElevenLabs Voice** — multi-turn, pgvector embeddings, 29+ language voice. Day 1.                                                                    |
| 🔒**Security afterthought**  | 43% of cyberattacks target small businesses (Verizon DBIR)        | **Enterprise security from Day 1** — RLS on 30 tables, edge rate limiting, circuit breaker, OWASP Top 10 (2025) compliant.                                                |
| 🤖**AI tools hallucinate**   | No architectural context = broken code                            | **Agent-Native Architecture** — `.agents/skills/` + `.agents/workflows/` = zero hallucination.                                                                            |

---

## 🎯 Who Is This For?

### 🏗️ Solo Founders & Indie Hackers

Product idea + limited time. Need production infra on Day 1 to focus on core business logic.

**You get:** Auth, payments, AI chat, admin panel, legal docs, deployment — pre-wired. Add your feature. Ship.

### 👥 Small Teams (2–5 Devs)

Skip the "infrastructure sprint." Go straight to feature development. Need a codebase everyone can onboard to fast.

**You get:** AI-readable architecture docs, 14 workflow playbooks, typed everything, admin dashboard your non-technical co-founder uses from Day 1.

### 🏢 Agencies & Consultancies (5+ Devs)

Build SaaS for clients. Need a reusable, white-label foundation. Each project: 3 weeks, not 3 months.

**You get:** Unlimited deployed products per license. Rebrand via `lib/config.ts` in 5 minutes. Swap payment providers per client. One-click deploy.

---

## 🏛️ Architecture

RSC + Server Actions architecture. Minimal client JavaScript. Server does the heavy lifting. Database enforces security at the row level.

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                              AGENTNATIVE ARCHITECTURE                                │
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
│                        │  (Idempotent)    │     │  Voice (TTS/STT) │                 │
│                        └──────────────────┘     └──────────────┘                     │
│                                                                                      │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

### 🔄 Request Lifecycle

1. **Browser** → Next.js route
2. **Middleware** (`proxy.ts`) → IP ban → rate limit → CSRF (1-hour TTL) → session refresh → MFA enforcement (fail-closed) → feature flag redirect → route auth
3. **Server Component** → renders with Supabase data (RLS-enforced isolation)
4. **Server Actions** → auth check → Zod validation → Drizzle query → `revalidatePath()`
5. **Webhooks** → HMAC-SHA256 verified → deduplicated via `webhook_logs` → synced to DB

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

Average SaaS changes payment providers at least once in 3 years. Traditional migration = weeks. AgentNative:

```bash
PAYMENT_PROVIDER=polar  # Was "stripe". Done.
```

**Built-in security:**

- ✅ Webhook idempotency via `webhook_logs` (no duplicate processing)
- ✅ HMAC-SHA256 signature verification on every webhook
- ✅ Replay protection with timestamp validation
- ✅ Guest Checkout — friction-free payments without account creation
- ✅ Subscription Cancellation — AlertDialog with "Canceling" badge + period-end banner
- ✅ Atomic credit deduction with PostgreSQL `FOR UPDATE` row locking
- ✅ Independent billing toggles — credits and seats independently enabled; seat billing auto-disables when orgs disabled

### 🎨 Glassmorphism 2.0 — Crystal UI Design System

Looks like you had a dedicated design team. You didn't.

| Element                  | Implementation                                         | Why                                           |
| :----------------------- | :----------------------------------------------------- | :-------------------------------------------- |
| **Crystal Surfaces**     | `bg-white/5 backdrop-blur-2xl border-white/10`         | Depth without heaviness — premium feel        |
| **Touch-First UI**       | Strict 44px tap targets, iOS safe-zones (`min-h-dvh`)  | Native mobile app feel on the web             |
| **GlowCard**             | Animated shine, mesh gradient, colored glow            | Conversion-point attention magnet             |
| **Spring Animations**    | `stiffness: 50`, staggered fade-ins via `motion/react` | Alive and responsive, not janky               |
| **Bento Grids**          | 8-column responsive system                             | High info density, zero overload              |
| **Tri-Font Stack**       | Host Grotesk + DM Sans + JetBrains Mono                | Professional hierarchy that guides the eye    |
| **Split-Screen Auth**    | `AuthBranding` left + form right                       | Social proof during auth reduces drop-off     |
| **OKLCH Colors**         | Perceptually uniform tokens                            | No "muddy" gradients across screens           |
| **Emoji Loader**         | Spinning `⏳` replaces spinner icons                   | Distinctive, lightweight, consistent          |
| **Pixel-Perfect Mobile** | `px-4 md:px-8 max-w-7xl` standardized + adaptive align | Consistent boundaries, no layout drift        |
| **Theme-Aware Logos**    | `dark:hidden` / `hidden dark:block` conditional render | Brand integrity across light and dark modes   |
| **Collapsible Nav**      | Animated dropdown sub-links on Home (hover + tap)      | Clean header with deep navigation hierarchy   |
| **Localized Forms**      | Newsletter inputs use `next-intl` translation keys     | End-to-end i18n across all marketing surfaces |

> 💡 Built on Tailwind v4 CSS custom properties. Override any design token in global CSS — no component files touched.

### ⚖️ AI Legal Compliance Engine

Traditional cost: $2,000–5,000+ in legal fees. AgentNative includes AI-powered generation:

- 📄 **Privacy Policies** — GDPR, CCPA, PIPEDA compliant
- 📄 **Terms of Service** — Liability, acceptable use, termination clauses
- 📄 **Refund Policies** — Subscription + one-time purchase coverage
- 🔄 **Version Control** — Every document versioned in the database
- ✅ **Consent Tracking** — `user_legal_consents` tracks agreement timestamps

> ⚠️ AI-generated legal docs are a starting point. Have a lawyer review before going live with sensitive data (health, finance, children).

### 🧠 AI-Powered Support & RAG Knowledge Base

Complete AI support infrastructure — chat to knowledge base:

| Feature                 | Technology                              | Description                                                 |
| :---------------------- | :-------------------------------------- | :---------------------------------------------------------- |
| **100+ Language Chat**  | Gemini 3.1 Flash-Lite Preview           | Detects input language, responds in kind                    |
| **AI Intent Detection** | Gemini `classifyIntent()`               | Escalation, priority classification — any language          |
| **RAG Pipeline**        | `gemini-embedding-2-preview` + pgvector | Semantic search over your knowledge base                    |
| **Multilingual Voice**  | ElevenLabs TTS/STT + Web Audio API      | Voice conversations in 29+ languages                        |
| **Real-Time Sync**      | Supabase Realtime Broadcasts            | Live sync between user widget and admin                     |
| **Lazy Creation**       | Server Actions                          | Conversations created on first message — zero empty records |
| **Escalation**          | Support Tickets                         | AI escalates complex issues to human queue                  |
| **Guest Access**        | localStorage persistence                | Non-auth users chat with history preserved                  |

### 🤝 Affiliate & Referral System

Built-in referral tracking with full attribution:

- 📊 **Click Tracking** — `affiliates` table with unique referral codes
- 💰 **Conversion Attribution** — `referrals` links to signups and purchases
- 💳 **Payout Management** — `affiliate_payouts` with status tracking
- 📈 **Dashboard** — Affiliates view their performance metrics

### 🛡️ Admin Dashboard (Super Admin RBAC)

Full-featured admin panel at `/super-admin` — no third-party tools:

- 👥 **User Management** — Search, metrics, roles, subscription status, org hierarchy badges, deletion, super-admin shielding
- 🏢 **Organization Management** — List, search, members, deletion
- 📬 **Contact Submissions** — View and manage form submissions
- 🎫 **Support Queue** — Ticketing with AI conversation monitoring
- 📚 **Knowledge Base** — CRUD for RAG documents with Markdown editor + embedding management
- 📊 **System Health** — Real-time service status, database metrics, uptime monitoring
- 📋 **Audit Trail** — `activity_logs` records all admin actions
- 🔄 **User Impersonation** — Cookie-based "view as user" with read/write isolation, UI safeguards, 1-hour auto-expiry
- 📝 **Blog CMS** — Full CRUD with SEO fields, tags, publishing workflow
- 🛡️ **Security Dashboard** — `auth_events` stat cards, event table, severity badges, brute-force alerts

### 🔒 Enterprise Security (Baked In, Not Bolted On)

Security isn't a feature you add later. It's in every layer:

| Layer                    | Implementation                                                 | Protects Against                       |
| :----------------------- | :------------------------------------------------------------- | :------------------------------------- |
| **RLS**                  | Policies on all 30 tables                                      | Data isolation between users/tenants   |
| **Edge Rate Limiting**   | Upstash Redis at middleware                                    | DDoS, brute force, credential stuffing |
| **Circuit Breaker**      | Auto IP ban after 5 violations                                 | Persistent attackers                   |
| **CSP Headers**          | Nonce-based via `proxy.ts` + `'strict-dynamic'`                | XSS, code injection, clickjacking      |
| **Webhook Verification** | HMAC-SHA256 signature validation                               | Forged webhook attacks                 |
| **Input Validation**     | Zod i18n-aware factory +`FloatingLabelInput`                   | SQLi, XSS, malformed data              |
| **Session Management**   | Supabase Auth with auto-refresh                                | Session hijacking, token expiry        |
| **AAL Enforcement**      | Middleware blocks `/dashboard` until TOTP done                 | MFA bypass                             |
| **CSRF Protection**      | Double-submit cookie (SameSite=Strict, 1-hour TTL)             | Cross-site request forgery             |
| **SSRF Protection**      | `lib/security/ssrf.ts` blocks private IPs, metadata            | Server-Side Request Forgery            |
| **Crypto Security**      | `lib/security/crypto.ts` — zero `Math.random()` in server code | Predictable token generation           |
| **Credit Guard**         | `p_amount > 0` check in `deduct_credits()`                     | Credit inflation via negatives         |
| **Profiles Lock**        | RLS blocks 6 billing fields from user UPDATEs                  | Privilege escalation                   |
| **Cursor Pagination**    | All admin queries cursor-based                                 | Memory exhaustion                      |
| **Invoice Lockdown**     | INSERT restricted to `service_role` + `amount > 0` CHECK       | User-fabricated or negative invoices   |
| **Storage Scoping**      | `post-images` INSERT scoped to user folder                     | Cross-user file uploads                |
| **CI Build Gating**      | `build: needs: [quality]` — lint + type-check first            | Deploying broken code                  |

> 🔒 **Zero critical vulnerabilities.** Full OWASP Top 10 (2025) compliance. See [SECURITY_AUDIT.md](docs/security/SECURITY_AUDIT.md) · [THREAT_MODEL.md](docs/security/THREAT_MODEL.md)

#### 🛡️ OWASP Top 10 (2025) — Full Compliance

| Category                          | Implementation                                                                                                 |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------- |
| **A01** Broken Access Control     | SSRF validator (`lib/security/ssrf.ts`) — blocks private IPs, cloud metadata, non-HTTP schemes; 25+ unit tests |
| **A02** Security Misconfiguration | Build-time env validation (`scripts/validate-config.ts`); 9 HTTP header tests                                  |
| **A03** Supply Chain              | `npm audit --audit-level=high` in CI; CycloneDX SBOM; Dependabot; `.npmrc` audit config                        |
| **A04** Cryptographic Failures    | `lib/security/crypto.ts` replaces all `Math.random()` in server code; 12-secret key rotation                   |
| **A05** SSRF                      | LLM prompt injection audit; SSRF defense-in-depth via `ssrf.ts`                                                |
| **A06** Insecure Design           | STRIDE threat model with 6 abuse case scenarios                                                                |
| **A07** Auth Failures             | Password strength meter; universal MFA across all auth vectors                                                 |
| **A08** Data Integrity            | SRI hashes on CDN scripts; 11 `JSON.parse()` calls verified safe                                               |
| **A09** Logging & Alerting        | `auth_events` append-only table; `logAuthEvent()` + brute-force detection; Security Dashboard                  |
| **A10** Exceptional Conditions    | Fail-closed MFA, fail-open/fail-closed rate limiter degradation, payment timeout handling, graceful shutdown   |

### 💸 Pricing (One-Time Payment — No Subscriptions, Ever)

One-time purchase. No monthly fees. No per-seat SaaS tax. Pay once, own forever, deploy unlimited projects.

|                           | 🔥**Starter**     | ⭐**Growth** _(BEST SELLER)_ | 💸**Agency** _(Best Value)_ |     |     |     |     |     |     |     |     |     |     |     |
| :------------------------ | :---------------- | :--------------------------- | :-------------------------- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Price**                 | **$247** ~~$405~~ | **$667** ~~$1,215~~          | **$1087** ~~$2,225~~        |     |     |     |     |     |     |     |     |     |     |     |
|                           | Save 39%+         | Save 45%+                    | Save 51%+                   |     |     |     |     |     |     |     |     |     |     |     |
| **Developer Seats**       | 1                 | 5                            | 12                          |     |     |     |     |     |     |     |     |     |     |     |
| **Deployed Projects**     | **UNLIMITED**     | **UNLIMITED**                | **UNLIMITED**               |     |     |     |     |     |     |     |     |     |     |     |
| **Full Source Code**      | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **Lifetime Updates**      | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **Commercial Rights**     | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **Payment Providers (5)** | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **AI Chat + RAG + Voice** | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **Admin Panel + CMS**     | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **Multi-Tenancy (RBAC)**  | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **Affiliate System**      | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **OWASP Security Audit**  | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **Playwright E2E Tests**  | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **Support**               | Standard (6mo)    | **Priority (9mo)**           | **Priority (12mo)**         |     |     |     |     |     |     |     |     |     |     |     |
| **Private Community**     | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **Dedicated RM**          | ❌                | ❌                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **White-Label Rights**    | ✅                | ✅                           | ✅                          |     |     |     |     |     |     |     |     |     |     |     |
| **Cost per Developer**    | $247              | **$133** _(46% off)_         | **$91** _(63% off)_         |     |     |     |     |     |     |     |     |     |     |     |     |
| **Cost per Hour Saved**   | $0.51             | **$0.28**                    | **$0.19**                   |     |     |     |     |     |     |     |     |     |     |     |     |
| **Ideal For**             | Solo Founders     | Small Teams                  | Agencies                    |     |     |     |     |     |     |     |     |     |     |     |

### ⭐ Why Growth Is the Best-Seller

> **$133/developer.** 5 developers × 480 hours saved = **2,400 hours recovered** — that's **$0.28/hour**. No boilerplate on the market comes close.

### 💰 The Agency Arbitrage

> Sell **one** client project for $5,000. License cost covered **5x over.** 12 seats × $8,000 avg monthly output × 3 weeks saved = **$288,000/year in recovered capacity.**

> 💡 **Seat = developer accessing source code.** End users of deployed apps don't require seats.

### 💎 Stack Value Breakdown

Built this yourself? Here's what you'd pay for each module separately:

| Component                     | Market Value | Why                                                           |     |     |     |     |     |     |     |     |     |     |     |
| :---------------------------- | :----------- | :------------------------------------------------------------ | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Enterprise Auth (RBAC)**    | $500+        | Multi-tenancy, roles, invitations, sessions — pre-configured  |     |     |     |     |     |     |     |     |     |     |     |
| **Universal Payment Adapter** | $2,000+      | Unified interface for 5 providers. Months saved.              |     |     |     |     |     |     |     |     |     |     |     |
| **AI Chat + RAG Pipeline**    | $1,500+      | Vector embeddings, retrieval, chat UI with optimistic updates |     |     |     |     |     |     |     |     |     |     |     |
| **ElevenLabs Voice**          | $800+        | Real-time TTS/STT with audio wave visualization               |     |     |     |     |     |     |     |     |     |     |     |
| **Admin Dashboard & CMS**     | $1,000+      | Full CRUD for users, tickets, content. Not a DB viewer.       |     |     |     |     |     |     |     |     |     |     |     |
| **OWASP Security Audit**      | $3,000+      | Published PDF for enterprise sales closings                   |     |     |     |     |     |     |     |     |     |     |     |
| **Total Value**               | **$8,800+**  | **You pay: $247** (Starter) — **97.2% off**                   |     |     |     |     |     |     |     |     |     |     |     |     |

### 🤖 Agent-Native Architecture (100/100 Machine Readability)

Designed from the ground up for AI-assisted development. Your AI coding assistant (Cursor, Trae, Copilot, Windsurf, Gemini CLI, Claude Code, Antigravity, Codex, Jules) reads `.agent/` and immediately understands your entire architecture:

```
.agent/
├── rules/
│   └── system-prompt.md                # Always-on system prompt (role, anti-hallucination, verification)
├── skills/
│   ├── agentnative-backend/SKILL.md    # Backend architecture bible
│   ├── agentnative-frontend/SKILL.md   # Frontend design system bible
│   └── agentnative-i18n/SKILL.md       # i18n namespace routing & locale architecture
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
- 🎯 **Pattern consistency** — Every new feature follows established conventions
- 🎯 **Token efficiency** — Modular files + progressive disclosure = AI reads only what's relevant
- 🎯 **Workflow automation** — `"/add-feature"` triggers a proven playbook; all 14 workflows include standardized frontmatter (`name`, `description`, `argument-hint`)
- 🎯 **Safety-first** — Destructive workflows (deploy, migration, removal) include `disable-model-invocation: true` to prevent accidental agent execution
- 🎯 **Verification mandate** — System prompt requires `tsc --noEmit`, test suite run, and build confirmation before marking work complete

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

- 🔑 **API Key Management** — Developer keys with scopes, rate limits, usage tracking
- 📊 **Usage Analytics** — `api_usage_logs` for tracking API consumption
- 📖 **API Documentation** — OpenAPI 3.0.3 with Scalar interactive docs
- 🩺 **Health Endpoint** — `/api/health` with service status checks
- 🔄 **Onboarding Flow** — Multi-step wizard with Enter key progression, `useCallback`-stabilized refs, dynamic `config.app.shortName` branding
- ♻ **Keyboard Accessibility** — Enter key on all dialogs/modals/forms, `CornerDownLeft` indicators, keyboard-only operation across entire app
- 🔍 **i18n Validation** — `find-missing-locale-keys.ts` + `find-missing-translations.ts` with automated reporting

---

## 🛠️ The Stack

Every technology choice is strategic:

| Layer          | Technology                                              | Why                                                                                                          |
| :------------- | :------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------- |
| **Framework**  | Next.js 16 (App Router)                                 | Server Actions eliminate API boilerplate. RSC reduces client bundle. Edge middleware for CDN-level security. |
| **Styling**    | Tailwind v4 + shadcn/ui                                 | Native CSS approach. Component ownership (no npm dependency).                                                |
| **Language**   | TypeScript 5 (Strict) + Zod                             | Strict = compile-time safety. Zod = runtime boundaries. Zero-gap type coverage.                              |
| **Database**   | Supabase (PostgreSQL 15)                                | RLS. Realtime. pgvector. Auth. One provider.                                                                 |
| **ORM**        | Drizzle ORM                                             | ~7.4KB gzipped. Type-safe. SQL-like syntax.`drizzle-kit push` for instant updates.                           |
| **Payments**   | Universal Adapter                                       | Strategy Pattern — 5 providers. Swap via env var.                                                            |
| **Email**      | Universal Adapter (SendGrid, Resend, Postmark, Brevo)   | Deliverability + DX. Swap via env var. 12 i18n-ready React Email templates.                                  |
| **AI**         | Universal Adapter (Gemini, OpenAI, Anthropic, DeepSeek) | `getAIProvider()` factory. 4 providers. Streaming, intent, structured output. Swap via env var.              |
| **Embeddings** | `gemini-embedding-2-preview`                            | 3072-dim vectors in PostgreSQL. No separate vector DB. Cosine similarity.                                    |
| **Voice**      | ElevenLabs + Web Audio API                              | High-quality TTS/STT. No UI framework dependencies.                                                          |
| **Queue**      | Upstash QStash                                          | Serverless background jobs. At-least-once delivery. Vercel Edge compatible.                                  |
| **Analytics**  | Universal Adapter (9 providers)                         | DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel Analytics, Vemetric — swap via env var.   |
| **Rate Limit** | Upstash Redis                                           | Edge-compatible. Sub-ms latency. Sliding window. Circuit breaker.                                            |
| **i18n**       | next-intl (EN/ES/FR)                                    | Cookie-based locale switcher. 14 sub-modules. Automated discrepancy detection.                               |

---

## ⚡ Quick Start

### Prerequisites

| Requirement | Min Version | Check            |
| :---------- | :---------- | :--------------- |
| **Node.js** | 20.0+       | `node --version` |
| **npm**     | 10.0+       | `npm --version`  |
| **Git**     | 2.0+        | `git --version`  |

Service accounts needed:

| Service              | Required?          | What You Need                                                                   | Free Tier?             |
| :------------------- | :----------------- | :------------------------------------------------------------------------------ | :--------------------- |
| **Supabase**         | ✅ Yes             | `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `DATABASE_URL`               | ✅ 2 free projects     |
| **Payment Provider** | ⚡ For billing     | Stripe, Polar, LS, Dodo, or Creem credentials                                   | ✅ Test mode           |
| **Gemini**           | ⚡ For AI          | `GEMINI_API_KEY`                                                                | ✅ Free (1,500 RPD)    |
| **Upstash**          | ⚡ For rate limits | `UPSTASH_REDIS_REST_URL` + token                                                | ✅ Free (10K/day)      |
| **Email**            | ⚡ For emails      | `SENDGRID_API_KEY` or `RESEND_API_KEY` or `POSTMARK_API_KEY` or `BREVO_API_KEY` | ✅ Dev mode            |
| **ElevenLabs**       | ⚡ For voice       | `ELEVENLABS_API_KEY`                                                            | ✅ Free (10K chars/mo) |
| **DataFast**         | ⚡ For analytics   | `NEXT_PUBLIC_DATAFAST_WEBSITE_ID`                                               | ✅ Free tier           |

> 💡 Only Supabase is required to start. Everything else degrades gracefully — features simply disable without credentials.

### Step 1: Clone & Install

```bash
git clone https://github.com/scalewithalap/agentnative.git my-saas
cd my-saas
npm install
```

### Step 2: Environment Setup

Run the interactive setup wizard:

```bash
npm run agentnative-setup
```

The wizard walks you through 10 questions — project identity, infrastructure configuration (Supabase, AI, email, payment, analytics providers), and API key entry. It generates two files:

- `.env.local` — your fully configured environment
- `.env.local.example` — a reference copy with placeholder instructions

For CI/automated environments (Not recommended for beginners):

```bash
npm run agentnative-setup -- --yes --skip-install
```

### Step 3: Push Database Schema

```bash
npm run db:push
```

Drizzle Kit pushes 30 tables to Supabase. Verify in Dashboard > Table Editor.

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

All brand identity in **one file**: `lib/config.ts`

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
/.agent
  /rules                   # 📜 Always-on system prompt (anti-hallucination, verification)
  /skills                  # 🧠 Authoritative Architecture Standards
    /agentnative-backend   #    Backend SKILL.md (DB, payments, security)
    /agentnative-frontend  #    Frontend SKILL.md (design system, motion)
    /agentnative-i18n      #    i18n SKILL.md (locales, namespaces, routing)
  /workflows               # 📋 14 step-by-step task playbooks

/app
  /actions                 # ⚡ Server Actions (mutations, form handlers)
  /api                     # 🌐 API Routes (19 directories)
    /webhooks              #    Payment webhook handlers
    /admin                 #    Admin-only endpoints
    /billing               #    Checkout, portal, subscription
    /support               #    AI chat, RAG, voice, tickets
  /(auth)                  # 🔐 Auth Pages (login, signup, reset, magic link)
  /(marketing)             # 📢 Public Pages (landing, pricing, blog, legal)
  /(protected)             # 🛡️ Authenticated Routes
    /dashboard             #    Home, settings, projects, support, admin
    /admin                 #    Admin panel (users, orgs, contacts, tickets)
    /billing               #    Subscription management
    /onboarding            #    Multi-step setup wizard

/components
  /analytics               # 📈 Analytics Tracking Providers
  /auth                    # 🔐 Auth Patterns (login, signup, magic-link)
  /blog                    # 📝 Blog Layout & Cards
  /dashboard               # 📊 Authenticated Dashboard Views
  /global                  # 🌍 Cross-Layout Components
  /i18n                    # 🌐 Locale Switcher UI
  /marketing               # 📢 Landing Page Components
  /providers               # 🔌 Global Context Providers
  /seo                     # 🔍 Metadata & JSON-LD Scripts
  /super-admin             # 🛡️ Admin Panel UIs
  /support                 # 💬 Live Chat Widget & Tickets
  /ui                      # 🎨 shadcn/ui Design System (57 components)

/lib
  /payments                # 💳 Universal Payment Adapter
    /providers             #    Stripe, Polar, LemonSqueezy, Dodo, Creem
    /types.ts              #    PaymentProvider interface contract
  /ai                      # 🧠 Universal AI Adapter — 4 providers + RAG utilities
  /db                      # 🗄️ Drizzle Schema (30 tables), migrations
  /email                   # 📧 Universal Email Adapter — 4 providers + 12 templates
  /security                # 🛡️ SSRF validator, crypto utilities, security alerts
  /config.ts               # ⚙️ Central configuration (brand, pricing, features)
  /realtime                # 📡 Supabase Realtime broadcast utilities
  /docs                    # 📚 Fumadocs source loader (source.ts)

/content
  /docs                    # 📝 MDX documentation pages (Fumadocs)

/packages
  /build-with-agentnative  # 🛠️ Interactive CLI setup wizard

/an_docs                   # 📖 Comprehensive architecture documentation suite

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

| Document                                                  | Description                               |
| :-------------------------------------------------------- | :---------------------------------------- |
| [ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)      | System architecture, data flows, ERD      |
| [PAYMENTS.md](docs/architecture/PAYMENTS.md)              | Payment system architecture               |
| [AI_AGENT_READINESS.md](docs/ai/AI_AGENT_READINESS.md)    | AI agent integration, machine readability |
| [DATABASE.md](docs/architecture/DATABASE.md)              | Schema and conventions                    |
| [i18n SKILL.md](.agents/skills/agentnative-i18n/SKILL.md) | Namespace routing, locale architecture    |

### 🔒 Security & Quality

| Document                                                           | Description                               |
| :----------------------------------------------------------------- | :---------------------------------------- |
| [SECURITY_AUDIT.md](docs/security/SECURITY_AUDIT.md)               | Transparency report — zero critical vulns |
| [THREAT_MODEL.md](docs/security/THREAT_MODEL.md)                   | STRIDE analysis + 6 abuse case scenarios  |
| [LLM_SECURITY.md](docs/security/LLM_SECURITY.md)                   | Prompt injection audit, SSRF protections  |
| [SUPPLY_CHAIN_SECURITY.md](docs/security/SUPPLY_CHAIN_SECURITY.md) | SBOM, Dependabot, CI audit pipeline       |
| [WORKFLOWS.md](docs/operations/WORKFLOWS.md)                       | `.agents/workflows` system guide          |
| [GOD_LEVEL_PROMPTS.md](docs/GOD_LEVEL_PROMPTS.md)                  | AI assistant prompt library               |

### 🚀 Deployment & Operations

| Document                                                                  | Description                     |
| :------------------------------------------------------------------------ | :------------------------------ |
| [DEPLOYMENT.md](docs/operations/DEPLOYMENT.md)                            | Vercel (recommended) or Railway |
| [TROUBLESHOOTING_GUIDE.md](docs/getting-started/TROUBLESHOOTING_GUIDE.md) | Common issues + debugging       |

---

## ⚖️ How AgentNative Compares

| Feature                     |       AgentNative       |    ShipFast    |  Supastarter   |   LaunchFast   |    DIY    |
| :-------------------------- | :---------------------: | :------------: | :------------: | :------------: | :-------: |
| **Multi-Payment Provider**  |     ✅ 5, swappable     | ❌ Stripe only | ✅ 5 providers | ❌ Stripe only | ⏳ Weeks  |
| **AI Chat + RAG**           |  ✅ Gemini + pgvector   |       ❌       |    ⚠️ Basic    |       ❌       | ⏳ Weeks  |
| **Voice Chat (TTS/STT)**    |      ✅ ElevenLabs      |       ❌       |       ❌       |       ❌       | ⏳ Weeks  |
| **Glassmorphism Design**    |       ✅ Complete       |    ❌ Basic    |    ❌ Basic    |    ❌ Basic    | ⏳ Months |
| **AI Agent Architecture**   |  ✅ SKILL + Workflows   |       ❌       |       ⚠️       |       ❌       |    ❌     |
| **RLS**                     |    ✅ All 30 tables     |   ⚠️ Partial   |       ✅       |       ❌       |  ⏳ Days  |
| **Multi-Tenancy / Orgs**    |      ✅ Full RBAC       |       ❌       |       ✅       |       ❌       | ⏳ Weeks  |
| **Affiliate System**        |       ✅ Built-in       |       ❌       |       ❌       |       ❌       | ⏳ Weeks  |
| **AI Legal Generator**      |           ✅            |       ❌       |       ❌       |       ❌       |    ❌     |
| **Admin Dashboard**         | ✅ Full + Impersonation |    ⚠️ Basic    |       ✅       |       ❌       | ⏳ Weeks  |
| **E2E + Unit Tests + CI**   |    ✅ 514 tests + CI    |       ❌       |    ⚠️ Basic    |       ❌       |  ⏳ Days  |
| **Rate Limiting + Breaker** |     ✅ Edge + Redis     |       ❌       |       ❌       |       ❌       |  ⏳ Days  |
| **Seat-Based Billing**      |  ✅ Stripe-native + DB  |       ❌       |       ❌       |       ❌       |  ⏳ Days  |

> 💡 We respect Supastarter — solid kit. The difference is depth: AI infrastructure (RAG, voice, legal gen), premium design system, affiliate engine, 9-provider analytics, and 15+ features they don't ship. Compare: [supastarter.dev](https://supastarter.dev)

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

| Channel             | Link                                                | Best For                             |
| :------------------ | :-------------------------------------------------- | :----------------------------------- |
| 📚**Documentation** | `docs/` folder                                      | Setup, architecture, troubleshooting |
| 🐛**Bug Reports**   | GitHub Issues                                       | Bugs, feature requests               |
| 📧**Email**         | [hi@scalewithalap.com](mailto:hi@scalewithalap.com) | Technical questions, license         |
| 🌐**Website**       | [scalewithalap.com](https://scalewithalap.com)      | Updates, blog                        |

---

**_Built with_ ❤️ _by Scale with Alap._**
Copyright © 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [X](https://x.com/scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [Facebook](https://www.facebook.com/scalewithalap)
