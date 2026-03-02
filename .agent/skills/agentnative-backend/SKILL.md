---
name: agentnative-backend
description: Backend architecture, schema, patterns, and security for AI agent code generation. Covers Server Actions, API routes, Drizzle schema (28 tables), Universal Payment Adapter (5 providers), Supabase Auth with RBAC, RAG pipeline, voice, rate limiting, email adapter, analytics adapter (9 providers), and oRPC.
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
> 5. Hardcoding strings in UI — all user-facing text MUST use i18n translation keys. **Every** new component, page, or section requires corresponding locale keys in all locale files (example: `en.ts`, `es.ts`, `fr.ts`).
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
| Voice      | ElevenLabs              | TTS (eleven_multilingual_v2), STT (scribe_v1) |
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
    ├── admin/            # Admin endpoints (blog-categories, conversations, knowledge-base, legal, posts, support-tickets, users)
    ├── affiliate/        # Affiliate tracking (track/)
    ├── analytics/        # Dashboard data (activity, overview, revenue, sales)
    ├── auth/             # Auth callbacks, passkey ceremonies, reset-password
    ├── billing/          # Checkout, portal, cancel, subscription, guest-checkout
    ├── dashboard/        # Dashboard stats
    ├── developer/        # API key management (keys/)
    ├── health/           # System health check
    ├── invitations/      # Org invite acceptance ([token]/)
    ├── invoices/         # Invoice PDF generation ([id]/)
    ├── legal/            # Legal document generation ([type]/)
    ├── projects/         # Project CRUD ([id]/)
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
├── ai/                   # client.ts (shared singleton), gemini.ts, embeddings.ts, elevenlabs.ts, conversations.ts, context.ts, index.ts
├── analytics/            # index.ts (factory), providers/ (9 adapters)
├── api/                  # API middleware utilities
├── api-keys/             # API key generation & validation
├── auth/                 # Auth helpers: requireUser(), getUser() (JWT-verified), getSession() (@deprecated — cookie-only, dev warning)
├── billing/              # Billing logic, credit helpers, module-scoped Supabase client cache (_supabaseClient)
├── blog/                 # Blog post utilities
├── cache/                # cachedQuery() wrapper, CACHE_TAGS, CACHE_TTL — gated by shouldEnableCache()
├── constants/            # api-routes.ts (~30 typed API URLs), storage.ts (localStorage/sessionStorage keys)
├── db/                   # index.ts (Drizzle client — Proxy-based lazy init), schema.ts (barrel), schema/ (14 domain files)
├── email/                # index.ts (factory), templates/, providers/
├── i18n/                 # request.ts, routing.ts
├── invoices/             # PDF generation & invoice logic
├── legal-generator/      # AI legal docs; publishLegalDocument() uses db.transaction() for atomic publish
├── payments/             # index.ts (factory), types.ts, db-sync.ts, utils.ts, providers/
├── qstash/               # QStash background jobs (index.ts, receiver.ts, handlers/ — 6 handlers incl. cleanup-webauthn)
├── trigger/              # Trigger.dev background jobs (index.ts, handlers/ — mirrors QStash handlers)
├── ratelimit/            # Tier-based limits + circuit breaker
├── realtime/             # broadcast.ts (Supabase Realtime)
├── rpc/                  # server.ts (Common.serverErrors namespace), router.ts, client.ts (config.app.url origin), routers/
├── seo/                  # generatePageMetadata(), JSON-LD schemas
├── storage/              # File upload presigned URL utilities; uploadFile() passes Bearer auth header in XHR
├── supabase/             # client.ts (browser — env-validated), server.ts (SSR + synchronous service role), admin.ts
├── system/               # sentry.ts (captureError), logger.ts (env-aware log.debug/warn/error — debug is no-op in prod)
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

> ⚠️ **Build Requirement:** Any API route that calls `getTranslations()` from `next-intl/server` **must** export `export const dynamic = "force-dynamic"`. Without this, Next.js attempts static prerendering at build time — which fails because there is no request context to resolve the locale.

### API Route Security Rules

