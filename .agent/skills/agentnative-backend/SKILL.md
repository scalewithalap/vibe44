---
name: agentnative-backend
description: Backend architecture, schema, patterns, and security for AI agent code generation. Covers Server Actions, API routes, Drizzle schema (30 tables), Universal Payment Adapter (5 providers), Supabase Auth with RBAC, RAG pipeline, voice, rate limiting, email adapter, analytics adapter (9 providers), and oRPC.
---

# AgentNative Backend Architecture

> **Source of Truth** for all backend development. Read `lib/db/schema/` domain files (barrel: `lib/db/schema.ts`) for exact column definitions. Read `lib/config/` (barrel: `lib/config.ts`) for pricing, features, and limits.

## Critical Rules (Read First)

> [!CAUTION]
> **Top 5 Mistakes That Cause Bugs:**
>
> 1. Using `'admin'` instead of `'super-admin'` for platform admin checks — org admin ≠ platform admin
> 2. Importing payment SDKs directly instead of using `getPaymentProvider()` factory
> 3. Trusting client-provided `userId` instead of deriving from `supabase.auth.getUser()`
> 4. Using `createClient()` in webhooks — webhooks have no user context, use `createServiceRoleClient()`
> 5. Hardcoding strings in UI — all user-facing text MUST use i18n translation keys via `.agent/skills/agentnative-i18n/SKILL.md`
>
> **Supabase Client Matrix:**
>
> | Context                   | Client                      | Import                  |
> | :------------------------ | :-------------------------- | :---------------------- |
> | Server Component / Action | `createClient()`            | `@/lib/supabase/server` |
> | Browser Component         | `createClient()`            | `@/lib/supabase/client` |
> | Webhook / Service Role    | `createServiceRoleClient()` | `@/lib/supabase/server` |

---

## Core Stack

| Layer      | Technology              | Purpose                                       |
| :--------- | :---------------------- | :-------------------------------------------- |
| Framework  | Next.js 16 (App Router) | Server Actions, RSC, Edge Runtime             |
| Language   | TypeScript 5 (Strict)   | Zero `any`, full type coverage                |
| Database   | PostgreSQL (Supabase)   | RLS, Realtime, pgvector                       |
| ORM        | Drizzle ORM             | Type-safe SQL, migrations                     |
| Auth       | Supabase Auth           | OAuth, Magic Link, Passkeys, MFA              |
| Payments   | Universal Adapter       | 5 providers (strategy pattern)                |
| Email      | Postmark / Resend       | React Email templates, i18n content           |
| AI         | Google Gemini           | Chat (2.5-flash-lite), Embeddings (v1 API)    |
| Voice      | ElevenLabs              | TTS (eleven_multilingual_v2), STT (scribe_v2) |
| Queue      | Upstash QStash          | Background jobs, scheduled tasks              |
| Tasks      | Trigger.dev v4          | Cron jobs, retries, observability             |
| Rate Limit | Upstash Redis           | Edge rate limiting, circuit breaker           |
| Monitoring | Sentry                  | Error tracking, APM, session replay           |
| Analytics  | Universal Adapter       | 9 providers (strategy pattern)                |
| API Layer  | oRPC                    | Type-safe RPC (~12 endpoints)                 |
| Validation | Zod                     | Runtime schema validation                     |

---

## Directory Structure

