# Architecture

> System design, data flows, component boundaries, and integration topology for the AgentNative stack.

## Technology Stack

| Layer          | Technology                       | Purpose                                            |
| :------------- | :------------------------------- | :------------------------------------------------- |
| Framework      | Next.js 16 (App Router)          | RSC, Server Actions, edge middleware               |
| Language       | TypeScript 5 (Strict)            | Zero `any`, compile-time safety                    |
| Database       | PostgreSQL 15 (Supabase)         | 28 tables, RLS on every table                      |
| ORM            | Drizzle ORM                      | Type-safe SQL, schema-driven                       |
| Auth           | Supabase Auth                    | PKCE, OAuth, MFA, passkeys                         |
| Payments       | Universal Adapter (5 providers)  | Strategy pattern, env var swap                     |
| AI             | Gemini 2.5 Flash Lite            | Chat, intent classification, legal                 |
| Embeddings     | `text-embedding-004` + pgvector  | 768-dim, cosine similarity RAG                     |
| Voice          | ElevenLabs                       | TTS (`eleven_multilingual_v2`) + STT (`scribe_v1`) |
| Email          | Universal Adapter (2 providers)  | Postmark / Resend                                  |
| Analytics      | Universal Adapter (9 providers)  | Swap via env var                                   |
| Rate Limiting  | Upstash Redis                    | Edge middleware, circuit breaker                   |
| Background     | Trigger.dev / QStash             | Scheduled tasks, email jobs                        |
| Styling        | Tailwind CSS v4 + shadcn/ui (57) | OKLCH, Glassmorphism 2.0                           |
| Motion         | `motion/react` (LazyMotion)      | Spring physics, ~15KB vs ~100KB                    |
| i18n           | next-intl                        | 3 languages, 14 sub-modules                        |
| Testing        | Vitest + Playwright              | 466 unit + 6 E2E suites                            |
| API            | oRPC + OpenAPI 3.0.3 + Scalar    | Type-safe RPC, interactive docs                    |
| Error Tracking | Sentry                           | PII opt-in, GDPR-safe default                      |

## Request Lifecycle

Every request passes through this pipeline:

```
Browser Request
    ↓
proxy.ts (Edge Middleware)
    ├── Route classification (public / auth / protected / admin / API)
    ├── Rate limiting (Upstash Redis, per-tier from lib/config/pricing.ts)
    ├── Circuit breaker (auto IP ban after 5 violations)
    ├── CSP nonce generation (per-request, strict-dynamic)
    ├── CSRF validation (double-submit cookie + future-timestamp guard)
    ├── Auth session refresh (Supabase token rotation)
    ├── MFA enforcement (AAL2 check via getAuthenticatorAssuranceLevel())
    └── Feature flag redirects (disabled modules → /dashboard)
    ↓
Next.js App Router
    ├── Layout (fonts, ThemeProvider, MotionProvider, NextIntlClientProvider)
    ├── Server Component (data fetching via Server Actions)
    └── Client Component (interactive UI, motion animations)
    ↓
Server Actions (app/actions/)
    ├── 1. Auth check → supabase.auth.getUser()
    ├── 2. Zod validation → schema.safeParse(input)
    ├── 3. Drizzle operation → db.select/insert/update/delete
    └── 4. Cache invalidation → revalidatePath()
    ↓
PostgreSQL (Supabase)
    ├── RLS policies enforce data isolation at the query level
    ├── Drizzle ORM parameterizes all queries (SQL injection prevention)
    └── Indexes optimized for RLS admin checks + common query patterns
```

## Directory Structure