> [!IMPORTANT]
> **Rules discovered during security audits (58-route API audit + 15-file server action audit):**
>
> 1. **Never return raw `error.message`** — always use generic/translated errors. Internal details (DB errors, rate limit info) must not leak to clients.
> 2. **Validate all query parameters with Zod** before passing to Drizzle `eq()`. Unvalidated strings bypass type safety and can cause unexpected query behavior.
> 3. **Select only required columns** — never use `.select()` without explicit fields on user-facing endpoints. Over-exposure of `profiles` data was found in `/api/dashboard/stats`.
> 4. **Guard env vars in factory clients** — `createServiceRoleClient()` must throw if `SUPABASE_SECRET_KEY` is missing. Never use non-null assertion `!` on critical env vars.
> 5. **Use atomic SQL for counters** — `sql\`COALESCE(${column}, 0) + 1\`` instead of read-increment-write. Prevents TOCTOU race conditions under concurrent requests.
> 6. **Never send PII to AI providers** — `formatContextForAI()` must exclude `userId` and `email` from prompts. Use display name and plan tier only.
> 7. **Validate component form inputs with Zod** — Never use `as any` casts or unvalidated `FormData`. Use `z.enum()` for categorical fields (priority, category) and Zod schemas with `react-hook-form` for all client-side forms.
> 8. **Use centralized `logActivity()`** — Never use raw `db.insert(activityLogs)`. Always import `logActivity` from `@/lib/activity`. The `ActivityAction` type (36 strings) provides compile-time safety for all action values.
> 9. **Clean up orphaned resources on failure** — Guest checkout deletes the auth user if downstream operations (profile insert, checkout session) fail. Apply this pattern to any multi-step creation flow.
> 10. **Rate-limit all public endpoints** — Waitlist, affiliate tracking, guest checkout, contact, and voice endpoints all enforce IP-based rate limiting. Affiliate tracking uses `edgeRateLimit()` (still redirects, skips tracking on rate limit).
> 11. **Paginate all admin list queries** — `getWaitlist()`, `getProjects()`, `getOrganizations()`, `getAffiliateApplications()` use cursor-based pagination. `getUserInvoices()` uses offset-based. No unbounded `SELECT` is allowed.
> 12. **Gate features with centralized helpers** — All feature toggles use `is[Feature]Enabled()` from `lib/config/app.ts`. Never check `config.features.*` or `config.billing.*` directly in server actions or API routes. Full list: `isProjectsEnabled()`, `isOrganizationsEnabled()`, `isCreditsEnabled()`, `isSeatsEnabled()`, `isSubscriptionsEnabled()`, `isLifetimePurchasesEnabled()`, `isDigitalProductsEnabled()`, `isTrialEnabled()`, `isBlogEnabled()`, `isAiChatEnabled()`, `isWaitlistEnabled()`, `isI18nEnabled()`, `isAnalyticsEnabled()`, `isStorageEnabled()`, `isEmailEnabled()`, `isAffiliatesEnabled()`, `isSupportTicketsEnabled()`, `isDocsEnabled()`, `isApiReferenceEnabled()`. Each feature toggle guards UI (sidebar, header, footer), route-level redirects (server-side `redirect()` or client-side `useEffect`), server actions (early exit), and API routes (404 JSON response).
> 13. **Enforce tier-based limits** — `createProject()` and `POST /api/projects` check `getPricingTier(tier).limits.projects` before creation. Use `getPricingTier()` and `getDefaultTierId()` from `lib/config/pricing.ts` for any limit enforcement.
> 14. **Cache expensive reads with `cachedQuery()`** — Import from `lib/cache`. Use `CACHE_TAGS` for type-safe invalidation and `CACHE_TTL` for durations. Call `revalidateTag()` in mutation actions. Caching is gated by `shouldEnableCache()` (disabled in dev for fresh data).
> 15. **Webhook retry counting** — Use `(attempts ?? 0) + 1` (nullish-coalescing), not `attempts || 1` — the latter drops index 0.
> 16. **IPv6 validation** — `isValidIp()` uses structural `isValidIpv6()` (not regex-only); accepts `::1` and collapsed addresses.
> 17. **Negative currency formatting** — `formatCompactCurrency()` uses `Math.abs()` mapping for correct `-$500` output (not `$-500`).
> 18. **Fire-and-forget tracking** — `trackApiKeyUsage()` runs as `void` (not `await`) to avoid unnecessary latency.
> 19. **Health check coverage** — `checkPaymentProvider()` includes native env var mappings for `dodo` and `creem` providers.
> 20. **Validation consistency** — `fullName` minimum is `min(2)` across both `validations/user.ts` and `validations/index.ts`.
> 21. **GDPR IP anonymization** — Affiliate click tracking hashes IPs via SHA-256 (`crypto`) before storage.
> 22. **Import barrel compliance** — Always import from `@/lib/db` (not `@/lib/db/drizzle`) and `@/lib/config` (not internal files).
>
> **Admin routes:** Always use `verifyAdmin()` from `@/lib/admin`. The return type is `{ userId, email, role }` — never access `.id` (use `.userId`).

### Centralized Server Action Utilities

> ⚠️ **MANDATORY:** Never define `ActionResult` or auth helpers locally in action files. Always import from shared locations.

| Utility            | Import                      | Purpose                                                                     |
| :----------------- | :-------------------------- | :-------------------------------------------------------------------------- |
| `ActionResult<T>`  | `@/lib/types/action-result` | Canonical response type for all server actions                              |
| `requireUser()`    | `@/lib/auth/server`         | Auth check — throws if unauthenticated                                      |
| `getUser()`        | `@/lib/auth/server`         | Auth check — returns `null` if unauthenticated                              |
| `verifyAdmin()`    | `@/lib/admin`               | Admin auth — returns `{ userId, email, role }` or `null`                    |
| `logActivity()`    | `@/lib/activity`            | Activity logging — never use inline `db.insert(activityLogs)`               |
| `cachedQuery()`    | `@/lib/cache`               | Caches async functions via `unstable_cache`; gated by `shouldEnableCache()` |
| `CACHE_TAGS`       | `@/lib/cache`               | Type-safe cache tag constants for `revalidateTag()` invalidation            |
| `CACHE_TTL`        | `@/lib/cache`               | Predefined TTL durations: `short` (60s), `medium` (300s), `long` (3600s)    |
| `getPricingTier()` | `@/lib/config/pricing`      | Returns tier config (limits, rate limits) for a given tier ID               |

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