```
app/
├── actions/              # Server Actions (15 files)
│   ├── admin.ts          # Admin operations
│   ├── affiliate.ts      # Affiliate system
│   ├── api-keys.ts       # API key CRUD
│   ├── billing.ts        # Subscription/checkout
│   ├── contact.ts        # Contact form
│   ├── dashboard.ts      # Dashboard data
│   ├── impersonation.ts  # Admin impersonation
│   ├── mfa.ts            # MFA enrollment/verify
│   ├── onboarding.ts     # User onboarding
│   ├── organization.ts   # Org/team management
│   ├── passkeys.ts       # WebAuthn management
│   ├── projects.ts       # Project CRUD
│   ├── support-tickets.ts # Support system
│   ├── user.ts           # Profile operations
│   └── waitlist.ts       # Waitlist signup
└── api/                  # API Routes (19 groups)
    ├── admin/            # Admin endpoints
    ├── affiliate/        # Affiliate tracking
    ├── analytics/        # Dashboard data
    ├── auth/             # Auth callbacks, passkey ceremonies, reset-password
    ├── billing/          # Checkout, portal, cancel, guest-checkout
    ├── dashboard/        # Dashboard stats
    ├── developer/        # API key management
    ├── health/           # System health check
    ├── invitations/      # Org invite acceptance
    ├── invoices/         # Invoice PDF generation
    ├── legal/            # Legal document generation
    ├── projects/         # Project CRUD
    ├── qstash/           # Background job handlers
    ├── rpc/[[...rest]]/  # oRPC catch-all handler
    ├── support/          # AI chat, conversations, history, voice TTS/STT
    ├── upload/           # File upload (presigned URLs)
    ├── user/             # Profile, avatar, activity
    ├── waitlist/         # Waitlist signup
    └── webhooks/         # Payment webhooks (per provider)

lib/
├── actions/              # error-handler.ts (standardized handleActionError wrapper)
├── activity/             # logActivity() — centralized audit logging (never inline db.insert)
├── admin/                # verifyAdmin() (returns {userId,email,role}|null), impersonation.ts
├── types/                # action-result.ts — shared ActionResult<T> type
├── affiliate/            # Affiliate system helpers
├── ai/                   # client.ts (shared singleton), gemini.ts, embeddings.ts, elevenlabs.ts
├── analytics/            # index.ts (factory), providers/ (9 adapters)
├── api/                  # API middleware utilities
├── api-keys/             # API key generation & validation
├── auth/                 # Auth helpers: requireUser(), getUser() (JWT-verified)
├── billing/              # Billing logic, credit helpers
├── cache/                # cachedQuery() wrapper, CACHE_TAGS, CACHE_TTL
├── constants/            # api-routes.ts (~30 typed API URLs), storage.ts (keys)
├── db/                   # index.ts (Drizzle client), schema.ts (barrel), schema/ (14 domain files)
├── email/                # index.ts (factory), templates/, providers/
├── i18n/                 # request.ts, routing.ts
├── invoices/             # PDF generation & invoice logic
├── legal-generator/      # AI legal docs
├── payments/             # index.ts (factory), types.ts, db-sync.ts, utils.ts, providers/
├── qstash/               # QStash background jobs
├── trigger/              # Trigger.dev background jobs
├── ratelimit/            # Tier-based limits + circuit breaker
├── realtime/             # broadcast.ts (Supabase Realtime)
├── rpc/                  # oRPC server, router, client, routers/
├── security/             # ssrf.ts, crypto.ts
├── seo/                  # generatePageMetadata(), JSON-LD schemas
├── storage/              # File upload presigned URLs
├── supabase/             # client.ts (browser), server.ts (SSR + service role), admin.ts
├── system/               # sentry.ts, logger.ts (env-aware — debug is no-op in prod)
├── validations/          # Shared Zod schemas
├── webhooks/             # Webhook utilities
├── config.ts             # Barrel re-export from config/ (pricing, app, environment, feature gates)
└── utils.ts              # General utilities

proxy.ts                  # Root middleware (auth, rate limit, CSRF, i18n)
```

---

## Server Action vs API Route

| Use Case                       | Pattern                              | Why                                            |
| :----------------------------- | :----------------------------------- | :--------------------------------------------- |
| Form submissions, DB mutations | **Server Action** (`app/actions/`)   | Direct RPC, auto-revalidation, no fetch needed |
| Data fetching (RSC)            | **Direct query** in Server Component | No waterfall, co-located                       |
| Webhooks                       | **API Route** (`app/api/webhooks/`)  | External services POST to HTTP endpoints       |
| File uploads, streaming        | **API Route**                        | Need raw request body / ReadableStream         |
| WebAuthn ceremonies            | **API Route**                        | Challenge-response protocol needs HTTP         |

> ⚠️ **Build Requirement:** Any API route calling `getTranslations()` from `next-intl/server` MUST export `export const dynamic = "force-dynamic"`.

