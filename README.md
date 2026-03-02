# ⚡ AgentNative

> **The AI-Agent-Friendly SaaS Boilerplate.**
> Ship revenue-generating SaaS in days, not months. Built on Next.js 16, Supabase, and a Universal Payment Core.

[![License: Commercial](https://img.shields.io/badge/License-Commercial-blue.svg)](LICENSE.md)
[![Next.js](https://img.shields.io/badge/Next.js-16.1-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)

---

## Table of Contents

1. [Why AgentNative?](#-why-choose-agentnative)
2. [Who Is This For?](#-who-is-this-for)
3. [Architecture Overview](#-architecture-overview)
4. [Features](#-features)
5. [Tech Stack](#️-the-stack)
6. [Quick Start](#-quick-start)
7. [Project Structure](#-project-structure)
8. [Documentation Index](#-documentation-index)
9. [Competitive Comparison](#-how-agentnative-compares)
10. [License](#-license)
11. [Support](#-support)

---

## 🚀 Why Choose AgentNative?

Most SaaS boilerplates ship a landing page and a Stripe integration — then leave you to architect everything else from scratch. **AgentNative** is different. It's a **production-grade SaaS/AI tool boilerplate** — the complete infrastructure layer your product runs on — engineered by experienced founders who've built and shipped real products.

> 💡 **The Core Principle:** Every line of code in AgentNative exists because it solves a real problem that founders encounter between "idea" and "$10K MRR." Nothing is included for vanity. Everything is included for velocity.

### The Problems We Solve

| Problem                              | The Real-World Cost                                                                                                                                                                                                             | AgentNative Solution                                                                                                                                                                                                                   |
| :----------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 💸**Payment vendor lock-in**         | Migrating from Stripe to another provider can take weeks and risk breaking your billing flow. According to industry data, payment provider migrations cost startups an average of 40+ engineering hours.                        | **Universal Payment Adapter** — swap between Stripe, Polar, Lemon Squeezy, Dodo, and Creem with a single environment variable. Zero code changes. Your billing logic stays intact regardless of provider.                              |
| 🎨**Generic, dated UI**              | Users form an opinion about your product in ~50ms (Google research). A generic Bootstrap look signals "side project," not "premium tool."                                                                                       | **Glassmorphism 2.0 Design System** — a curated visual language with crystal surfaces, spring physics animations, and a tri-font typography stack that signals premium quality from the first pixel.                                   |
| ⚖️**Expensive legal templates**      | Legal counsel charges $2,000-5,000+ for Privacy Policies and Terms of Service. Templates from legal sites cost $200-500 and still need customization.                                                                           | **AI Legal Generator** — Gemini-powered generation of Privacy Policies, Terms of Service, and Refund Policies. Customized to your product. Version-controlled in your database.                                                        |
| 🧠**No AI integration**              | Building an AI chat system from scratch involves prompt engineering, conversation management, context windowing, embedding pipelines, and vector search. That's 2-4 weeks of work minimum.                                      | **Built-in Gemini Chat + RAG Knowledge Base** — multi-turn conversations, `text-embedding-004` embeddings via pgvector, admin-managed knowledge base, real-time sync, and two-way voice chat via ElevenLabs. Ready on Day 1.           |
| 🔒**Security as an afterthought**    | 43% of cyberattacks target small businesses (Verizon DBIR). A single data breach costs an average of $4.88M (IBM 2024 report). Retrofitting security is 6x more expensive than building it in from the start.                   | **Enterprise-Grade Security from Day 1** — RLS on every table, edge rate limiting with circuit breaker, HMAC-SHA256 webhook verification, CSP headers, Zod validation on all boundaries, and IP auto-banning.                          |
| 🤖**Not optimized for AI dev tools** | AI coding assistants (Cursor, GitHub Copilot, Gemini Code Assist) hallucinate when they lack context about your codebase architecture. This leads to broken code, wrong patterns, and wasted time fixing AI-generated mistakes. | **Agent-Native Architecture** — `.agent/skills/` with authoritative SKILL.md files and `.agent/workflows/` with 13 step-by-step playbooks. AI assistants read these files first and produce code that follows your patterns perfectly. |

---

## 🎯 Who Is This For?

AgentNative is purpose-built for three types of builders:

### 🏗️ Solo Founders & Indie Hackers

You have a SaaS idea and limited time. You need production infrastructure on Day 1 so you can focus exclusively on what makes your product unique — your core business logic.

**What you get:** Authentication, payments, AI chat, admin panel, legal docs, deployment — all pre-wired. Just add your feature and ship.

### 🏢 Agencies & Consultancies

You build SaaS products for clients. You need a reusable, white-label foundation that reduces each project from 3 months to 3 weeks.

**What you get:** Unlimited deployed products with a single license (limited by Developer Seats). Rebrand via `lib/config.ts` in 5 minutes. Swap payment providers per client. Deploy to Vercel or Railway with a single click.

### 👥 Small Teams (2-5 Devs)

You have a team but want to skip the "infrastructure sprint" and go straight to feature development. You need a codebase that's well-documented enough for everyone to onboard quickly.

**What you get:** AI-readable architecture docs, 13 workflow playbooks, typed everything, and an admin dashboard your non-technical co-founder can use from Day 1.

---

## 🏛️ Architecture Overview

AgentNative follows a **React Server Components (RSC) + Server Actions** architecture. The browser sends minimal JavaScript, the server does the heavy lifting, and the database enforces security at the row level.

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
│                               |                        |                             │
│                               ▼                        ▼                             │
│                        ┌──────────────────┐     ┌──────────────┐                     │
│                        │   Webhooks       │     │  ElevenLabs  │                     │
│                        │  (Idempotent)    │     │  Voice (TTS/STT) │                 │
│                        └──────────────────┘     └──────────────┘                     │
│                                                                                      │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

### Request Lifecycle (How a Request Flows)

1. **Browser** sends a request to a Next.js route
2. **Middleware** (`proxy.ts`) intercepts: checks IP ban → rate limit → session refresh → route authorization
3. **Server Component** renders on the server using data from Supabase (with RLS enforcing data isolation)
4. **Server Actions** handle mutations: auth check → Zod validation → Drizzle query → `revalidatePath()`
5. **Webhooks** from payment providers are verified (HMAC-SHA256), deduplicated via `webhook_logs`, and synced to the database

---

## ✨ Features

### 💳 Universal Payment Adapter

_Vendor lock-in is dead._ Switch payment providers with **one environment variable** — zero code changes required.

| Provider          | Config Value    | Best For                           | Tax Handling       |
| :---------------- | :-------------- | :--------------------------------- | :----------------- |
| **Stripe**        | `stripe`        | Global, full-featured, established | You handle taxes   |
| **Polar**         | `polar`         | Open-source focused, EU-friendly   | Merchant of Record |
| **Lemon Squeezy** | `lemon-squeezy` | Simple global tax handling         | Merchant of Record |
| **Dodo**          | `dodo`          | Emerging markets, simple API       | Merchant of Record |
| **Creem**         | `creem`         | Global tax compliance, simple API  | Merchant of Record |

**Why this matters:** The average SaaS changes payment providers at least once in its first 3 years. With a traditional integration, that's a multi-week migration involving database changes, webhook rewiring, and checkout flow rebuilds. With AgentNative, it's literally:

```bash
# .env.local
PAYMENT_PROVIDER=polar  # Was "stripe", now it's Polar — done
```

**Security features included:**

- ✅ **Webhook idempotency** via `webhook_logs` table (prevents duplicate processing)
- ✅ **HMAC-SHA256 signature verification** on every incoming webhook
- ✅ **Replay protection** with timestamp validation
- ✅ **Guest Checkout** — friction-free payments without prior account creation
- ✅ **Subscription Cancellation** — AlertDialog confirmation with "Canceling" badge and period-end banner
- ✅ **Atomic credit deduction** with PostgreSQL `FOR UPDATE` row locking
- ✅ **Independent billing toggles** — credits and seats independently enabled via `config.billing`; seat billing auto-disables when organizations are disabled

### 🎨 Glassmorphism 2.0 & Crystal UI Design System

AgentNative ships with a cohesive visual identity that makes your SaaS look like it had a dedicated design team.

| Design Element          | Implementation                                                   | Why It Works                                                  |
| :---------------------- | :--------------------------------------------------------------- | :------------------------------------------------------------ |
| **Crystal Surfaces**    | `bg-white/5 backdrop-blur-2xl border-white/10`                   | Creates depth without heaviness — modern, premium feel        |
| **GlowCard Component**  | Animated shine, mesh gradient, colored glow                      | Draws attention to key conversion points (pricing, CTAs)      |
| **Spring Animations**   | `stiffness: 50`, staggered fade-ins via `motion/react`           | Feels alive and responsive, not janky or robotic              |
| **Bento Grid Layouts**  | 8-column responsive grid system                                  | High information density without visual overload              |
| **Tri-Font Typography** | Host Grotesk (Headings) + DM Sans (Body) + JetBrains Mono (Data) | Professional typographic hierarchy that guides the eye        |
| **Split-Screen Auth**   | `AuthBranding` left panel + form right panel                     | Social proof + brand immersion during auth reduces drop-off   |
| **OKLCH Color System**  | Perceptually uniform color tokens                                | Colors look consistent across screens — no "muddy" gradients  |
| **Emoji Loader**        | Spinning `⏳` emoji replaces traditional spinner icons           | Distinctive, lightweight, and visually consistent system-wide |

> 💡 **Design Tip:** The Glassmorphism 2.0 system is built on Tailwind v4 CSS custom properties. You can override any design token in your global CSS without touching component files.

### ⚖️ AI Legal Compliance Engine

Generating legal documents traditionally costs $2,000-5,000+ in legal fees. AgentNative includes an AI-powered generator that creates customized legal documents for your SaaS:

- 📄 **Privacy Policies** — GDPR, CCPA, and PIPEDA compliant templates
- 📄 **Terms of Service** — Limitation of liability, acceptable use, termination clauses
- 📄 **Refund Policies** — Subscription and one-time purchase coverage
- 🔄 **Version Control** — Every generated document is versioned in the database
- ✅ **Consent Tracking** — `user_legal_consents` table tracks when users agreed to which version

> ⚠️ **Important:** AI-generated legal documents are a starting point, not a replacement for legal counsel. Have a lawyer review them before going live, especially if you handle sensitive data (health, finance, children).

### 🧠 AI-Powered Support & RAG Knowledge Base

A complete AI support infrastructure — from user-facing chat to admin-managed knowledge:

| Feature                 | Technology                         | Description                                                       |
| :---------------------- | :--------------------------------- | :---------------------------------------------------------------- |
| **100+ Language Chat**  | Gemini 2.5 Flash Lite              | Language-agnostic — detects input language and responds in kind   |
| **AI Intent Detection** | Gemini `classifyIntent()`          | Escalation, confirmation, priority classification in any language |
| **RAG Pipeline**        | `text-embedding-004` + pgvector    | Semantic search over your knowledge base for accurate answers     |
| **Multilingual Voice**  | ElevenLabs TTS/STT + Web Audio API | Voice conversations in 29+ languages                              |
| **Real-Time Sync**      | Supabase Realtime Broadcasts       | Live message sync between user widget and admin panel             |
| **Lazy Creation**       | Server Actions                     | Conversations created on first message — no empty records         |
| **Escalation**          | Support Tickets                    | AI escalates complex issues to human support queue                |
| **Deduplication**       | Client-side + event IDs            | Prevents duplicate messages in the chat widget                    |
| **Guest Access**        | localStorage persistence           | Non-authenticated users can chat with message history preserved   |

### 🤝 Affiliate & Referral System

Built-in referral tracking with full attribution:

- 📊 **Click Tracking** — `affiliates` table with unique referral codes
- 💰 **Conversion Attribution** — `referrals` table links referrals to signups and purchases
- 💳 **Payout Management** — `affiliate_payouts` table with status tracking
- 📈 **Dashboard** — Affiliates can view their performance metrics

### 🛡️ Admin Dashboard (Super Admin RBAC)

A full-featured admin panel at `/super-admin` — no third-party admin tools needed:

- 👥 **User Management** — Search, view metrics, edit roles, view subscription status, org role hierarchy badges (Owner > Admin > Member), user deletion via Admin API, and super-admin shielding (hides Impersonate/Delete for super-admin targets)
- 🏢 **Organization Management** — List, search, view members, and delete organizations
- 📬 **Contact Submissions** — View and manage contact form submissions
- 🎫 **Support Queue** — Integrated ticketing with AI conversation monitoring
- 📚 **Knowledge Base UI** — CRUD for RAG documents with Markdown editor and embedding management
- 📊 **System Health** — Real-time status of all services, database metrics, uptime monitoring
- 📋 **Audit Trail** — `activity_logs` table records all admin actions
- 🔄 **User Impersonation** — Cookie-based "view as user" with `getEffectiveUserId()` read/write isolation, UI safeguards (hide delete account, auth provider, admin link), and 1-hour auto-expiry
- 📝 **Blog CMS** — Full CRUD with SEO fields, tags, and publishing workflow

### 🔒 Enterprise Security (Pre-Configured)

Security isn't a feature you add later — it's baked into every layer:

| Security Layer               | Implementation                                                                                                                                                                                               | Protection Against                      |
| :--------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------- |
| **Row Level Security (RLS)** | Policies on all 28 tables                                                                                                                                                                                    | Data isolation between users/tenants    |
| **Edge Rate Limiting**       | Upstash Redis at middleware level                                                                                                                                                                            | DDoS, brute force, credential stuffing  |
| **Circuit Breaker**          | Auto IP ban after 5 violations                                                                                                                                                                               | Persistent attackers                    |
| **CSP Headers**              | Nonce-based CSP via `proxy.ts` with `'strict-dynamic'`                                                                                                                                                       | XSS, code injection, clickjacking       |
| **Webhook Verification**     | HMAC-SHA256 signature validation                                                                                                                                                                             | Forged webhook attacks                  |
| **Input Validation**         | Zod i18n-aware factory functions +`FloatingLabelInput`                                                                                                                                                       | SQL injection, XSS, malformed data      |
| **Session Management**       | Supabase Auth with auto-refresh                                                                                                                                                                              | Session hijacking, token expiry         |
| **AAL Enforcement**          | Middleware inspects `AAL1`/`AAL2`; blocks `/dashboard` until TOTP done                                                                                                                                       | MFA bypass via page refresh             |
| **CSRF Protection**          | Double-submit cookie (non-HttpOnly, SameSite=Strict); middleware clones request headers and appends CSRF cookie; `CSRFProvider` reads `document.cookie` as fallback when server prop is empty after redirect | Cross-site request forgery on all APIs  |
| **SEO Integration**          | `generatePageMetadata()` + JSON-LD schemas                                                                                                                                                                   | Search visibility, structured data      |
| **Environment-Aware Logger** | `log.debug()` no-op in production (`lib/system/logger`)                                                                                                                                                      | Zero sync I/O in webhook hot paths      |
| **CSRF Time Validation**     | Future-timestamp rejection + 60s clock-skew tolerance                                                                                                                                                        | Token bypass via crafted timestamps     |
| **Credit Deduction Guard**   | `p_amount > 0` check in `deduct_credits()` RPC                                                                                                                                                               | Credit inflation via negative amounts   |
| **Profiles Column Lock**     | RLS blocks 6 billing fields from user-side UPDATEs                                                                                                                                                           | Privilege escalation, billing bypass    |
| **Contact Form RLS Guard**   | Email regex + length constraints on public INSERT                                                                                                                                                            | Spam, malformed data at database layer  |
| **Health Check Cache**       | 30s in-memory TTL on `getSystemHealth()`                                                                                                                                                                     | DoS via repeated health endpoint calls  |
| **Cursor Pagination**        | All admin list queries use cursor-based pagination                                                                                                                                                           | Memory exhaustion on large datasets     |
| **Invoice RLS Lockdown**     | INSERT restricted to `service_role` only                                                                                                                                                                     | User-fabricated invoice records         |
| **Storage Folder Scoping**   | `post-images` INSERT scoped to user's own folder                                                                                                                                                             | Cross-user file uploads                 |
| **Sentry PII Opt-In**        | `sendDefaultPii` gated behind env var (off by default)                                                                                                                                                       | GDPR/CCPA compliance violations         |
| **Search Result Clamping**   | `search_knowledge_base()` capped at 50 results                                                                                                                                                               | Excessive result set abuse              |
| **WebAuthn Cleanup**         | Hourly `cleanup_expired_webauthn_challenges()` via QStash + Trigger.dev                                                                                                                                      | Stale challenge token accumulation      |
| **CI Build Gating**          | `build: needs: [quality]` — lint + type-check must pass first                                                                                                                                                | Deploying broken code to production     |
| **Billing Route Rate Limit** | `checkRateLimit()` on checkout, cancel, portal routes                                                                                                                                                        | Payment provider API abuse              |
| **Subscription Lookup**      | Query by `providerSubscriptionId`, not internal UUID                                                                                                                                                         | Subscription correlation failures       |
| **IDOR Prevention**          | No raw `uid` query params — authenticated users only                                                                                                                                                         | Purchase status data exposure           |
| **RLS Index Optimization**   | Partial index on `profiles(id) WHERE role = 'super-admin'` for 15+ policies                                                                                                                                  | Sequential scans on every RLS check     |
| **Composite Index Coverage** | 20+ composite indexes matching actual query patterns in Drizzle schema                                                                                                                                       | Slow queries at scale, index redundancy |

> 🔒 **Security Audit Result:** AgentNative passed a comprehensive security audit with **no critical vulnerabilities found**. See [SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) for the full transparency report.

### 💸 Pricing & Licensing (One-Time Payment — No Subscriptions, Ever)

AgentNative is a **one-time purchase**. No monthly fees. No per-seat SaaS tax. Pay once, own the source code forever, and deploy unlimited projects.

|                            | 🔥**Starter**                     | ⭐**Growth** _(MOST POPULAR)_     | 💸**Agency** _(Highest Value for Money)_ |
| :------------------------- | :-------------------------------- | :-------------------------------- | :--------------------------------------- |
| **Price**                  | **$247** ~~$405~~                 | **$667** ~~$1,215~~               | **$1087** ~~$2,225~~                     |
|                            | **Save at least 39%**             | **Save at least 45%**             | **Save at least 51%**                    |
| **Developer Seats**        | 1 Developer                       | 5 Developers                      | 12 Developers                            |
| **Deployed Projects**      | **UNLIMITED**                     | **UNLIMITED**                     | **UNLIMITED**                            |
| **Full Source Code**       | ✅                                | ✅                                | ✅                                       |
| **Lifetime Updates**       | ✅                                | ✅                                | ✅                                       |
| **Commercial Rights**      | ✅                                | ✅                                | ✅                                       |
| **Payment Providers (5)**  | ✅ Stripe, Polar, LS, Dodo, Creem | ✅ Stripe, Polar, LS, Dodo, Creem | ✅ Stripe, Polar, LS, Dodo, Creem        |
| **AI Chat + RAG + Voice**  | ✅                                | ✅                                | ✅                                       |
| **Admin Panel + Blog CMS** | ✅                                | ✅                                | ✅                                       |
| **Multi-Tenancy (RBAC)**   | ✅                                | ✅                                | ✅                                       |
| **Affiliate System**       | ✅                                | ✅                                | ✅                                       |
| **Security Audit (OWASP)** | ✅                                | ✅                                | ✅                                       |
| **Playwright E2E Tests**   | ✅                                | ✅                                | ✅                                       |
| **Support**                | Standard (6 Months)               | **Priority (9 Months)**           | **Priority (12 Months)**                 |
| **Private Community**      | ✅                                | ✅                                | ✅                                       |
| **Dedicated RM**           | ❌                                | ❌                                | ✅                                       |
| **White-Label Rights**     | ✅                                | ✅                                | ✅                                       |
| **Cost per Developer**     | $247                              | **$133** _(save 46%)_             | **$91** _(save 63%)_                     |
| **Cost per Hour Saved**    | $0.51                             | **$0.28**                         | **$0.19**                                |
| **Ideal For**              | Solo Founders & Freelancers       | Small Teams                       | Dev Shops & Agencies                     |

### Why Growth is the Best-Seller?

> At **$133/developer**, Growth gives your entire team a reusable SaaS foundation for every project. 5 developers × 480 hours saved = **2,400 hours recovered** — that's **$0.28/hour**. No boilerplate on the market comes close to that ROI.

### 💰 The Agency Arbitrage

> Sell just **one** client project for $5,000, and you've covered the license cost **5x over**. The remaining **11 developer seats** are pure profit capacity. At $91/seat, 12 seats × $8,000 avg monthly output × 3 weeks saved = **$288,000/year in recovered capacity**.

> 💡 **What is a "Seat"?** A seat is required for any developer who accesses, edits, or views the uncompiled source code. End users of your deployed apps do NOT require seats.

### 💎 Technology Stack Value (Why $197 is a Steal?)

If you built this stack yourself, you would pay for these enterprise modules separately. We include them all.

| Component                        | Equivalent Market Value | Why?                                                                       |
| :------------------------------- | :---------------------- | :------------------------------------------------------------------------- |
| **Enterprise Auth (RBAC)**       | **$500+**               | Multi-tenancy, roles, invitations, and session management pre-configured.  |
| **Universal Payment Adapter**    | **$2,000+**             | A unified interface for 5 providers. Months of engineering time saved.     |
| **AI Chat + RAG Pipeline**       | **$1,500+**             | Vector embeddings, retrieval, and chat UI with optimistic updates.         |
| **ElevenLabs Voice Integration** | **$800+**               | Real-time text-to-speech and speech-to-text with visualizing audio waves.  |
| **Admin Dashboard & CMS**        | **$1,000+**             | Full CRUD for users, tickets, and content. Not just a database viewer.     |
| **Security Audit (OWASP)**       | **$3,000+**             | A published PDF audit you can show to enterprise customers to close deals. |
| **Total Value**                  | **$8,800+**             | **You pay: $247** (Starter) — that's **97.2% off**                         |

### 🤖 Agent-Native Architecture (100/100 Machine Readability)

AgentNative is designed from the ground up for **AI-assisted development**. Your AI coding assistant (Cursor, Trae, GitHub Copilot, Windsurf, Gemini CLI, Claude Code, Google Antigravity, OpenAI Codex, Jules, OpenCode, GLM-5, etc.) reads the `.agent/` directory and immediately understands your entire architecture:

```
.agent/
├── skills/
│   ├── agentnative-backend/SKILL.md    # Backend architecture bible
│   ├── agentnative-frontend/SKILL.md   # Frontend design system bible
│   └── agentnative-i18n/SKILL.md       # i18n namespace routing & locale architecture
└── workflows/
    ├── add-feature.md          # Step-by-step feature building
    ├── add-api-route.md        # API route creation guide
    ├── add-ui-component.md     # UI component creation guide
    ├── add-payment-provider.md # Payment provider integration
    ├── add-email-template.md   # Email template creation
    ├── add-locale.md           # i18n language addition
    ├── add-oauth-provider.md   # Social auth provider setup
    ├── database-migration.md   # Database schema changes
    ├── debugging.md            # Troubleshooting guide
    ├── security-audit.md       # Security review checklist
    ├── testing.md              # Test creation guide
    ├── deploy.md               # Deployment procedures
    └── remove-org-feature.md   # Safe org feature removal
```

**What this gives you:**

- 🎯 **Zero hallucination** — AI reads your actual schema, not guessed table names
- 🎯 **Pattern consistency** — Every new feature follows established conventions
- 🎯 **Token efficiency** — Modular file structure means AI only reads what's relevant
- 🎯 **Workflow automation** — Tell your AI "follow /add-feature" and it executes a proven playbook

### 🏢 Multi-Tenancy & Organizations

Built-in team/organization system with role-based access:

- 🏗️ **Organizations** — Create, manage, invite members
- 👤 **RBAC** — Owner, Admin, Member roles with granular permissions
- 📨 **Invitations** — Email-based team invitations with acceptance flow
- 🔄 **Context Switching** — Users can switch between personal and org contexts
- 📊 **Member Limits** — Configurable per subscription tier
- 🔀 **Feature Flags** — Organizations and Projects are independently toggleable via `config.features.organizations` and `config.features.projects` — disabling one has zero effect on the other
- 💺 **Seat Billing Dependency** — `isSeatsEnabled()` auto-returns `false` when organizations are disabled (seats are per-org)

### 🛠️ Developer Tools

- 🔑 **API Key Management** — Developer keys with scopes, rate limits, usage tracking
- 📊 **Usage Analytics** — `api_usage_logs` table for tracking API consumption
- 📖 **API Documentation** — OpenAPI 3.0.3 specification with Scalar interactive docs
- 🩺 **Health Endpoint** — `/api/health` for uptime monitoring with service status checks
- 🔄 **Onboarding Flow** — Multi-step wizard with progress tracking, Enter key progression through all steps (Step 1 → Step 5 → Complete), `useCallback`-stabilized function references for React Compiler compatibility, and dynamic `config.app.shortName` branding
- ♻ **Global Keyboard Accessibility** — Enter key support on all dialogs, modals, forms, and delete account confirmation with `CornerDownLeft` visual indicators; keyboard-only operation across the entire application
- 🔍 **i18n Validation Scripts** — Automated locale key detection (`find-missing-locale-keys.ts`) and cross-locale parity checks (`find-missing-translations.ts`) with report output

---

## 🛠️ The Stack

Every technology choice was made for a specific, strategic reason:

| Layer          | Technology                     | Why This Specifically                                                                                                                                                |
| :------------- | :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework**  | Next.js 16 (App Router)        | Server Actions eliminate API boilerplate. RSC reduces client bundle. Edge middleware for security checks at CDN level.                                               |
| **Styling**    | Tailwind v4 + shadcn/ui        | Tailwind v4's native CSS approach eliminates PostCSS config. shadcn/ui gives you ownership of components (no npm dependency).                                        |
| **Language**   | TypeScript 5 (Strict) + Zod    | Strict mode catches errors at compile time. Zod validates at runtime boundaries. Together: zero-gap type safety.                                                     |
| **Database**   | Supabase (PostgreSQL 15)       | RLS for row-level security. Realtime for live updates. pgvector for embeddings. Auth built-in. All from one provider.                                                |
| **ORM**        | Drizzle ORM                    | ~7.4KB gzipped. Type-safe. SQL-like syntax (no magic).`drizzle-kit push` for instant schema updates.                                                                 |
| **Payments**   | Universal Adapter              | Strategy Pattern wrapping Stripe, Polar, Lemon Squeezy, Dodo, Creem. Swap via env var. No vendor lock-in.                                                            |
| **Email**      | Postmark / Resend (Adapter)    | Postmark for deliverability. Resend for developer experience. Swap via env var. 6 i18n-ready React Email templates.                                                  |
| **AI Chat**    | Google Gemini (2.5 Flash Lite) | Fast inference, large context window, cost-effective. Streaming support.                                                                                             |
| **RAG**        | pgvector +`text-embedding-004` | 768-dimensional vectors stored in PostgreSQL. No separate vector DB needed. Cosine similarity search.                                                                |
| **Voice**      | ElevenLabs + Web Audio API     | High-quality TTS/STT. Web Audio API for browser playback without UI framework dependencies.                                                                          |
| **Queue**      | Upstash QStash                 | Serverless-native background jobs. At-least-once delivery. Built-in retry. Works on Vercel Edge.                                                                     |
| **Analytics**  | Universal Adapter (9 prov.)    | DataFast (default), GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel Analytics, Vemetric — swap via env var.                                                 |
| **Rate Limit** | Upstash Redis                  | Edge-compatible. Sub-millisecond latency. Sliding window algorithm. Circuit breaker pattern.                                                                         |
| **i18n**       | next-intl (3 languages)        | EN/ES/FR out of the box. Localized marketing, auth, and email templates. Cookie-based locale switcher. Add-locale workflow. Automated discrepancy detection scripts. |

---

## ⚡ Quick Start

### Prerequisites

Before you begin, ensure you have:

| Requirement | Minimum Version | Check Command    |
| :---------- | :-------------- | :--------------- |
| **Node.js** | 20.0+           | `node --version` |
| **npm**     | 10.0+           | `npm --version`  |
| **Git**     | 2.0+            | `git --version`  |

You'll also need accounts with these services:

| Service              | Required?          | What You Need                                                     | Free Tier?                  |
| :------------------- | :----------------- | :---------------------------------------------------------------- | :-------------------------- |
| **Supabase**         | ✅ Yes             | `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `DATABASE_URL` | ✅ Yes (2 free projects)    |
| **Payment Provider** | ⚡ For billing     | Stripe, Polar, Lemon Squeezy, Dodo, or Creem credentials          | ✅ Test mode available      |
| **Gemini**           | ⚡ For AI          | `GEMINI_API_KEY`                                                  | ✅ Free tier (1,500 RPD)    |
| **Upstash**          | ⚡ For rate limits | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`              | ✅ Free tier (10K/day)      |
| **Email Provider**   | ⚡ For emails      | `POSTMARK_API_KEY` or `RESEND_API_KEY`                            | ✅ Test/dev mode            |
| **ElevenLabs**       | ⚡ For voice       | `ELEVENLABS_API_KEY`                                              | ✅ Free tier (10K chars/mo) |
| **DataFast**         | ⚡ For analytics   | `NEXT_PUBLIC_DATAFAST_WEBSITE_ID`                                 | ✅ Free tier available      |

> 💡 **Tip:** Only Supabase is required to start developing. All other services degrade gracefully — the app works without them; those features are simply disabled.

### Step 1: Clone & Install

```bash
# Clone your private repo
git clone https://github.com/scalewithalap/agent-native-dev.git my-saas
cd my-saas

# Install dependencies
npm install
```

### Step 2: Environment Setup

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in your API keys. The **hard requirements** to start:

```bash
# Required — from Supabase Dashboard > Settings > API
DATABASE_URL="postgresql://..."
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="eyJ..."
```

### Step 3: Push Database Schema

```bash
npm run db:push
```

This uses Drizzle Kit to push your schema to Supabase. You should see tables created in your Supabase Dashboard > Table Editor.

### Step 4: Launch

```bash
npm run dev
```

Visit **`http://localhost:3000`** — your SaaS is running! 🚀

### Step 5: Verify Everything Works

| Check               | URL                               | What to Look For                |
| :------------------ | :-------------------------------- | :------------------------------ |
| 🏠**Landing Page**  | `http://localhost:3000`           | Hero section, pricing, features |
| 🩺**System Health** | `http://localhost:3000/system`    | Green status for all services   |
| 🔐**Auth Flow**     | `http://localhost:3000/signup`    | Registration form renders       |
| 📊**Dashboard**     | `http://localhost:3000/dashboard` | Loads after authentication      |

### Step 6: Rebrand (5 Minutes)

All brand identity is centralized in **one file**: `lib/config.ts`

```typescript
// lib/config.ts — The single source of truth for your brand
app: {
  name: "Your SaaS Name",
  shortName: "YourSaaS",
  description: "Your compelling tagline goes here...",
  author: { name: "Your Company" },
  links: {
    twitter: "https://twitter.com/yourcompany",
    github: "https://github.com/yourcompany",
  },
  legal: { companyName: "Your Company LLC" },
}
```

Edit this file and the **entire app** — from the header logo to the email footer — updates automatically. No search-and-replace across 50 files.

---

## 📂 Project Structure

```
/.agent
  /skills                  # 🧠 Authoritative Architecture Standards
    /agentnative-backend   #    Backend SKILL.md (DB, payments, security)
    /agentnative-frontend  #    Frontend SKILL.md (design system, motion)
    /agentnative-i18n      #    i18n SKILL.md (locales, namespaces, routing)
  /workflows               # 📋 13 step-by-step task playbooks

/app
  /actions                 # ⚡ Server Actions (mutations, form handlers)
  /api                     # 🌐 API Routes (19 directories)
    /webhooks              #    Payment webhook handlers
    /admin                 #    Admin-only endpoints
    /billing               #    Checkout, portal, subscription
    /support               #    AI chat, RAG, voice, tickets
  /(auth)                  # 🔐 Auth Pages (login, signup, reset, magic link, verified)
  /(marketing)             # 📢 Public Pages (landing, pricing, blog, legal, contact)
  /(protected)             # 🛡️ Authenticated Routes
    /dashboard             #    Home, settings, projects, support, admin
    /admin                 #    Admin panel (users, orgs, contacts, tickets, etc.)
    /billing               #    Subscription management
    /onboarding            #    Multi-step setup wizard

/components
  /analytics               # 📈 Analytics Tracking Providers
  /auth                    # 🔐 Auth Patterns (login, signup, magic-link)
  /blog                    # 📝 Blog Layout & Cards
  /dashboard               # 📊 Authenticated Dashboard Views
  /global                  # 🌍 Cross-Layout Components (Footer, etc)
  /i18n                    # 🌐 Locale Switcher UI
  /marketing               # 📢 Public Pages (landing, bento, hero, interactive)
  /providers               # 🔌 Global Context Providers
  /seo                     # 🔍 Metadata & JSON-LD Scripts
  /super-admin             # 🛡️ God-Mode Admin Panel UIs
  /support                 # 💬 Live Chat Widget & Tickets
  /ui                      # 🎨 shadcn/ui Design System (55+ components)

/lib
  /payments                # 💳 Universal Payment Adapter
    /providers             #    Stripe, Polar, LemonSqueezy, Dodo, Creem implementations
    /types.ts              #    PaymentProvider interface contract
  /ai                      # 🧠 Gemini Client, prompts, RAG utilities
  /db                      # 🗄️ Drizzle Schema (28 tables), migrations
  /email                   # 📧 Email Adapter (Postmark/Resend) + templates
  /config.ts               # ⚙️ Central configuration (brand, pricing, features)
  /realtime                # 📡 Supabase Realtime broadcast utilities
  /testimonials.ts         # 💬 Social proof data (used in auth pages)

/docs
  /deployment              # 🚀 Vercel & Railway deployment guides

/supabase
  /schema.sql              # 📋 Raw SQL schema (RLS policies, functions)

/tests
  /e2e                     # 🧪 Playwright E2E test suite
```

---

## 📚 Documentation Index

AgentNative ships with comprehensive documentation covering every aspect of the stack:

### 🏁 Getting Started

| Document                                 | Description                                                    |
| :--------------------------------------- | :------------------------------------------------------------- |
| [GETTING_STARTED.md](GETTING_STARTED.md) | Local development setup (zero-to-localhost in 5 mins)          |
| [docs/BACKEND.md](docs/BACKEND.md)       | Complete backend configuration (Supabase, payments, email, AI) |
| [docs/FRONTEND.md](docs/FRONTEND.md)     | Frontend development workflow and configuration                |
| [docs/EMAIL.md](docs/EMAIL.md)           | Custom SMTP and Email setup                                    |

### 🏗️ Architecture & Design

| Document                                                 | Description                                          |
| :------------------------------------------------------- | :--------------------------------------------------- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)             | Complete system architecture, data flows, ERD        |
| [docs/PAYMENTS.md](docs/PAYMENTS.md)                     | Payment system architecture and audit                |
| [docs/AI_AGENT_READINESS.md](docs/AI_AGENT_READINESS.md) | AI agent integration and machine readability report  |
| [docs/DATABASE.md](docs/DATABASE.md)                     | Database schema and conventions                      |
| [i18n SKILL.md](.agent/skills/agentnative-i18n/SKILL.md) | i18n namespace routing table and locale architecture |

### 🔒 Security & Quality

| Document                                               | Description                                                    |
| :----------------------------------------------------- | :------------------------------------------------------------- |
| [docs/SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md)       | Full security transparency report (passed — no critical vulns) |
| [docs/WORKFLOWS.md](docs/WORKFLOWS.md)                 | Guide to using the .agent/workflows system                     |
| [docs/GOD_LEVEL_PROMPTS.md](docs/GOD_LEVEL_PROMPTS.md) | AI assistant prompt library for development                    |

### 🚀 Deployment & Operations

| Document                                                       | Description                               |
| :------------------------------------------------------------- | :---------------------------------------- |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)                       | Deploy to Vercel (recommended) or Railway |
| [docs/TROUBLESHOOTING_GUIDE.md](docs/TROUBLESHOOTING_GUIDE.md) | Common issues and debugging guide         |

---

## ⚖️ How AgentNative Compares?

| Feature                             |             AgentNative             |    ShipFast    |    Supastarter    |   LaunchFast   | DIY (from scratch) |
| :---------------------------------- | :---------------------------------: | :------------: | :---------------: | :------------: | :----------------: |
| **Multi-Payment Provider**          |      ✅ 5 providers, swappable      | ❌ Stripe only |  ✅ 5 providers   | ❌ Stripe only |      ⏳ Weeks      |
| **AI Chat + RAG Knowledge Base**    |        ✅ Gemini + pgvector         |       ❌       | ⚠️ Basic (AI SDK) |       ❌       |      ⏳ Weeks      |
| **Voice Chat (TTS/STT)**            |            ✅ ElevenLabs            |       ❌       |        ❌         |       ❌       |      ⏳ Weeks      |
| **Glassmorphism Design System**     |             ✅ Complete             |    ❌ Basic    |     ❌ Basic      |    ❌ Basic    |     ⏳ Months      |
| **AI Agent Architecture**           |       ✅ SKILL.md + Workflows       |       ❌       |   ⚠️ AI Agents    |       ❌       |         ❌         |
| **Row Level Security**              |            ✅ All tables            |   ⚠️ Partial   |        ✅         |       ❌       |      ⏳ Days       |
| **Multi-Tenancy / Orgs**            |            ✅ Full RBAC             |       ❌       |        ✅         |       ❌       |      ⏳ Weeks      |
| **Affiliate System**                |             ✅ Built-in             |       ❌       |        ❌         |       ❌       |      ⏳ Weeks      |
| **AI Legal Generator**              |             ✅ Built-in             |       ❌       |        ❌         |       ❌       |         ❌         |
| **Admin Dashboard**                 |  ✅ Full-featured + Impersonation   |    ⚠️ Basic    |        ✅         |       ❌       |      ⏳ Weeks      |
| **E2E + Unit Tests + CI**           | ✅ 6 E2E + 43 Unit (466 tests) + CI |       ❌       |   ⚠️ Basic E2E    |       ❌       |      ⏳ Days       |
| **Rate Limiting + Circuit Breaker** |           ✅ Edge + Redis           |       ❌       |        ❌         |       ❌       |      ⏳ Days       |
| **Seat-Based Billing**              |        ✅ Stripe-native + DB        |       ❌       |        ❌         |       ❌       |      ⏳ Days       |

> 💡 **Honest Comparison:** We respect Supastarter — it's a solid kit. The difference is depth: AgentNative includes AI infrastructure (RAG pipeline, voice, legal generation), a premium design system, an affiliate engine, 9-provider analytics, and 15+ features Supastarter doesn't have. Compare for yourself at [supastarter.dev](https://supastarter.dev).

---

## 📜 License

This project is licensed under a **Commercial Source Code License**.

| ✅ You Can                               | ❌ You Cannot                          |
| :--------------------------------------- | :------------------------------------- |
| Build & sell **unlimited** SaaS products | Resell the source code as-is           |
| Modify the code for your projects        | Redistribute as a template/boilerplate |
| Deploy to any hosting platform           | Share access with unlicensed parties   |
| Use AI tools to modify the code          | Claim authorship of the original code  |

> **Seat-Based Licensing.** You may deploy unlimited projects. The constraint is the number of **Developer Seats** (individuals accessing the source code), determined by your tier. See [LICENSE.md](LICENSE.md) for complete terms.

---

## 💬 Support

We're here to help you ship successfully:

| Channel             | Link                                                | Best For                             |
| :------------------ | :-------------------------------------------------- | :----------------------------------- |
| 📚**Documentation** | `docs/` folder                                      | Setup, architecture, troubleshooting |
| 🐛**Bug Reports**   | GitHub Issues                                       | Bugs, feature requests               |
| 📧**Email Support** | [hi@scalewithalap.com](mailto:hi@scalewithalap.com) | Technical questions, license issues  |
| 🌐**Website**       | [scalewithalap.com](https://scalewithalap.com)      | Updates, blog, announcements         |

---

**_Built with ❤️ by Scale with Alap._**
Copyright © 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [X](https://x.com/scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [Facebook](https://www.facebook.com/scalewithalap)