### Validation Architecture (`lib/validations/`)

All schemas with user-facing error messages are **factory functions** that accept a translation function `t` for i18n support.

| Factory Function          | Schemas                                    | Used In               |
| :------------------------ | :----------------------------------------- | :-------------------- |
| `getUserSchemas(t)`       | `updateProfile`, `notificationPreferences` | `actions/user.ts`     |
| `getUserProfileSchema(t)` | profile form                               | `actions/user.ts`     |
| `getProjectSchemas(t)`    | `create`, `update`, `delete`               | `actions/projects.ts` |
| `getApiKeySchemas(t)`     | `create`, `revoke`, `update`               | `actions/api-keys.ts` |
| `getContactSchemas(t)`    | `submit`, `updateStatus`                   | `actions/contact.ts`  |
| `getTicketSchemas(t)`     | `create`, `update`, `reply`, `escalate`    | `actions/tickets.ts`  |
| `getWaitlistSchemas(t)`   | `join`                                     | `actions/waitlist.ts` |

**Static schemas** (no user-facing messages): `billingSchemas`, `onboardingSchemas`, `supportSchemas`, `adminSchemas`, `contactUpdateStatusSchema`

**Server Action pattern:**

```typescript
const t = await getTranslations("Validations");
const schemas = getXxxSchemas(t);
```

**Client Component pattern:**

```typescript
const t = useTranslations("Validations");
const schemas = getXxxSchemas(t);
```

**Type inference** — Use `ReturnType` (no runtime instantiation):

```typescript
type SchemasReturn = ReturnType<typeof getProjectSchemas>;
export type CreateProjectInput = z.infer<SchemasReturn["create"]>;
```

**Client zodResolver exception** — For schemas used in `zodResolver()` on client components with no user-facing messages, export a static schema:

```typescript
export const contactUpdateStatusSchema = z.object({ ... });
```

---

## Database Schema (28 Tables)

> **Source of truth**: `lib/db/schema/` domain files (barrel: `lib/db/schema.ts`). All tables use UUID PKs, timestamptz, text over varchar. Hard deletes with CASCADE (no soft deletes).

| Table                      | Purpose                      | Key Columns                                                           |
| :------------------------- | :--------------------------- | :-------------------------------------------------------------------- |
| `profiles`                 | Users (links to auth.users)  | `email`, `subscription_tier`, `role`, `credits_used`, `active_org_id` |
| `subscriptions`            | Payment provider sync        | `provider`, `provider_subscription_id`, `status`                      |
| `purchases`                | One-time payment audit trail | `provider`, `tier_granted`, `amount`, `referral_id`                   |
| `invoices`                 | Billing records for PDF      | `invoice_number`, `amount`, `line_items` (JSONB)                      |
| `projects`                 | User projects                | `user_id`, `title`, `status`                                          |
| `api_keys`                 | Developer API keys           | `key_hash`, `scopes`, `rate_limit`, `usage_count`                     |
| `activity_logs`            | User audit trail             | `action`, `metadata`, `ip_address`                                    |
| `notification_preferences` | Email settings               | `marketing_emails`, `security_emails`                                 |
| `posts`                    | Blog CMS                     | `slug`, `content`, `published`, `author_id`                           |
| `blog_categories`          | Post categorization          | `name`, `slug`                                                        |
| `waitlist`                 | Pre-launch signups           | `email`, `source`                                                     |
| `contact_submissions`      | Contact form inbox           | `name`, `email`, `subject`, `message`, `status`                       |
| `generated_legal_docs`     | AI legal documents           | `type`, `content`, `version`, `is_published`                          |
| `ai_conversations`         | Chat threads                 | `user_id`, `status`, `message_count`                                  |
| `ai_messages`              | Chat messages                | `conversation_id`, `role`, `content`                                  |
| `support_tickets`          | Support tickets              | `subject`, `priority`, `status`, `assigned_to`                        |
| `ticket_replies`           | Ticket threads               | `ticket_id`, `content`, `is_internal`                                 |
| `organizations`            | Multi-tenant teams           | `name`, `slug`, `owner_id`, `max_members`, `seat_count`               |
| `org_members`              | Organization membership      | `org_id`, `user_id`, `role` (owner/admin/member)                      |
| `org_invitations`          | Pending invites              | `email`, `token`, `status`, `expires_at`                              |
| `affiliates`               | Affiliate partners           | `code`, `commission_rate`, `total_earnings`                           |
| `referrals`                | Click/conversion tracking    | `affiliate_id`, `status`, `commission_amount`                         |
| `affiliate_payouts`        | Payout records               | `amount`, `status`, `payment_method`                                  |
| `api_usage_logs`           | API request analytics        | `endpoint`, `method`, `status_code`, `response_time_ms`               |
| `webhook_logs`             | Webhook idempotency          | `event_id`, `provider`, `status`, `attempts`                          |
| `knowledge_base`           | RAG vector storage           | `title`, `content`, `embedding` (vector 768)                          |
| `passkeys`                 | WebAuthn credentials         | `credential_id`, `public_key`, `counter`                              |