---

## API Route Security Rules

> [!IMPORTANT]
> **Top 10 Rules (enforced across 58 API routes + 15 server action files):**
>
> 1. **NEVER return raw `error.message`** — use generic/translated errors only
> 2. **Validate ALL query params with Zod** before Drizzle `eq()`
> 3. **Select only required columns** — NEVER use `.select()` without explicit fields
> 4. **Guard env vars in factory clients** — throw if `SUPABASE_SECRET_KEY` missing
> 5. **Use atomic SQL for counters** — `sql\`COALESCE(${column}, 0) + 1\`` prevents TOCTOU
> 6. **NEVER send PII to AI providers** — exclude `userId` and `email` from prompts
> 7. **Validate forms with Zod** — NEVER use `as any` casts or unvalidated `FormData`
> 8. **Use centralized `logActivity()`** — NEVER use raw `db.insert(activityLogs)`
> 9. **Rate-limit ALL public endpoints** — IP-based for waitlist, affiliate, guest checkout, contact, voice
> 10. **Paginate ALL admin list queries** — cursor-based or offset-based, no unbounded `SELECT`
>
> 📖 **Full 22-rule list:** [docs/security/SECURITY_AUDIT.md](../../docs/security/SECURITY_AUDIT.md)
>
> **Admin routes:** ALWAYS use `verifyAdmin()` from `@/lib/admin`. Return type: `{ userId, email, role }` — use `.userId`, NEVER `.id`.

---

## Centralized Server Action Utilities

> ⚠️ **MANDATORY:** NEVER define `ActionResult` or auth helpers locally. ALWAYS import from shared locations.

| Utility            | Import                      | Purpose                                                          |
| :----------------- | :-------------------------- | :--------------------------------------------------------------- |
| `ActionResult<T>`  | `@/lib/types/action-result` | Canonical response type for all server actions                   |
| `requireUser()`    | `@/lib/auth/server`         | Auth check — throws if unauthenticated                           |
| `getUser()`        | `@/lib/auth/server`         | Auth check — returns `null` if unauthenticated                   |
| `verifyAdmin()`    | `@/lib/admin`               | Admin auth — returns `{ userId, email, role }` or `null`         |
| `logActivity()`    | `@/lib/activity`            | Activity logging — NEVER use inline `db.insert(activityLogs)`    |
| `cachedQuery()`    | `@/lib/cache`               | Caches async functions; gated by `shouldEnableCache()`           |
| `CACHE_TAGS`       | `@/lib/cache`               | Type-safe cache tag constants for `revalidateTag()` invalidation |
| `CACHE_TTL`        | `@/lib/cache`               | Predefined TTL: `short` (60s), `medium` (300s), `long` (3600s)   |
| `getPricingTier()` | `@/lib/config/pricing`      | Returns tier config (limits, rate limits) for a given tier ID    |

### Server Action Template

```typescript
"use server";
import { requireUser } from "@/lib/auth/server";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { getProjectSchemas, type CreateProjectInput } from "@/lib/validations";
import { logActivity } from "@/lib/activity";
import type { ActionResult } from "@/lib/types/action-result";

export async function createResource(
  input: CreateProjectInput,
): Promise<ActionResult<{ id: string }>> {
  // 1. Auth — use centralized requireUser (throws if unauthed)
  const user = await requireUser();
  // 2. Validate (i18n-aware factory)
  const t = await getTranslations("Validations");
  const schemas = getProjectSchemas(t);
  const parsed = schemas.create.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.message };
  // 3. DB operation
  const result = await db
    .insert(resources)
    .values({ userId: user.id, name: parsed.data.title })
    .returning();
  // 4. Activity log + Revalidate
  await logActivity({
    userId: user.id,
    action: "profile_update",
    description: "Created resource",
  });
  revalidatePath("/dashboard");
  return { success: true, data: { id: result[0].id } };
}
```

---

## Validation Architecture (`lib/validations/`)

All schemas with user-facing messages are **factory functions** accepting a translation function `t`.