```
app/
├── (marketing)/          # Public pages: landing, pricing, blog, contact, docs, API ref
├── (auth)/               # Login, signup, forgot/reset password, invite accept, verified
├── (protected)/          # Dashboard, billing, settings, super-admin, onboarding
│   └── dashboard/
│       ├── analytics/    # Usage analytics with Recharts
│       ├── billing/      # Subscription management, invoices
│       ├── organizations/# Multi-tenant team management
│       ├── projects/     # Project CRUD
│       ├── settings/     # Profile, security (MFA/passkeys), notifications, activity log
│       └── super-admin/  # 14-module admin panel (users, orgs, tickets, KB, blog, legal, etc.)
└── api/
    ├── auth/callback/    # OAuth + magic link code exchange
    ├── health/           # Service health endpoint
    ├── rpc/[...path]/    # oRPC handler (type-safe API)
    └── webhooks/         # Payment provider webhooks (stripe, polar, lemon-squeezy, dodo, creem)

components/
├── auth/                 # Split-screen auth UI, MFA challenge, passkey components
├── dashboard/            # Sidebar, nav, charts, settings panels, org switcher
├── global/               # Header, footer, chat widget, theme toggle
├── marketing/            # Landing page sections (hero, features, pricing, testimonials)
├── super-admin/          # Admin panel modules (14 modules)
├── support/              # Ticket UI, chat widget internals
└── ui/                   # 57 shadcn/ui primitives (you own the code)

lib/
├── ai/                   # Gemini client, RAG pipeline, intent classification, embeddings
├── api/                  # oRPC routers, procedures, middleware
├── auth/                 # Supabase client factory (server, client, admin), RBAC helpers
├── config/               # App config, pricing tiers, feature flags (single source of truth)
├── db/                   # Drizzle client + schema/ (domain files: users, billing, support, etc.)
├── email/                # Universal Email Adapter (Postmark/Resend), templates, i18n content
├── payments/             # Universal Payment Adapter (5 providers), types, utils
├── seo/                  # Metadata generators, JSON-LD schemas
└── validations/          # Shared Zod schemas

locales/
├── frontend/             # UI translations: en.ts, es.ts, fr.ts (14 sub-modules each)
└── emails/               # Email content: en.ts, es.ts, fr.ts

.agent/
├── skills/               # 3 SKILL.md files (backend, frontend, i18n)
└── workflows/            # 14 step-by-step playbooks
```

## Integration Architecture

### Universal Payment Adapter

```
lib/payments/
├── types.ts              # PaymentProvider interface contract
├── index.ts              # Factory: getPaymentProvider() reads PAYMENT_PROVIDER env var
├── utils.ts              # mapProductNameToTier(), shared helpers
└── providers/
    ├── stripe.ts         # Stripe SDK implementation
    ├── polar.ts          # Polar SDK implementation
    ├── lemon-squeezy.ts  # LemonSqueezy API implementation
    ├── dodo.ts           # Dodo Payments API implementation
    └── creem.ts          # Creem API implementation
```

**Pattern:** Strategy. All providers implement the same `PaymentProvider` interface. Application code calls `getPaymentProvider()` — never references a specific provider. Switching providers is a single env var change with zero code modifications.

**Webhook flow:**

```
Provider sends webhook
    ↓
app/api/webhooks/[provider]/route.ts
    ↓
Read raw body + signature header(s)
    ↓
provider.handleWebhook(payload, signature) — HMAC-SHA256 verification
    ↓
processWebhookEvent(eventId, provider, handler) — idempotency via webhook_logs
    ↓
syncSubscriptionToDb() — update profiles.subscription_tier + subscriptions table
```

### AI & RAG Pipeline

```
User message (text or voice)
    ↓
Language detection (Gemini classifyIntent — auto-detects 100+ languages)
    ↓
Generate embedding (text-embedding-004, 768 dimensions)
    ↓
pgvector cosine similarity search against knowledge_base table
    ↓
Inject top-K context into Gemini prompt
    ↓
Gemini 2.5 Flash Lite generates response (in detected language)
    ↓
[Optional] ElevenLabs TTS converts response to speech (29+ languages)
    ↓
Response delivered to chat widget (Web Audio API playback)
```

**Key properties:**

- Lazy conversation creation — DB record created on first message, not widget open
- Guest access — no authentication required for chat or voice
- Message deduplication — client-side + event IDs prevent duplicates

### Email Adapter

```
lib/email/
├── index.ts              # sendEmail() — reads EMAIL_PROVIDER env var
├── types.ts              # EmailTemplateType (strict union of 7 template names)
├── providers/
│   ├── postmark.ts       # Postmark SDK (auto-chunks at 500 for batch)
│   └── resend.ts         # Resend SDK (Promise.allSettled metrics)
└── templates/            # React Email templates (6 i18n-ready templates)
```

### Analytics Adapter