**Critical SQL Functions:**

- `deduct_credits(user_id, amount, action)` — Atomic credit deduction with `FOR UPDATE` row lock
- `search_knowledge_base(query_embedding, threshold, count)` — pgvector cosine similarity search

**Role Values in `profiles.role`:**

- `'user'` — Default authenticated user
- `'super-admin'` — Platform owner (hyphenated, NOT `super_admin`)

### Indexing Strategy

The database uses a **3-tier indexing architecture** optimized for Supabase RLS:

1. **Partial index for RLS admin checks** — `idx_profiles_role_super_admin ON profiles(id) WHERE role = 'super-admin'` eliminates sequential scans across 15+ table policies that use `EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super-admin')`
2. **Composite indexes** — 20+ composite indexes match common query patterns (user feeds, admin queues, analytics). Leading column covers single-column lookups.
3. **Single-column indexes** — Only for columns NOT leading a composite (e.g., `profiles.email`, `profiles.customer_id`, `invoices.status`)

> [!IMPORTANT]
> **Never add a single-column index if the column is already the leading column of a composite index.** Always sync index definitions between Drizzle schema (`lib/db/schema/`) and `supabase/schema.sql`.

## Payment Architecture

**Factory pattern** — `getPaymentProvider()` reads `PAYMENT_PROVIDER` env var. Never import provider SDKs directly.

```typescript
import { getPaymentProvider } from "@/lib/payments";
const provider = await getPaymentProvider();
await provider.createCheckoutSession({ ... });
```

**5 Providers:** Stripe, Polar, Lemon Squeezy, Dodo, Creem

**PaymentProvider Interface** (`lib/payments/types.ts`):

- `createCheckoutSession()` / `createBillingPortalSession()`
- `handleWebhook(payload, headers: string | Record<string, string>)` — full header passthrough for HMAC verification
- `getSubscription()` / `cancelSubscription(subscriptionId, options?: { immediate: boolean })` — `immediate` flag for instant cancel (Dodo)
- `getOrCreateCustomer()` — checks DB first (`getCustomerIdByUserId`), persists via `saveCustomerId`

**Pricing Tiers** (`lib/config/pricing.ts`): Free ($0) / Starter ($29/mo) / Pro ($49/mo)

**Billing Models:** Subscriptions (monthly/yearly), one-time/lifetime, usage-based credits, seat-based per org

**Server Action `cancelSubscription()`** (`actions/billing.ts`): Auth check → validates `billingSchemas.cancelSubscription` → calls `provider.cancelSubscription()` → syncs DB with `cancel_at_period_end` status.

**Checkout Success Page** (`app/(marketing)/checkout/success/page.tsx`): Glassmorphism confirmation with confetti animation and guest password-reset banner.

**Webhook Idempotency** (`lib/payments/db-sync.ts`):

- `isWebhookEventProcessed(provider, eventId)` — checks `webhook_logs` for duplicate entity-ID-only keys
- `logWebhookEventStart({ provider, eventId, eventType, payload })` — logs event start for tracking
- **Entity-ID-only keys** — e.g., `entity.id` not `${eventType}_${entity.id}` — deduplicates consecutive events for the same entity
- `logWebhookEventComplete({ provider, eventId, success })` — logs event completion on both success and failure paths
- Always verify signatures → check idempotency → sync DB → create invoice → return 200 quickly
- Use Service Role client (webhooks have no user context)

**Provider-Specific Hardening:**

| Provider | Security                                                                                         | Notes                                                    |
| :------- | :----------------------------------------------------------------------------------------------- | :------------------------------------------------------- |
| Creem    | `crypto.timingSafeEqual` HMAC-SHA256; dynamic currency extraction; all 5 lifecycle events synced | `resolveProductIdToTier()` falls back to `"free"`        |
| Dodo     | `syncSubscriptionToDb` guarded with `if (userId)` to prevent orphaned records; SDK singleton     | Customer IDs persisted in DB, reducing redundant lookups |
| Polar    | `mapPolarEventType()` handles `checkout.updated`, `order.created`, `order.paid`                  | Clear internal routing logic for event types             |

> All payment providers use `captureError()` from `@sentry/nextjs` and `log.warn()` from `lib/system/logger.ts` — never raw `console.error`.

**DB Sync Utilities** (`lib/payments/db-sync.ts`):
`savePurchase()`, `convertAffiliateReferral()`, `updateOrgSeatCount()`, `syncSubscription()`, `updateProfileTier()`, `isWebhookEventProcessed()`, `logWebhookEventStart()`, `logWebhookEventComplete()`

**Invoice Creation** (`lib/invoices/service.ts`): All 5 providers call `createInvoice()` with `providerInvoiceId` to link invoices back to the provider's transaction ID.

**Shared Utilities** (`lib/payments/utils.ts`):
`mapProductNameToTier()` — maps provider product names/IDs to internal tier IDs. Used by all 5 providers.