| Factory Function          | Schemas                                    | Used In               |
| :------------------------ | :----------------------------------------- | :-------------------- |
| `getUserSchemas(t)`       | `updateProfile`, `notificationPreferences` | `actions/user.ts`     |
| `getUserProfileSchema(t)` | profile form                               | `actions/user.ts`     |
| `getProjectSchemas(t)`    | `create`, `update`, `delete`               | `actions/projects.ts` |
| `getApiKeySchemas(t)`     | `create`, `revoke`, `update`               | `actions/api-keys.ts` |
| `getContactSchemas(t)`    | `submit`, `updateStatus`                   | `actions/contact.ts`  |
| `getTicketSchemas(t)`     | `create`, `update`, `reply`, `escalate`    | `actions/tickets.ts`  |
| `getWaitlistSchemas(t)`   | `join`                                     | `actions/waitlist.ts` |

**Static schemas** (no user-facing messages): `billingSchemas`, `onboardingSchemas`, `supportSchemas`, `adminSchemas`

**Server Action pattern:** `const t = await getTranslations("Validations"); const schemas = getXxxSchemas(t);`

**Client Component pattern:** `const t = useTranslations("Validations"); const schemas = getXxxSchemas(t);`

**Type inference** — Use `ReturnType` (no runtime instantiation):

```typescript
type SchemasReturn = ReturnType<typeof getProjectSchemas>;
export type CreateProjectInput = z.infer<SchemasReturn["create"]>;
```

---

## Database Schema (30 Tables)

> **Source of truth**: `lib/db/schema/` domain files (barrel: `lib/db/schema.ts`). All tables use UUID PKs, timestamptz, text over varchar. Hard deletes with CASCADE.

| Table                      | Purpose                       | Key Columns                                                           |
| :------------------------- | :---------------------------- | :-------------------------------------------------------------------- |
| `profiles`                 | Users (links to auth.users)   | `email`, `subscription_tier`, `role`, `credits_used`, `active_org_id` |
| `subscriptions`            | Payment provider sync         | `provider`, `provider_subscription_id`, `status`                      |
| `purchases`                | One-time payment audit trail  | `provider`, `tier_granted`, `amount`, `referral_id`                   |
| `invoices`                 | Billing records for PDF       | `invoice_number`, `amount`, `line_items` (JSONB)                      |
| `projects`                 | User projects                 | `user_id`, `title`, `status`                                          |
| `api_keys`                 | Developer API keys            | `key_hash`, `scopes`, `rate_limit`, `usage_count`                     |
| `activity_logs`            | User audit trail              | `action`, `metadata`, `ip_address`                                    |
| `notification_preferences` | Email settings                | `marketing_emails`, `security_emails`                                 |
| `posts`                    | Blog CMS                      | `slug`, `content`, `published`, `author_id`                           |
| `blog_categories`          | Post categorization           | `name`, `slug`                                                        |
| `waitlist`                 | Pre-launch signups            | `email`, `source`                                                     |
| `contact_submissions`      | Contact form inbox            | `name`, `email`, `subject`, `message`, `status`                       |
| `generated_legal_docs`     | AI legal documents            | `type`, `content`, `version`, `is_published`                          |
| `ai_conversations`         | Chat threads                  | `user_id`, `status`, `message_count`                                  |
| `ai_messages`              | Chat messages                 | `conversation_id`, `role`, `content`                                  |
| `support_tickets`          | Support tickets               | `subject`, `priority`, `status`, `assigned_to`                        |
| `ticket_replies`           | Ticket threads                | `ticket_id`, `content`, `is_internal`                                 |
| `organizations`            | Multi-tenant teams            | `name`, `slug`, `owner_id`, `max_members`, `seat_count`               |
| `org_members`              | Organization membership       | `org_id`, `user_id`, `role` (owner/admin/member)                      |
| `org_invitations`          | Pending invites               | `email`, `token`, `status`, `expires_at`                              |
| `affiliates`               | Affiliate partners            | `code`, `commission_rate`, `total_earnings`                           |
| `referrals`                | Click/conversion tracking     | `affiliate_id`, `status`, `commission_amount`                         |
| `affiliate_payouts`        | Payout records                | `amount`, `status`, `payment_method`                                  |
| `api_usage_logs`           | API request analytics         | `endpoint`, `method`, `status_code`, `response_time_ms`               |
| `webhook_logs`             | Webhook idempotency           | `event_id`, `provider`, `status`, `attempts`                          |
| `knowledge_base`           | RAG vector storage            | `title`, `content`, `embedding` (vector 768)                          |
| `passkeys`                 | WebAuthn credentials          | `credential_id`, `public_key`, `counter`                              |
| `webauthn_challenges`      | Challenge tokens (60s expiry) | `challenge`, `expires_at`                                             |
| `auth_events`              | Security event log            | `event_type`, `user_id`, `ip_address`, `severity`, `metadata`         |
| `user_legal_consents`      | GDPR consent tracking         | `user_id`, `document_type`, `version`, `consented_at`                 |