```
lib/analytics/
├── index.ts              # getAnalyticsProvider() — reads NEXT_PUBLIC_ANALYTICS_PROVIDER
├── types.ts              # AnalyticsProvider interface (10 event helpers)
└── providers/            # 9 implementations (DataFast, GA4, Mixpanel, PostHog, etc.)
```

PII protection: `trackSignup()` excludes email. NPM SDK integration for PostHog and Mixpanel (no CDN script injection). SSR safety guard prevents client analytics from instantiating on the server.

## Data Model Overview

### Entity Relationships

```
auth.users (Supabase-managed)
    └── profiles (1:1)
            ├── subscriptions (1:many)
            ├── purchases (1:many)
            ├── invoices (1:many)
            ├── projects (1:many)
            ├── activity_logs (1:many)
            ├── ai_conversations (1:many)
            │       └── ai_messages (1:many)
            ├── support_tickets (1:many)
            │       └── ticket_replies (1:many)
            ├── api_keys (1:many)
            │       └── api_usage_logs (1:many)
            ├── passkeys (1:many)
            ├── notification_preferences (1:1)
            └── organizations (owner, 1:many)
                    └── org_members (many:many with profiles)
                    └── org_invitations (1:many)

Standalone:
    ├── posts ← blog_categories (many:1)
    ├── knowledge_base (RAG vectors)
    ├── generated_legal_docs
    ├── contact_submissions
    ├── waitlist
    ├── webhook_logs
    ├── webauthn_challenges
    ├── affiliates → referrals → affiliate_payouts
    └── user_legal_consents
```

### Key Design Decisions

| Decision                       | Rationale                                                            |
| :----------------------------- | :------------------------------------------------------------------- |
| UUID primary keys              | Globally unique, no sequential ID enumeration                        |
| `timestamptz` everywhere       | Timezone-aware, no UTC conversion bugs                               |
| `text` not `varchar`           | PostgreSQL treats them identically; `text` avoids arbitrary limits   |
| Hard deletes with CASCADE      | Simpler data model; audit trail in `activity_logs` preserves history |
| JSONB for metadata columns     | Flexible extension points (goals, product_usage, line_items)         |
| Barrel re-exports in schema.ts | Single import point; domain files keep schema organized              |

## Security Architecture

```
                    ┌──────────────────────────────────────┐
                    │           Edge Layer                 │
                    │  Rate Limiting (Upstash Redis)       │
                    │  Circuit Breaker (auto IP ban)       │
                    │  CSP Nonce (per-request)             │
                    │  CSRF (double-submit cookie)         │
                    └──────────────┬───────────────────────┘
                                   │
                    ┌──────────────▼───────────────────────┐
                    │        Application Layer             │
                    │  Auth Check (supabase.auth.getUser)  │
                    │  MFA Enforcement (AAL2 check)        │
                    │  Zod Input Validation                │
                    │  Ownership Verification              │
                    └──────────────┬───────────────────────┘
                                   │
                    ┌──────────────▼───────────────────────┐
                    │         Database Layer                │
                    │  RLS on all 28 tables                │
                    │  Drizzle parameterized queries       │
                    │  FOR UPDATE row locks (credits)      │
                    │  Composite indexes (20+)             │
                    └─────────────────────────────────────┘
```

## Configuration Architecture

All behavioral configuration flows from a single source of truth:

```
lib/config.ts (barrel export)
    ├── lib/config/app.ts        # App name, URL, feature flags, legal info
    ├── lib/config/pricing.ts    # PRICING_TIERS: prices, limits, credits, rate limits, provider IDs
    └── lib/config/billing.ts    # Billing model toggles (subscriptions, lifetime, credits, seats, trials)
```

Feature flags gate both UI and server-side logic:

```typescript
// UI
{config.features.organizations && <OrgSwitcher />}

// Server
if (!isOrganizationsEnabled()) return { success: false, error: t("disabled") };
```

Helper functions: `isProjectsEnabled()`, `isOrganizationsEnabled()`, `isCreditsEnabled()`, `isSeatsEnabled()`, `isSubscriptionsEnabled()`, `isLifetimePurchasesEnabled()`, `isTrialEnabled()`, `isBlogEnabled()`, `isAiChatEnabled()`, `isWaitlistEnabled()`, `isI18nEnabled()`, `isAnalyticsEnabled()`, `isStorageEnabled()`, `isEmailEnabled()`.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