**Webhook Quantity Passthrough:** All providers pass `quantity` to `syncSubscription()`. When present, `syncSubscription()` auto-calls `updateOrgSeatCount()` to keep org seat limits in sync. This call is gated behind `isOrganizationsEnabled()` — when orgs are disabled, seat sync is silently skipped.

---

## Authentication & Middleware

**Middleware pipeline** (`proxy.ts`): IP ban check → Rate limit (Upstash) → CSRF check → Auth (Supabase) → AAL enforcement

**Protected Routes:** `/dashboard/*`, `/billing/*`, `/onboarding` → require auth
**Admin Routes:** `/admin/*` → require `role === 'super-admin'`

**CSRF Protection (Double-Submit Cookie — HttpOnly):**
All mutating API requests validated via `X-CSRF-Token` header matching `__csrf_token` cookie (`httpOnly: true`, SameSite=Strict). The middleware generates the token for authenticated users on the first protected page request, then recreates `NextResponse.next({ request })` after setting the cookie on the request — this is critical because the original response (created by `updateSession()`) snapshots request headers at creation time, and downstream Server Components (`cookies()`) would not see later `request.cookies.set()` calls. Existing `Set-Cookie` headers (auth tokens) are copied to the new response. The token is explicitly returned by `generateCSRFToken()` and passed to `CSRFProvider` via server rendering — the cookie is `httpOnly: true` to prevent XSS theft.
Exempt: `/api/webhooks/*`, `/api/auth/*`, `/api/health`, `/api/qstash`, `/api/waitlist`, `/api/affiliate/track`, `/api/billing/guest-checkout`

**Auth Methods:** Email/password, magic links, OAuth (Google, GitHub, Discord, Apple, Twitter+), Passkeys (WebAuthn), MFA (TOTP)

**Password Reset:** Server-side PKCE code exchange via `/auth/callback` → redirect to `/reset-password` form → form POSTs to `/api/auth/reset-password` API route (not client-side `updateUser()`) → automatically escalates to Service Role client (`auth.admin.updateUserById()`) when MFA is enabled, bypassing `insufficient_aal` → recovery sessions destroyed via `signOut()` on both success and failure paths.

**Passkeys:** Registration + authentication via API routes (`/api/auth/passkey/*`), management via server actions. Uses `@simplewebauthn/server` v13.x (import types from `@simplewebauthn/server`, NOT `@simplewebauthn/types`).

**MFA:** `enrollMfa()` → QR code → `verifyMfaEnrollment()` → Login uses browser client `mfa.getAuthenticatorAssuranceLevel()` + `mfa.listFactors()` → `mfa.challengeAndVerify()`. **CRITICAL:** MFA status checks and TOTP verification MUST execute on the browser Supabase client — NEVER via server actions — to avoid stale cookie synchronization issues.

**Universal MFA Enforcement:** The edge middleware (`proxy.ts`) queries `getAuthenticatorAssuranceLevel()` for every authenticated user on protected routes. If `nextLevel === 'aal2'` but `currentLevel !== 'aal2'`, the middleware redirects to `/login?mfa=pending` regardless of auth method — this enforces MFA universally across all auth vectors (email/password, OAuth, magic link, passkeys). `handlePasskeyLogin()` includes a client-side AAL check after WebAuthn `verifyOtp()` to mount `MfaChallenge` inline before any dashboard redirect, preventing UX flash.

**AAL-Aware Middleware Routing:** `proxy.ts` inspects the user's AAL level on auth routes. If a user requires `AAL2` but only has `AAL1`, the middleware blocks redirection to `/dashboard` and keeps the user on `/login`. A `useEffect` hook auto-detects pending MFA on page refresh.

**Email Verification Flow:** Signup → email link → `/auth/callback` (code exchange) → `/verified` (client-side `signOut()` + Glassmorphism success UI) → redirect to `/login`. The `/verified` page clears stale HttpOnly cookies from the code exchange before the user logs in.

**Signup Validation:** Real-time password matching (`passwordsNoMatch`), auto-clearing error states on input change, and duplicate email detection via empty `data.user?.identities` array → `emailAlreadyInUse` toast.

**Post-Login Resilience:** After `signInWithPassword()`, MFA status checks run directly on the browser Supabase client (`getAuthenticatorAssuranceLevel` + `listFactors`), avoiding stale-cookie issues inherent to server actions. Login uses `window.location.href = '/dashboard'` (hard navigation) instead of `router.push()` to ensure middleware runs with fresh auth cookies.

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

---

## AI Services

> [!IMPORTANT]
> `text-embedding-004` requires `apiVersion: "v1"`. Default (v2) returns 404. Chat model works on default.

| Service    | Model                         | Dimension | Access             |
| :--------- | :---------------------------- | :-------- | :----------------- |
| Chat       | `gemini-2.5-flash-lite`       | —         | 100+ languages     |
| Intent     | `gemini-2.5-flash-lite`       | —         | `classifyIntent()` |
| Embeddings | `text-embedding-004` (v1 API) | 768       | Server only        |
| TTS        | `eleven_multilingual_v2`      | —         | 29+ languages      |
| STT        | `scribe_v1`                   | —         | No auth (guests)   |