**Critical SQL Functions:** `deduct_credits()` (atomic `FOR UPDATE` lock, tier validation, activity logging, `service_role` only), `search_knowledge_base()` (pgvector cosine), `cleanup_expired_webauthn_challenges()` (hourly cron)

**Role Values:** `'user'` (default), `'super-admin'` (platform owner, hyphenated — NOT `super_admin`)

**Indexing:** 3-tier architecture — partial index for RLS admin checks, 20+ composite indexes, single-column only where NOT leading a composite. NEVER add redundant single-column indexes.

> 📖 **Deep Dive:** [docs/architecture/DATABASE.md](../../docs/architecture/DATABASE.md)

---

## Payment Architecture

**Factory pattern** — `getPaymentProvider()` reads `PAYMENT_PROVIDER` env var. NEVER import provider SDKs directly.

```typescript
import { getPaymentProvider } from "@/lib/payments";
const provider = await getPaymentProvider();
await provider.createCheckoutSession({ ... });
```

**5 Providers:** Stripe, Polar, Lemon Squeezy, Dodo, Creem

**PaymentProvider Interface** (`lib/payments/types.ts`):

- `createCheckoutSession()` / `createBillingPortalSession()`
- `handleWebhook(payload, headers)` — full header passthrough for HMAC verification
- `getSubscription()` / `cancelSubscription(subscriptionId, options?)` — `immediate` flag for instant cancel; defaults to graceful (cancel at period end)
- `getOrCreateCustomer()` — checks DB first, persists via `saveCustomerId`

**Cancellation default:** All 5 providers cancel at period end. Immediate cancellation (`{ immediate: true }`) only for account deletion.

**Pricing Tiers** (`lib/config/pricing.ts`): Free ($0) / Starter ($29/mo) / Pro ($49/mo)

**Webhook Idempotency** (`lib/payments/db-sync.ts`):

- `isWebhookEventProcessed(provider, eventId)` — entity-ID-only keys (NOT `${eventType}_${entity.id}`)
- Always: verify signatures → check idempotency → sync DB → create invoice → return 200

> 📖 **Deep Dive:** [docs/architecture/PAYMENTS.md](../../docs/architecture/PAYMENTS.md) — provider-specific hardening, DB sync utilities, billing models

---

## Authentication & Middleware

**Middleware pipeline** (`proxy.ts`): IP ban → Rate limit (Upstash) → CSRF (1-hour TTL) → Auth (Supabase) → AAL enforcement → Feature flag redirect

**Protected Routes:** `/dashboard/*`, `/billing/*`, `/onboarding` → require auth
**Admin Routes:** `/admin/*` → require `role === 'super-admin'`

**Auth Methods:** Email/password, magic links, OAuth (Google, GitHub, Discord, Apple, Twitter+), Passkeys (WebAuthn), MFA (TOTP)

**CSRF:** Double-submit cookie (HttpOnly, 1-hour token expiry). Exempt: `/api/webhooks/*`, `/api/auth/*`, `/api/health`, `/api/qstash`, `/api/waitlist`, `/api/affiliate/track`, `/api/billing/guest-checkout`

**Universal MFA Enforcement:** Edge middleware queries AAL for every authenticated user. If `nextLevel === 'aal2'` but `currentLevel !== 'aal2'`, redirects to `/login?mfa=pending` regardless of auth method.