**Language-Agnostic Design:** The system prompt includes a `CRITICAL LANGUAGE RULE` that enforces language mirroring. `classifyIntent()` detects escalation, confirmation, and priority in any language via a single Gemini call at `temperature: 0`.

**Shared Client:** `getGeminiClient()` in `lib/ai/client.ts` returns a singleton `GoogleGenAI` instance — used by both `gemini.ts` (chat) and `embeddings.ts` (vector generation). `isGeminiEnabled()` feature gate checks `GEMINI_API_KEY`.

**Centralized Constants:** `DEFAULT_CONVERSATION_TITLE` in `lib/ai/conversations.ts` — single source of truth for new conversation titles.

**RAG Pipeline:** `generateEmbedding()` → `searchKnowledgeBase()` via Supabase RPC → pgvector IVFFlat index

**Voice Playback:** Web Audio API (`AudioContext.decodeAudioData()`) for cross-browser reliability

---

## Email Architecture

**Factory pattern** — `getEmailProvider()` reads `EMAIL_PROVIDER` env var (postmark/resend).

**Type Safety:** `EmailTemplateType` is a strict union of 7 template names — not an open `string`.

**6 Templates** (`lib/email/templates/`): welcome, password-reset, subscription-confirmed, payment-receipt, trial-expiring, contact-notification

**i18n:** `getEmailContent(locale)` from `locales/emails/{locale}.ts` — falls back to English

**Background Email Handlers:** Trial-expiring, subscription-reminder, and email-digest handlers include XSS prevention (`escapeHtml()` on `user.fullName`), validated delivery (`result.value.success` check), and dynamic pricing resolution via `getPricingTier()` — no hardcoded plan names.

---

## Analytics (Universal Adapter)

**9 Providers:** DataFast, GA4, Mixpanel, PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric
**Switch:** `NEXT_PUBLIC_ANALYTICS_PROVIDER` env var. Async `import()` factory (ESM-compliant) — only active provider loaded. `SSR_NOOP_ADAPTER` prevents client analytics from instantiating on the server.

**Security:** All provider tokens validated (regex) before initialization. PostHog and Mixpanel use NPM SDKs (`posthog-js`, `mixpanel-browser`) — not CDN scripts. Host URLs validated for `https:` protocol. `trackSignup()` excludes email. `getRecentApiLogs()` excludes `ipAddress`, `userAgent`, `errorMessage` from frontend responses.

**Pre-built events:** `trackSignup()`, `trackCheckout()`, `trackPageView()`, `identifyUser()`, `resetAnalytics()`, etc.

**Server-side:** `logApiUsage()` / `getApiUsageStats()` via `api_usage_logs` table

---

## Organization RBAC

Org roles (`org_members.role`) are **separate** from platform roles (`profiles.role`).

| Action                | Member | Org Admin | Owner | Super-Admin |
| :-------------------- | :----: | :-------: | :---: | :---------: |
| View org data         |   ✅   |    ✅     |  ✅   |     ✅      |
| Invite/remove members |   ❌   |    ✅     |  ✅   |     ✅      |
| Update org settings   |   ❌   |    ✅     |  ✅   |     ✅      |
| Delete org / transfer |   ❌   |    ❌     |  ✅   |     ✅      |

**Seat Billing:** `org.seatCount` overrides `maxMembers`. Stripe has native seat billing; other providers use DB-only enforcement. `isSeatsEnabled()` auto-returns `false` when organizations are disabled — seats are per-org.

**Feature Flags:** `config.features.organizations` and `config.features.projects` are **fully independent** — disabling one has zero effect on the other. Helper functions: `isOrganizationsEnabled()`, `isProjectsEnabled()`. All server actions, API routes, sidebar links, and page components are guarded by their respective feature flag. Removal: `/remove-org-feature` workflow.

---

## Admin Impersonation

Cookie-based context-switch for super-admins. 1-hour auto-expiry, full audit trail.

```typescript
import { getEffectiveUserId } from "@/lib/admin/impersonation";
// In data-fetching actions:
const effectiveId = await getEffectiveUserId(user.id);
```

**Read vs. Write Separation:**

| Operation         | User ID Source                | Why                                                               |
| :---------------- | :---------------------------- | :---------------------------------------------------------------- |
| Read (data fetch) | `getEffectiveUserId(user.id)` | Shows the impersonated user's data (projects, settings, invoices) |
| Write (mutation)  | `user.id` (raw auth)          | Prevents accidental modification of the impersonated user's data  |

> [!CAUTION]
> **Every data-fetching Server Action and API route** must call `getEffectiveUserId()` for its userId parameter. Forgetting this causes the super-admin's own data to display during impersonation — the original bug.

**UI Safeguards During Impersonation:**

- **Delete Account button** → hidden (`isImpersonating` prop in `settings-form.tsx`)
- **"Signed in via" auth provider** → hidden (Supabase auth metadata belongs to the super-admin, not the target user)
- **Admin Panel sidebar link** → dynamically reflects the impersonated user's role (hidden when impersonating a non-admin)
- **Impersonation Banner** → amber `impersonation-banner.tsx` with countdown timer and stop button

**Constraints:** Cannot impersonate other super-admins or self. Activity logged.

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

> **Full documentation:** `.agent/skills/agentnative-i18n/SKILL.md`

**Library:** `next-intl` | **Locales:** en, es, fr | **Detection:** Cookie-based (no URL prefix)

> [!CAUTION]
> **Zero Hardcoded Strings.** All user-facing text MUST use translation keys. All locale files must have 100% key parity. Read the i18n SKILL.md for the complete namespace routing table, how-to guides, and the full directory structure.

**Quick Reference:** `useTranslations("Namespace")` (client) / `getTranslations("Namespace")` (server). API routes with `getTranslations()` → MUST export `export const dynamic = "force-dynamic"`.

**Validation Scripts:** Run `npx tsx scripts/find-missing-locale-keys.ts` to detect used-but-undefined keys, and `npx tsx scripts/find-missing-translations.ts` to verify cross-locale parity across all 14 sub-modules.

---

## SEO Utilities

| Function                       | Purpose                                       |
| :----------------------------- | :-------------------------------------------- |
| `generatePageMetadata()`       | Standard page metadata (title, OG, canonical) |
| `generateArticleMetadata()`    | Blog post metadata                            |
| `generateOrganizationSchema()` | Landing page JSON-LD                          |
| `generateProductSchema()`      | Pricing page JSON-LD                          |
| `<JsonLd data={...} />`        | JSON-LD injection component                   |

---

## Environment Variables

```bash
# Supabase (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY, DATABASE_URL
# App
NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_APP_NAME
# Payment (choose one): PAYMENT_PROVIDER="stripe"|"polar"|"lemon-squeezy"|"dodo"|"creem"
STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
STRIPE_STARTER_MONTHLY_PRICE_ID, STRIPE_PRO_MONTHLY_PRICE_ID
POLAR_ACCESS_TOKEN, POLAR_WEBHOOK_SECRET
LEMON_SQUEEZY_API_KEY, LEMON_SQUEEZY_WEBHOOK_SECRET, LEMON_SQUEEZY_STORE_ID
DODO_PAYMENTS_API_KEY, DODO_PAYMENTS_WEBHOOK_SECRET, DODO_PAYMENTS_ENVIRONMENT
CREEM_API_KEY, CREEM_WEBHOOK_SECRET, CREEM_TEST_MODE
# Email: EMAIL_PROVIDER="postmark"|"resend"
EMAIL_FROM, EMAIL_FROM_NAME, POSTMARK_API_KEY, RESEND_API_KEY
# AI
GEMINI_API_KEY
ELEVENLABS_API_KEY, NEXT_PUBLIC_ELEVENLABS_AGENT_ID
# Rate Limiting
UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
# Background Jobs
QSTASH_TOKEN, QSTASH_CURRENT_SIGNING_KEY, QSTASH_NEXT_SIGNING_KEY
# Analytics: NEXT_PUBLIC_ANALYTICS_PROVIDER (see provider-specific vars in config)
# Monitoring
SENTRY_DSN, NEXT_PUBLIC_SENTRY_DSN
```

---

## i18n Locale Architecture

> **See:** `.agent/skills/agentnative-i18n/SKILL.md` for the complete directory structure, namespace routing table (40+ namespaces across 14 sub-modules), and step-by-step guides for adding strings, namespaces, and locales.

---

## Security Checklist (Every Feature)

1. ✅ Auth check at start of every Server Action
2. ✅ Zod validation on ALL inputs
3. ✅ Ownership verification before mutations (`userId === resource.userId`)
4. ✅ RLS policies on any new table
5. ✅ Rate limiting on public endpoints
6. ✅ Generic error messages to client (never expose stack traces)
7. ✅ `(select auth.uid())` in RLS (cached, 1 eval vs per-row)
8. ✅ No `as any` in components — use union types or `z.enum()` runtime guards
9. ✅ `useCallback`/`useEffect` deps include all referenced closures (`t`, `config`, state)
10. ✅ Client-side `fetch()` to mutating endpoints includes CSRF header via `csrfFetch()` — `CSRFProvider` reads `document.cookie` as fallback when server prop is empty

---

## Code Commenting Policy

Every `.ts`/`.tsx` file follows a **4-layer commenting hierarchy** optimized for both human readability and AI agent context.

### Layer Hierarchy

| Layer                         | Format                | When to Use                                    | AI Benefit                                       |
| :---------------------------- | :-------------------- | :--------------------------------------------- | :----------------------------------------------- |
| **L1 — File Header**          | `/** ... */` block    | Every file — module purpose, usage,`@see` refs | Full context before AI reads any code            |
| **L2 — Section Separator**    | `// ===...===` banner | Group related exports/logic within a file      | Module boundary signals for AI                   |
| **L3 — Declaration Doc**      | `/** ... */` TSDoc    | Every exported function, type, table, constant | Direct context for inline suggestions            |
| **L4 — Inline Clarification** | `// ...` single-line  | Non-obvious logic, edge cases, business rules  | Prevents AI from removing intentional complexity |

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

**Utility function:**