> [!CAUTION]
> MFA status checks and TOTP verification MUST execute on the browser Supabase client — NEVER via server actions — to avoid stale cookie sync issues.

> 📖 **Deep Dive:** [docs/architecture/AUTHENTICATION.md](../../docs/architecture/AUTHENTICATION.md) — full auth flows, passkey setup, password reset, email verification

---

## Rate Limiting & Circuit Breaker

```typescript
// lib/ratelimit/
const EDGE_LIMIT = { requests: 60, window: "1 m" }; // Per IP before auth
const TIER_LIMITS = {
  free: { requests: 100, window: "1 m" },
  starter: { requests: 500, window: "1 m" },
  pro: { requests: 2000, window: "1 m" },
};
// Circuit Breaker: 5 violations in 5 min → 1 hour IP ban
```

**Graceful degradation:** `rateLimit()` (tier-based) fails open when Redis is unavailable. `edgeRateLimit()` (middleware) fails closed — security-critical path blocks unknown traffic.

---

## AI Services

> [!IMPORTANT]
> `text-embedding-004` requires `apiVersion: "v1"`. Default (v2) returns 404.

| Service    | Model                           | Dimension | Access                                       |
| :--------- | :------------------------------ | :-------- | :------------------------------------------- |
| Chat       | `gemini-3.1-flash-lite-preview` | —         | 100+ languages                               |
| Intent     | `gemini-3.1-flash-lite-preview` | —         | `classifyIntent()`                           |
| Embeddings | `text-embedding-004` (v1 API)   | 768       | Server only                                  |
| TTS        | `eleven_multilingual_v2`        | —         | 29+ languages                                |
| STT        | `scribe_v2`                     | —         | No auth (guests), diarization, event tagging |

**Shared Client:** `getGeminiClient()` returns singleton `GoogleGenAI`. `isGeminiEnabled()` gates on `GEMINI_API_KEY`.

**RAG Pipeline:** `generateEmbedding()` → `searchKnowledgeBase()` via Supabase RPC → pgvector IVFFlat index

> 📖 **Deep Dive:** [docs/ai/AI_AND_VOICE.md](../../docs/ai/AI_AND_VOICE.md)

---

## Email Architecture

**Factory pattern** — `getEmailProvider()` reads `EMAIL_PROVIDER` env var (postmark/resend).

**6 Templates:** welcome, password-reset, subscription-confirmed, payment-receipt, trial-expiring, contact-notification

**i18n:** `getEmailContent(locale)` falls back to English.

> 📖 **Deep Dive:** [docs/architecture/EMAIL.md](../../docs/architecture/EMAIL.md) — provider details, template reference, batch limits

---

## Analytics (Universal Adapter)

**9 Providers:** DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric

**Switch:** `NEXT_PUBLIC_ANALYTICS_PROVIDER` env var. Async `import()` factory — only active provider loaded.

**Pre-built events:** `trackSignup()`, `trackCheckout()`, `trackPageView()`, `identifyUser()`, `resetAnalytics()`

> 📖 **Deep Dive:** [docs/architecture/BACKEND.md](../../docs/architecture/BACKEND.md) — provider-specific security, token validation

---

## Organization RBAC

| Action                | Member | Org Admin | Owner | Super-Admin |
| :-------------------- | :----: | :-------: | :---: | :---------: |
| View org data         |   ✅   |    ✅     |  ✅   |     ✅      |
| Invite/remove members |   ❌   |    ✅     |  ✅   |     ✅      |
| Update org settings   |   ❌   |    ✅     |  ✅   |     ✅      |
| Delete org / transfer |   ❌   |    ❌     |  ✅   |     ✅      |

**Seat Billing:** `org.seatCount` overrides `maxMembers`. `isSeatsEnabled()` auto-returns `false` when orgs disabled.

**Feature Flags:** `config.features.organizations` and `config.features.projects` are **fully independent**.

---

## Admin Impersonation

Cookie-based context-switch. 1-hour auto-expiry, full audit trail.

```typescript
import { getEffectiveUserId } from "@/lib/admin/impersonation";
const effectiveId = await getEffectiveUserId(user.id); // Read paths only
```

| Operation         | User ID Source                | Why                                                          |
| :---------------- | :---------------------------- | :----------------------------------------------------------- |
| Read (data fetch) | `getEffectiveUserId(user.id)` | Shows impersonated user's data                               |
| Write (mutation)  | `user.id` (raw auth)          | Prevents accidental modification of impersonated user's data |

> [!CAUTION]
> EVERY data-fetching Server Action and API route MUST call `getEffectiveUserId()`. Forgetting this shows the super-admin's own data during impersonation.

---

## Feature Gating

ALWAYS use `is[Feature]Enabled()` helpers from `lib/config/app.ts`. NEVER check `config.features.*` directly.

Full list: `isProjectsEnabled()`, `isOrganizationsEnabled()`, `isCreditsEnabled()`, `isSeatsEnabled()`, `isSubscriptionsEnabled()`, `isLifetimePurchasesEnabled()`, `isDigitalProductsEnabled()`, `isTrialEnabled()`, `isBlogEnabled()`, `isAiChatEnabled()`, `isWaitlistEnabled()`, `isI18nEnabled()`, `isAnalyticsEnabled()`, `isStorageEnabled()`, `isEmailEnabled()`, `isAffiliatesEnabled()`, `isSupportTicketsEnabled()`, `isDocsEnabled()`, `isApiReferenceEnabled()`

---

## oRPC Type-Safe API

Additive layer — coexists with Server Actions and API routes.

**3 Procedure Types:** `publicProcedure` (no auth), `protectedProcedure` (JWT + profile), `adminProcedure` (super-admin)
**6 Routers:** health, user, developer, billing, support, admin

```typescript
import { client } from "@/lib/rpc/client";
const keys = await client.developer.listKeys();
```

---

## Trigger.dev Background Tasks

| Task                  | Type      | Schedule           | Purpose                              |
| :-------------------- | :-------- | :----------------- | :----------------------------------- |
| cleanup-sessions      | Cron      | Daily midnight     | Delete old logs, revoke expired keys |
| reset-usage           | Cron      | Daily 1 AM         | Reset billing credits                |
| email-digest          | Cron      | Weekly Sunday 9 AM | Activity summary email               |
| trial-expiring        | On-demand | —                  | Trial expiration notification        |
| subscription-reminder | On-demand | —                  | Renewal/expiration reminder          |

---

## Internationalization (i18n)

> 📖 **Full documentation:** `.agent/skills/agentnative-i18n/SKILL.md`

**Quick Reference:** `useTranslations("Namespace")` (client) / `getTranslations("Namespace")` (server). API routes with `getTranslations()` → MUST export `export const dynamic = "force-dynamic"`.

---

## Security Checklist (Every Feature)

1. ✅ Auth check at start of every Server Action
2. ✅ Zod validation on ALL inputs
3. ✅ Ownership verification before mutations
4. ✅ RLS policies on any new table
5. ✅ Rate limiting on public endpoints
6. ✅ Generic error messages to client
7. ✅ `(select auth.uid())` in RLS (cached, 1 eval vs per-row)
8. ✅ No `as any` — use union types or `z.enum()`
9. ✅ `useCallback`/`useEffect` deps include all closures
10. ✅ Client `fetch()` to mutating endpoints uses `csrfFetch()`

> 📖 **Full audit:** [docs/security/SECURITY_AUDIT.md](../../docs/security/SECURITY_AUDIT.md)

---

## Code Commenting Policy

Every `.ts`/`.tsx` file follows a **4-layer commenting hierarchy** optimized for human readability and AI agent context.

### Layer Hierarchy

| Layer                         | Format                | When to Use                                     | AI Benefit                                       |
| :---------------------------- | :-------------------- | :---------------------------------------------- | :----------------------------------------------- |
| **L1 — File Header**          | `/** ... */` block    | Every file — module purpose, usage, `@see` refs | Full context before AI reads any code            |
| **L2 — Section Separator**    | `// ===...===` banner | Group related exports/logic within a file       | Module boundary signals for AI                   |
| **L3 — Declaration Doc**      | `/** ... */` TSDoc    | Every exported function, type, table, constant  | Direct context for inline suggestions            |
| **L4 — Inline Clarification** | `// ...` single-line  | Non-obvious logic, edge cases, business rules   | Prevents AI from removing intentional complexity |