```typescript
/**
 * Generates a unique invoice number with date prefix.
 *
 * Format: `INV-YYYYMMDD-XXXX` where XXXX is a random alphanumeric string.
 * Collision probability: ~1 in 1.6M per day — acceptable for our volume.
 *
 * @returns A unique invoice number string
 * @example generateInvoiceNumber() // => "INV-20260215-A7K2"
 */
```

### Key Principles

> [!IMPORTANT]
>
> 1. **WHY over WHAT** — never restate what code does; explain _why_ it exists and _what constraints_ it operates under
> 2. **TSDoc tags** — use `@param`, `@returns`, `@example`, `@see`, `@throws` on all exported declarations
> 3. **Section separators are mandatory** — every logical group uses the `// ===` banner (see `schema/users.ts`)
> 4. **File headers are mandatory** — every `.ts`/`.tsx` file gets an L1 header block (see `config/pricing.ts`)
> 5. **No noise comments** — never write `// increment counter` or `// return the result`

### Anti-Patterns

```typescript
// ❌ Restating what code does (noise)
const count = items.length; // Get the length of items

// ❌ Missing context on business logic
if (user.creditsUsed >= 1000) {
  return;
}

// ✅ Explaining WHY — business rule context
// Free-tier users are capped at 1,000 AI credits per billing cycle.
// Resets monthly via cron job in trigger.dev (see tasks/reset-credits.ts).
if (user.creditsUsed >= FREE_TIER_CREDIT_LIMIT) {
  return;
}
```

---

## Unit Testing

Test runner: **Vitest** with `@` path aliases via `vitest.config.ts`. Tests live in `tests/unit/`.

**Principle:** _"Mock boundaries, test real code."_ Import the actual function under test. Mock only its external dependencies (`@/lib/db`, `@/lib/supabase/server`, `@/lib/payments`, `next/navigation`, etc.) at the module level using `vi.mock`.

**Test Inventory (43 files, 466 tests):**

| Category    | Files                                                                                                                                                                                                                                 | Count |
| :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---- |
| Actions     | `auth.test.ts`, `billing.test.ts`, `mfa.test.ts`, `passkeys.test.ts`                                                                                                                                                                  | 4     |
| API Routes  | `routes.test.ts`, `openapi-spec.test.ts`                                                                                                                                                                                              | 2     |
| Auth        | `csrf-validation.test.ts`, `csrf.test.ts`, `middleware.test.ts`                                                                                                                                                                       | 3     |
| Payments    | `db-sync-purchase.test.ts`, `one-time-checkout.test.ts`, `product-name-mapping.test.ts`, `provider-factory.test.ts`, `stripe-webhook.test.ts`, `polar-webhook.test.ts`, `dodo-webhook.test.ts`, `lemon-squeezy-webhook.test.ts`       | 8     |
| Services    | `ai`, `api-keys`, `email`, `email-content`, `organization`, `qstash`, `seat-limits`, `ratelimit`, `rate-limit-check`, `action-error-handler`, `payment-provider-health`, `qstash-signature`, `uptime-formatted`, `analytics`          | 14    |
| Validations | `project-schemas.test.ts`, `validation-schemas.test.ts`, `validations.test.ts`                                                                                                                                                        | 3     |
| Hooks       | —                                                                                                                                                                                                                                     | 0     |
| Utilities   | `utils.test.ts`, `config-pricing.test.ts`, `client-ip.test.ts`, `config-env.test.ts`, `format-compact-currency.test.ts`, `format-context-ai.test.ts`, `onboarding-constants.test.ts`, `seo-metadata.test.ts`, `admin-schemas.test.ts` | 9     |

**Critical Mocking Rules:**

1. **`redirect`** — Use a stable wrapper: `const mockRedirect = vi.fn(); vi.mock("next/navigation", () => ({ redirect: (...args) => mockRedirect(...args) }))`. Assert via `expect(mockRedirect).toHaveBeenCalledWith(url)`.
2. **Class constructors** — Use `function()` or `class` syntax: `class MockReceiver { verify = mockVerify; }`. Arrow functions cannot be `new`'d.
3. **Module paths** — Always use aliased paths (`@/lib/email/providers/postmark`) matching `vitest.config.ts`.
4. **Drizzle chains** — Mock the full chain: `db.update().set().where()`.
5. **`drizzle-orm` `sql`** — Include `sql` tagged-template mock: `sql: Object.assign((strings, ...values) => ({ type: "sql", strings, values }), { raw: vi.fn() })`.
6. **`getTranslations`** — `vi.fn().mockImplementation(async () => (key: string) => key)`.
7. **Auth mocking** — Export `requireUser`, `getUser`, and `createClient` from `@/lib/auth/server` mock to match actual module exports.
8. **`vi.resetModules()` — AVOID.** It invalidates top-level mock references. Use wrapper functions for stable mock access.
9. **`vi.stubEnv()`** — Use for type-safe environment variable mocking (avoids TS read-only errors on `process.env`).
10. **`vi.mock('@/lib/db')`** — Bypass `DATABASE_URL` validation when testing modules that import `@/lib/db` (e.g., health checks, payment provider checks).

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
npx tsx scripts/find-missing-locale-keys.ts   # Detect used-but-undefined keys
npx tsx scripts/find-missing-translations.ts  # Verify cross-locale key parity
```

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