### L1 — File Header Template

````typescript
/**
 * =============================================================================
 * MODULE NAME
 * =============================================================================
 *
 * Brief description of what this module does and WHY it exists.
 *
 * USAGE:
 * ```ts
 * import { thing } from '@/lib/module';
 * const result = thing();
 * ```
 *
 * @see https://relevant-docs-link.com
 * =============================================================================
 */
````

### L3 — Declaration Doc Examples

**Server Action:**

```typescript
/**
 * Updates a user's subscription tier after successful payment.
 *
 * Called by payment webhook handlers after checkout completion.
 * Validates ownership before mutating — users can only update their own profile.
 *
 * @param userId - The authenticated user's ID (from supabase.auth.getUser())
 * @param tier - Target tier: 'free' | 'starter' | 'pro'
 * @returns ActionResult with updated profile or error message
 * @throws Never — errors are caught and returned as ActionResult
 *
 * @see getPaymentProvider() for checkout flow
 * @see lib/config/pricing.ts PRICING_TIERS for tier definitions
 */
```

### Key Principles

> [!IMPORTANT]
>
> 1. **WHY over WHAT** — NEVER restate what code does; explain _why_ it exists
> 2. **TSDoc tags** — use `@param`, `@returns`, `@example`, `@see`, `@throws` on all exports
> 3. **Section separators are mandatory** — every logical group uses the `// ===` banner
> 4. **File headers are mandatory** — every `.ts`/`.tsx` file gets an L1 header block
> 5. **No noise comments** — NEVER write `// increment counter` or `// return the result`

---

## Unit Testing

**Runner:** Vitest with `@` path aliases. Tests in `tests/unit/`. **43 files, 466 tests.**

**Principle:** _"Mock boundaries, test real code."_ Import actual functions. Mock only external dependencies at module level via `vi.mock`.

**Critical Mocking Rules:**

1. **`redirect`** — Wrap: `const mockRedirect = vi.fn(); vi.mock("next/navigation", ...)`
2. **Class constructors** — Use `function()` or `class`, NOT arrow functions
3. **Module paths** — ALWAYS use aliased paths (`@/lib/...`) matching `vitest.config.ts`
4. **Drizzle chains** — Mock the full chain: `db.update().set().where()`
5. **`getTranslations`** — `vi.fn().mockImplementation(async () => (key) => key)`
6. **Auth mocking** — Export `requireUser`, `getUser`, `createClient` from `@/lib/auth/server` mock
7. **`vi.resetModules()`** — AVOID. Invalidates top-level mock refs. Use wrapper functions
8. **`vi.stubEnv()`** — Use for type-safe env var mocking

---

## Environment Variables

```bash
# Supabase (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY, DATABASE_URL
# App
NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_APP_NAME
# Payment (choose one): PAYMENT_PROVIDER="stripe"|"polar"|"lemon-squeezy"|"dodo"|"creem"
# Email: EMAIL_PROVIDER="postmark"|"resend"
# AI: GEMINI_API_KEY, ELEVENLABS_API_KEY
# Rate Limiting: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
# Background Jobs: QSTASH_TOKEN + signing keys
# Monitoring: SENTRY_DSN, NEXT_PUBLIC_SENTRY_DSN
```

> 📖 **Full list:** [docs/getting-started/GETTING_STARTED.md](../../docs/getting-started/GETTING_STARTED.md)

---

## Development Commands

```bash
npm run dev          # Start dev server
npm run db:push      # Push schema to DB
npm run db:generate  # Generate migration
npm run db:studio    # Visual DB editor
npm run type-check   # TypeScript check
npm run test         # Unit tests
npm run test:e2e     # Playwright E2E

# i18n validation
npx tsx scripts/find-missing-locale-keys.ts
npx tsx scripts/find-missing-translations.ts
```

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
