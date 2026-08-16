---
name: backend
description: >-
  Use when working on Server Actions, API routes, Drizzle schema, Supabase Auth/RBAC,
  payment webhooks, billing, Universal Adapters, rate limiting, backend security, or
  cache invalidation in this codebase.
---

# Backend Architecture

> **Source of Truth** for all backend development. Read `lib/db/schema/` domain files (barrel: `lib/db/schema.ts`) for exact column definitions. Read `lib/config/` (barrel: `lib/config.ts`) for pricing, features, and limits.

## Critical Rules (Read First)

> **Knowledge Graph Context:** Use the Graphify MCP server to query database models, server actions, and API routes to map their dependencies before modifying backend logic.

### Skill Contract

**Input:** a concrete backend task, file path, failing test, route/action name, schema change request, payment/webhook change, or security concern.

**Output:** a scoped implementation or review that names the touched backend surface, preserves existing factories and helpers, lists verification commands, and reports any unverified assumptions.

**Hard boundaries:** do not edit UI copy without the i18n skill, do not bypass provider factories, do not invent env vars, and do not claim a provider/table/route exists until verified from code.

**Agent loop:** inspect graph/code → identify ownership and trust boundary → patch the smallest backend surface → run targeted tests/type checks → summarize evidence.

**Input schema:**

```yaml
task: backend change, review, bug, or audit
target: route, action, schema file, provider, service, or failing test
constraints: security, migration, compatibility, or scope limits
evidence: existing error output, code path, or doc reference when available
```

**Output schema:**

```yaml
changed_surface: exact backend files or reviewed files
behavior: precise runtime behavior after the change
verification: commands run with pass/fail status
residual_risk: unverified provider/dashboard/network behavior
```

**Deterministic constraints:**

- Resolve tables from `lib/db/schema/` or `supabase/schema.sql`; never infer columns.
- Resolve env vars from config factories or `.env.example`; never introduce undocumented variables.
- Resolve payment, email, AI, voice, and analytics integrations through their factories only.
- Resolve client IPs only through `getClientIp()`; never read `x-forwarded-for` or `x-real-ip` directly.
- Preserve idempotency and cache invalidation when touching mutations, webhooks, or billing sync.
- Preserve provider-specific ingress contracts: QStash verifies signatures before `type` validation, Trigger.dev config imports from `@trigger.dev/sdk`, and OpenAPI platform profile roles remain `user | super-admin`.

> [!CAUTION]
> **Top 5 Mistakes That Cause Bugs:**
>
> 1. Using `'admin'` instead of `'super-admin'` for platform admin checks — org admin ≠ platform admin
> 2. Importing payment SDKs directly instead of using `getPaymentProvider()` factory
> 3. Trusting client-provided `userId` instead of deriving identity from `requireUser()` / `getUser()`
> 4. Using `createClient()` in webhooks — webhooks have no user context, use `createServiceRoleClient()`
> 5. Hardcoding strings in UI — all user-facing text MUST use i18n translation keys via `.agents/skills/i18n/SKILL.md`
>
> **Action Lifecycle Pattern:**
>
> 1. Auth check → `requireUser()` / `verifyAdmin()`
> 2. Resource check → Verify tier limits (if applicable, e.g. `countProjects() >= tier.limits.projects`)
> 3. Zod validation → `schema.safeParse(input)`
> 4. Drizzle operation → `db.select/insert/update/delete`
> 5. Cache invalidation → `revalidatePath()` and `revalidateTag(TAG, "max")`
>
> **Supabase Client Matrix:**
>
> | Context                   | Client                      | Import                  |
> | :------------------------ | :-------------------------- | :---------------------- |
> | Server Component / Action | `createClient()`            | `@/lib/supabase/server` |
> | Browser Component         | `createClient()`            | `@/lib/supabase/client` |
> | Webhook / Service Role    | `createServiceRoleClient()` | `@/lib/supabase/server` |
> | Admin / Escalation        | `createServiceRoleClient()` | `@/lib/supabase/server` |

---

## Core Stack

| Layer      | Technology              | Purpose                                           |
| :--------- | :---------------------- | :------------------------------------------------ |
| Framework  | Next.js 16 (App Router) | Server Actions, RSC, Edge Runtime                 |
| Language   | Typescript 6+ (Strict)  | Zero `any`, full type coverage                    |
| Database   | PostgreSQL (Supabase)   | RLS, Realtime, pgvector                           |
| ORM        | Drizzle ORM             | Type-safe SQL, migrations                         |
| Auth       | Supabase Auth           | OAuth, Magic Link, Passkeys, MFA                  |
| Payments   | Universal Adapter       | 5 providers (strategy pattern)                    |
| Email      | Universal Adapter       | 4 providers (strategy pattern)                    |
| AI         | Universal Adapter       | 4 providers: Gemini, OpenAI, Anthropic, DeepSeek  |
| Voice      | Universal Adapter       | TTS via ElevenLabs/Murf; STT requires ElevenLabs  |
| Background | Universal Adapter       | Swappable background jobs (QStash or Trigger.dev) |
| Rate Limit | Upstash Redis           | Edge rate limiting, circuit breaker               |
| Monitoring | Sentry                  | Error tracking, APM, session replay               |
| Analytics  | Universal Adapter       | 9 providers (strategy pattern)                    |
| API Layer  | oRPC                    | Type-safe RPC (~12 endpoints)                     |
| Validation | Zod                     | Runtime schema validation                         |

---

## Directory Structure

```
app/
├── actions/              # Actions and shared utilities (29 TypeScript files across root + subdirs)
│   ├── admin.ts          # Admin operations (barrel re-export)
│   ├── admin/            # Admin-only server actions (18 UI modules backed by core action files)
│   │   ├── _shared.ts    # Shared admin utilities (requireAdmin)
│   │   ├── affiliates.ts # Admin affiliate management
│   │   ├── legal.ts      # AI legal doc generation, publish, list
│   │   ├── organizations.ts # Admin org management
│   │   ├── security.ts   # Admin security operations
│   │   ├── system.ts     # System admin operations
│   │   ├── users.ts      # Admin user management
│   │   └── webhooks.ts   # Admin webhook operations
│   ├── affiliate.ts      # Affiliate system
│   ├── api-keys.ts       # API key CRUD
│   ├── billing.ts        # Subscription/checkout
│   ├── contact.ts        # Contact form
│   ├── dashboard.ts      # Dashboard data
│   ├── impersonation.ts  # Admin impersonation
│   ├── mfa.ts            # MFA enrollment/verify
│   ├── onboarding.ts     # User onboarding
│   ├── organization.ts   # Org/team management (barrel)
│   ├── organization/     # Org sub-actions (4 files)
│   │   ├── _shared.ts    # Shared org utilities
│   │   ├── core.ts       # Core org CRUD
│   │   ├── invitations.ts # Org invitation management
│   │   └── members.ts    # Org member management
│   ├── passkeys.ts       # WebAuthn management
│   ├── projects.ts       # Project CRUD
│   ├── support-tickets.ts # Support system
│   ├── user.ts           # Profile operations
│   ├── waitlist.ts       # Waitlist signup
│   └── newsletter.ts     # Newsletter subscription, admin CRUD
└── api/                  # API Routes (21 groups)
    ├── admin/            # Admin endpoints
    ├── affiliate/        # Affiliate tracking
    ├── analytics/        # Dashboard data
    ├── auth/             # Auth callbacks, passkey ceremonies, reset-password
    ├── billing/          # Checkout, portal, cancel, guest-checkout
    ├── dashboard/        # Dashboard stats
    ├── developer/        # API key management
    ├── docs-search/      # Documentation full-text search
    ├── downloads/        # Digital product downloads
    ├── health/           # System health check
    ├── invitations/      # Org invite acceptance
    ├── invoices/         # Invoice PDF generation
    ├── legal/            # Public legal document serving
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
├── ai/                   # client.ts (shared singleton), providers/ (4 adapters), legal.ts, context.ts, conversations.ts, embeddings.ts, index.ts, types.ts
├── analytics/            # index.ts (factory), providers/ (9 adapters)
├── api/                  # API middleware utilities
├── api-keys/             # API key generation & validation (SHA-256 hashing)
├── voice/                # Universal Voice Adapter (ElevenLabs, Murf AI), index.ts, types.ts, providers/
├── auth/                 # Auth helpers: requireUser(), getUser() (JWT-verified)
├── billing/              # Billing logic, credit helpers
├── blog/                 # Blog data fetching (index.ts)
├── config/               # app.ts, cache.ts, environment.ts, pricing.ts, products.ts
├── constants/            # api-routes.ts (typed API URLs), storage.ts (keys)
├── db/                   # index.ts (Drizzle client), schema.ts (barrel), schema/ (14 domain files)
├── downloads/            # Digital product download logic (index.ts)
├── email/                # index.ts (factory), templates/, providers/
├── i18n/                 # request.ts, routing.ts
├── invoices/             # PDF generation & invoice logic
├── legal-generator/      # AI legal docs
├── payments/             # index.ts (factory), types.ts, db-sync.ts, utils.ts, providers/
├── jobs/                 # Universal Background Jobs (shared business logic)
├── qstash/               # QStash background jobs adapter
├── trigger/              # Trigger.dev background jobs adapter
├── ratelimit/            # Tier-based limits + circuit breaker
├── realtime/             # broadcast.ts (Supabase Realtime)
├── rpc/                  # oRPC server, router, client, routers/
├── security/             # ssrf.ts, crypto.ts, xss.ts (input sanitization)
├── seo/                  # generatePageMetadata(), JSON-LD schemas
├── services/             # Service layer helpers (account-deletion.ts — centralized logic)
├── storage/              # File upload presigned URLs
├── supabase/             # client.ts (browser), server.ts (SSR + service role), admin.ts
├── system/               # sentry.ts, logger.ts (env-aware — debug is no-op in prod)
├── validations/          # Shared Zod schemas
├── webhooks/             # Webhook utilities
├── config.ts             # Barrel re-export from config/ (pricing, app, environment, feature gates)
└── utils.ts              # General utilities (mapConcurrent)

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
> **Top 10 Rules (enforced across 64 API route files + 29 action/helper files):**
>
> 1. **NEVER return raw `error.message`** — use generic/translated errors only. Sanitize Zod error details in API and Server Action responses to prevent internal schema disclosure.
> 2. **Validate ALL query params with Zod** before Drizzle `eq()`
> 3. **Select and return only required columns** — NEVER use `.select()` or `.returning()` without explicit fields. Bare `.select()` and `.returning()` queries leak internal/sensitive columns (such as `keyHash`).
> 4. **Guard env vars in factory clients** — throw if `SUPABASE_SECRET_KEY` missing
> 5. **Use atomic SQL for counters** — `sql\`COALESCE(${column}, 0) + 1\`` prevents TOCTOU
> 6. **NEVER send PII to AI providers** — exclude `userId` and `email` from prompts
> 7. **Validate forms with Zod** — NEVER use `as any` casts or unvalidated `FormData`
> 8. **Use centralized `logActivity()`** — NEVER use raw `db.insert(activityLogs)`
> 9. **Rate-limit ALL endpoints** — Implement `checkRateLimit(request)` early-return pattern across all 56+ public and authenticated API route files, including all Admin and User-management endpoints.
> 10. **Paginate ALL admin list queries** — cursor-based or offset-based, no unbounded `SELECT`. Use index-optimized Drizzle queries (e.g. direct email lookup) instead of O(N) Supabase Admin API calls.
> 11. **Avatar Upload RLS Bypass** — Use a server-side `service_role` client in `api/user/avatar` for both generating presigned upload URLs (`POST`) and deleting files from storage (`DELETE`) to bypass the `storage.objects` table RLS constraints. You MUST explicitly validate the user session identity BEFORE invoking this privileged client.
> 12. **Purchases Table Security** — The `purchases` table MUST restrict INSERT/UPDATE/DELETE to `service_role` only. All fulfillment and record creation happens via secure webhook handlers.
> 13. **Redirect Security** — All checkout and billing portal return URLs MUST be constructed using `buildSameOriginUrl()` from `@/lib/security/redirects` to prevent open-redirect vulnerabilities.
> 14. **Provider Media SSRF** — Provider-returned media URLs, including Murf `audioFile`, MUST pass `sanitizeUrl()` before server-side fetches.
> 15. **Billing Resource Idempotency** — Payment sync must preserve unique `(provider, provider_subscription_id)` and `(provider, provider_payment_id)` semantics.
> 16. **Structured Logging** — All server action and API route errors MUST use `log.error()` from `@/lib/system/logger` and `captureError()` from `@/lib/system/sentry` rather than unformatted `console.error`.
>
> 📖 **Full 22-rule list:** [docs/security/SECURITY_AUDIT.md](../../docs/security/SECURITY_AUDIT.md)
>
> **Admin routes:** ALWAYS use `verifyAdmin()` from `@/lib/super-admin`. Return type: `{ userId, email, role }` — use `.userId`, NEVER `.id`.

**Support conversation ownership:** Treat client-provided `conversationId` as untrusted. Authenticated support-chat routes must resolve it with `getConversationForUser(conversationId, effectiveUserId)` before reading history, appending messages, broadcasting updates, changing status, or creating escalation tickets.

**Public-page CSRF boundary:** `/api/support/chat` is not a blanket CSRF exemption. Authenticated browser mutations rendered from public routes, including support chat and organization invite acceptance, must include `X-CSRF-Token` through root `CSRFProvider` plus `csrfFetch()` / `useOptionalCSRF()`. Only unauthenticated guest chat requests may bypass CSRF so the public support entry point remains usable.

**Billing REST route identity:** Checkout, portal, cancel, and subscription REST routes must resolve `getEffectiveUserId(user.id)` so impersonation behavior matches Server Actions.

**Affiliate attribution boundary:** Affiliate links must go through `/api/affiliate/track`; do not generate direct `?ref=` landing links. The tracking route must set cookies on the redirect response, store only sanitized relative landing paths, and hash raw tracking identifiers before persistence. Payment providers must call `convertAffiliateReferral(referralId, amount, buyerUserId)` so self-referrals, expired referrals, and non-positive amounts are rejected before commission credit. Affiliate applications must persist `payout_method` and normalized `payout_email` on `affiliates`; payout requests must use `config.affiliate.minimumPayoutThresholdInCents` instead of hardcoded thresholds. Super-admin payout completion must update only `pending` payouts.

**Validation hygiene:** API routes and Server Actions, including user, support, developer, admin, checkout, upload, and voice surfaces, log Zod details server-side only and return generic/translated errors instead of `parsed.error.flatten()`.

**QStash boundary:** `/api/qstash` must call `parseVerifiedBody()` before task dispatch unless the explicit local-only dev bypass is active. After verification, validate with a loose object schema requiring a non-empty `type` discriminator; individual handlers own their additional payload fields. Never replace Upstash signature verification with plain JSON parsing in production paths.

**Legal document boundary:** `generated_legal_docs.type` supports only `privacy_policy`, `terms_of_service`, `cookie_policy`, and `refund_policy`. The table is versioned by `type + locale + version`; do not add a unique constraint on only `type + locale`, because that breaks historical legal-document versions.

**Performance/data contract:** Every backend read must declare the columns it consumes. Clamp list limits before the query executes: cursor pages max at 100, offset pages max at 200, and narrower domain caps such as webhook-log admin reads remain authoritative. Use `Promise.all()` to parallelize independent async database reads (e.g., fetching profile, lifetime purchases, and subscriptions simultaneously in billing or dashboard actions) to eliminate redundant round-trip latencies and reduce Time to First Byte (TTFB). Do not parallelize reads when the second query depends on the first result.

---

## Centralized Server Action Utilities

> ⚠️ **MANDATORY:** NEVER define `ActionResult` or auth helpers locally. ALWAYS import from shared locations.

| Utility                | Import                                                                                                                                            | Purpose                                                                                                                                                 |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ActionResult<T>`      | `@/lib/types/action-result`                                                                                                                       | Canonical response type for all server actions                                                                                                          |
| `requireUser()`        | `@/lib/auth/server`                                                                                                                               | Auth check — throws if unauthenticated                                                                                                                  |
| `getUser()`            | `@/lib/auth/server`                                                                                                                               | Auth check — returns `null` if unauthenticated                                                                                                          |
| `verifyAdmin()`        | `@/lib/super-admin`                                                                                                                               | Admin auth — returns `{ userId, email, role }` or `null`                                                                                                |
| `logActivity()`        | `@/lib/activity`                                                                                                                                  | Activity logging — NEVER use inline `db.insert(activityLogs)`                                                                                           |
| `cachedQuery()`        | `@/lib/cache`                                                                                                                                     | Caches async functions; gated by `shouldEnableCache()`                                                                                                  |
| `CACHE_TAGS`           | `@/lib/cache`                                                                                                                                     | Type-safe cache tag constants for `revalidateTag()` invalidation                                                                                        |
| `CACHE_TTL`            | `@/lib/cache`                                                                                                                                     | Predefined TTL:`short` (60s), `medium` (300s), `long` (3600s)                                                                                           |
| `getPricingTier()`     | `@/lib/config/pricing`                                                                                                                            | Returns tier config (limits, rate limits) for a given tier ID                                                                                           |
| **Defensive Deletion** | `@/app/actions/support-tickets`                                                                                                                   | Tickets MUST be archived before permanent deletion is allowed                                                                                           |
| **CSV Data Export**    | Frontend-driven Blob stream                                                                                                                       | Standardized pattern for admin data extraction with quote escaping                                                                                      |
| **Identity Lookup**    | `db.select({ id: profiles.id, fullName: profiles.fullName, avatarUrl: profiles.avatarUrl }).from(profiles).where(eq(profiles.email, inputEmail))` | Links admin dashboard records to official Supabase user profiles                                                                                        |
| **Account Deletion**   | `performAccountDeletion(userId, email)`                                                                                                           | Centralized service for cleanup; fails closed before local deletion if provider cancellation, configured-bucket storage cleanup, or Auth deletion fails |
| **Waitlist Metadata**  | `checkWaitlistApproval(email)`                                                                                                                    | Returns approval status and fullName for auth-callback sync                                                                                             |

---

## 🏗️ Identity-Aware Administrative Patterns

When building administrative modules that handle contact info (Contact Submissions, Newsletter, Waitlist), use the **Profile Resolution** pattern:

1.  **Backend Data**: Ensure the table contains an `email` field.
2.  **Lookup Logic**: Implement a helper or inline query to fetch the `profiles` record matching the email.
3.  **UI Integration**: In the administrative view, display the `avatar_url` and `full_name` from the resolved profile if available, falling back to anonymous placeholders if not.
4.  **Purpose**: Provides administrative staff with immediate context on whether a submission came from an existing customer/user.

---

### Server Action Template

```typescript
"use server";
import { requireUser } from "@/lib/auth/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache";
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
    .returning({ id: resources.id });
  // 4. Activity log + Revalidate
  await logActivity({
    userId: user.id,
    action: "profile_update",
    description: "Created resource",
  });
  revalidatePath("/dashboard");
  revalidateTag(CACHE_TAGS.dashboard, "max");
  return { success: true, data: { id: result[0].id } };
}
```

---

## Validation Architecture (`lib/validations/`)

All schemas with user-facing messages are **factory functions** accepting a translation function `t`.

| Factory Function          | Schemas                                                                   | Used In                      |
| :------------------------ | :------------------------------------------------------------------------ | :--------------------------- |
| `getUserSchemas(t)`       | `updateProfile`, `notificationPreferences`                                | `actions/user.ts`            |
| `getUserProfileSchema(t)` | profile form                                                              | `actions/user.ts`            |
| `getProjectSchemas(t)`    | `create`, `update`, `delete`                                              | `actions/projects.ts`        |
| `getApiKeySchemas(t)`     | `create`, `revoke`, `update`                                              | `actions/api-keys.ts`        |
| `getContactSchemas(t)`    | `submit`, `updateStatus`                                                  | `actions/contact.ts`         |
| `getTicketSchemas(t)`     | `create`, `update`, `reply`, `escalate`, `archive`, `unarchive`, `delete` | `actions/support-tickets.ts` |
| `getWaitlistSchemas(t)`   | `join`                                                                    | `actions/waitlist.ts`        |
| `getAuthSchemas(t)`       | auth form schemas                                                         | `actions/auth.ts`            |
| `getSettingsSchemas(t)`   | settings form schemas                                                     | `actions/user.ts`            |

**Non-i18n factories** (no translation function): `getOnboardingSchemas()`, `getSupportSchemas()`, `getAdminSchemas()`

**Server Action pattern:** `const t = await getTranslations("Validations"); const schemas = getXxxSchemas(t);`

**Client Component pattern:** `const t = useTranslations("Validations"); const schemas = getXxxSchemas(t);`

**Type inference** — Use `ReturnType` (no runtime instantiation):

```typescript
type SchemasReturn = ReturnType<typeof getProjectSchemas>;
export type CreateProjectInput = z.infer<SchemasReturn["create"]>;
```

---

## Database Schema (32 tables)

> 📖 **Full reference:** See [references/schema-reference.md](references/schema-reference.md) for the complete 32-table schema with key columns, SQL functions, role values, and indexing strategy.

**Role Values:** `'user'` (default), `'super-admin'` (platform owner, hyphenated — NOT `super_admin`)

---

## Payment Architecture

> 📖 **Full reference:** See [references/payment-providers.md](references/payment-providers.md) for the complete PaymentProvider interface, 5 providers, pricing tiers (via `TIER_IDS`), cancellation behavior, and retry-safe database-level webhook idempotency (`webhook_logs_provider_event_id_unique`).

**Registry-Driven Configuration:** All subscription tiers are centralized in `lib/config/pricing.ts` using the `TIER_IDS` registry. NEVER hardcode tier string literals ("starter", "pro") in equality checks or API logic.

**Paid Product Name Mapping:** `mapProductNameToTier()` is a provider fallback for completed paid checkout/webhook contexts. It matches paid tier IDs/display names from `PRICING_TIERS`, maps config-driven `highIntentAliases` (e.g., `business`, `agency`, `enterprise`) to the correct paid tier, falls back to the lowest paid tier, and emits a `[mapProductNameToTier]` warning whenever this string-based fallback runs. Do not return the default/free tier for unknown paid provider product names unless no paid tiers exist.

**Quick access:** `getPaymentProvider()` factory reads `PAYMENT_PROVIDER` env var. NEVER import provider SDKs directly.

**Payment readiness:** `getPaymentProviderReadiness()` in `lib/payments/readiness.ts` validates the selected provider's API key/access token, webhook secret, and active paid-tier price/product IDs. It must remain side-effect free and must not expose configured secret values. Dodo uses `DODO_WEBHOOK_SECRET`.

**Lifetime-First Entitlement:** The billing engine (`getBillingData` and `resolveEffectiveTier`) strictly prioritizes lifetime purchases over active recurring subscriptions. Once a user holds a lifetime tier, redundant checkout options for that tier (or downgrades) are locked in the UI.

**Billing Portal Return Reconciliation:** When users exit a provider's customer portal, they are redirected back to `/dashboard/billing?portal_return=1`. The frontend then invokes `syncBillingFromProvider()`, an authenticated server action that bypasses the webhook queue to fetch the latest subscription state directly from the provider. This eliminates race conditions where the user returns to the UI before webhook delivery has completed.

**Same-Origin Provider Redirects:** Checkout success/cancel URLs and billing portal return URLs must be built with `buildSameOriginUrl()` from `@/lib/security/redirects`. Accept only same-origin paths on the approved allowlist; reject arbitrary external URLs before calling a provider.

**Guest Checkout Provisioning:** Public checkout routes may create provider sessions without an existing authenticated app account. Subscription users are created/provisioned only after verified webhook confirmation. Digital product guests are fulfilled by email and tokenized download access; never pre-grant subscription tiers from the public checkout request.

**Webhook Idempotency Contract:** `logWebhookEventStart()` claims `(provider, event_id)` with Drizzle `onConflictDoUpdate()` against the partial unique index where `event_id IS NOT NULL`. Completed `success` rows skip, active `processing` rows under 5 minutes skip, and `failed` or stale `processing` rows retry with `attempts + 1`.

**Digital Product Fulfillment:** Purchases of digital products trigger the generation of a unique, secure `download_token` stored in the `purchases` table. This token supports a robust fulfillment logic with configurable `download_expires_at` (default: 72 hours) and ownership-verified delivery via `app/api/downloads/[token]`. All mutations to the `purchases` table are locked to `service_role` only. Digital product purchases explicitly bypass active subscription tiers by forcing `tierGranted: null` in the provider adapters, ensuring one-time purchases never accidentally downgrade or overwrite a user's subscription.

---

## Authentication & Middleware

**Middleware pipeline** (`proxy.ts`): trusted client IP attribution via `getClientIp()` → IP ban → Rate limit (Upstash) → CSRF (1-hour TTL) → Auth (Supabase) → AAL enforcement → Feature flag redirect

**Client IP contract:** Forwarding headers are trusted only on Vercel or when `TRUST_PROXY_HEADERS=true`. Set that variable only behind an ingress layer that strips untrusted `x-forwarded-for`, `x-real-ip`, and `cf-connecting-ip` headers.

**MFA AAL Enforcement:** The root middleware implements a sophisticated security gate that detects if a user is at `aal1` but has `aal2` (MFA) enrolled. It forces a redirection to the login challenge (`/login?mfa=pending`), ensuring multi-layered enforcement regardless of the initial authentication vector.

**Waitlist Authentication Gating:** When the waitlist is enabled, the authentication callback (`app/auth/callback/route.ts`) performs a real-time check against the `waitlist_subscribers` table. Unapproved users are automatically deleted from Supabase Auth and redirected to the signup page with a `waitlist_not_approved` error to prevent unauthorized account creation.

**Email Verification Gating:** New accounts require email verification. To prevent enterprise security scanners from unintentionally consuming one-time password (OTP) tokens by prefetching links, email links point to an intermediate `/confirm-email` page instead of directly to the Supabase `/verify` endpoint. A user must manually click "Confirm Email" on this page, which triggers server-side verification. Upon OTP verification success, the server-side action immediately redirects to `/verified` to completely prevent duplicate rendering, client-side flashes, or double-redirect loops. The middleware explicitly catches unverified sessions (using Supabase error code checking) and redirects them to login with an `email_not_verified` error code.

**Profile Resolution Fallback (Super-Admin Verification):** The root middleware (`proxy.ts`) implements a robust user profile verification system. To protect against synchronization delays (e.g. database replication lag or cold setup phases), the middleware first attempts profile retrieval using the standard user-authenticated client. If the target profile is not found, and a valid (non-mock) `SUPABASE_SECRET_KEY` is present, it securely falls back to a `service_role` query. This hierarchy prevents false-negative authentication blocks for recently synchronized administrators.

**Onboarding Metadata Sync (Waitlist):** During the authentication callback (`auth/callback/route.ts`), the system automatically synchronizes the `fullName` from the `waitlist_subscribers` table to the `profiles` table. This ensures that users see their correct name immediately on the onboarding screen, maintaining immediate onboarding parity without manual entry.

**CSRF Cookie Seeding Protocol:** To resolve Next.js Server Component limitations (which cannot set cookies), `proxy.ts` seeds or refreshes the `__csrf_token` cookie for authenticated users during page requests, including public marketing and invite routes. `app/layout.tsx` reads that cookie and wraps the full client tree in `CSRFProvider`, so public-page authenticated mutations can use `csrfFetch()` without route-local providers.

**Protected Routes:** `/dashboard`, `/dashboard/settings`, `/dashboard/billing`, `/onboarding`, `/super-admin`, `/api/protected`, `/api/user`, `/api/billing`, `/api/developer`, `/api/invoices` → require auth
**Admin Routes:** `/super-admin/*`, `/api/super-admin/*` → require `role === 'super-admin'`

**Auth Methods:** Email/password, magic links, OAuth (Google/GitHub enabled; Discord/Twitter/Apple/Facebook/LinkedIn scaffolded but commented), Passkeys (WebAuthn), MFA (TOTP)

**CSRF:** HMAC-bound double-submit cookie (HttpOnly, 1-hour token expiry, authenticated user binding). Exempt: `/api/webhooks/*`, `/api/auth/*`, `/api/health`, `/api/qstash`, `/api/waitlist`, `/api/affiliate/track`, `/api/billing/guest-checkout`, `/api/billing/product-checkout`, and explicitly public voice/contact endpoints. `/api/support/chat` and `/api/invitations/[token]/accept` require CSRF when a session exists; only guest chat without a user bypasses CSRF. Same-origin browser oRPC calls attach `X-CSRF-Token` from the CSRF cookie when present.

**Universal MFA Enforcement:** Edge middleware queries AAL for every authenticated user. If `nextLevel === 'aal2'` but `currentLevel !== 'aal2'`, redirects to `/login?mfa=pending` regardless of auth method.

**WebAuthn Persistence:** Challenges are persisted in `webauthn_challenges` with a completion `status` (`registration_completed` or `authentication_completed`) instead of deleted, creating an immutable audit trail.

**Step-Up Auth & Logging Prevention:** High-risk actions (like disabling MFA) require password re-verification via a server-side action using the `service_role` client to bypass client-side AAL2 constraints. Sensitive fields (like passwords) MUST be wrapped in `FormData` when passed to server actions to prevent plain-text leakage in Next.js development server logs.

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

> **CRITICAL:** ALWAYS use `getAIProvider()` and `getEmbeddingProvider()` factory functions. NEVER import provider SDKs directly.

| Service    | Model                            | Provider           | Access                                       |
| :--------- | :------------------------------- | :----------------- | :------------------------------------------- |
| Chat       | Provider-specific (configurable) | All 4              | `getAIProvider().streamChat()`               |
| Intent     | Provider-specific                | All 4              | `getAIProvider().classifyIntent()`           |
| Legal      | Provider-specific                | All 4              | `getAIProvider().generateStructuredOutput()` |
| Embeddings | `gemini-embedding-2`             | Gemini/OpenAI      | `getEmbeddingProvider().generateEmbedding()` |
| TTS        | High-fidelity (29+ langs)        | ElevenLabs/Murf AI | Unified adapter pattern                      |
| STT        | ElevenLabs                       | ElevenLabs         | No auth (guests), diarization, event tagging |

**Providers:**

| Provider  | SDK                 | Default Model       | Embeddings           |
| :-------- | :------------------ | :------------------ | :------------------- |
| Gemini    | `@google/genai`     | `gemini-3.5-flash`  | ✅ Built-in          |
| OpenAI    | `openai`            | `gpt-5.4-mini`      | ✅ Built-in          |
| Anthropic | `@anthropic-ai/sdk` | `claude-sonnet-4-6` | ❌ Requires fallback |
| DeepSeek  | `openai`            | `deepseek-v4-flash` | ❌ Requires fallback |

**Factory:** `getAIProvider()` validates `AI_PROVIDER` before SDK construction. `getEmbeddingProvider()` validates `EMBEDDING_PROVIDER` and defaults to `AI_PROVIDER` only when that provider supports embeddings. `isAIEnabled()` checks the selected provider key and returns `false` for unknown provider names.

**RAG Pipeline:** `getEmbeddingProvider().generateEmbedding()` → `searchKnowledgeBase()` via Supabase RPC → pgvector IVFFlat index

> 📖 **Deep Dive:** [docs/ai/AI_AND_VOICE.md](../../docs/ai/AI_AND_VOICE.md)

### AI Legal Document Generation

`lib/ai/legal.ts` uses `getAIProvider().generateStructuredOutput()` and each provider adapter maps that to its native structured-output API to generate Privacy Policies, Terms of Service, Cookie Policies, and Refund Policies.

**Admin Actions** (`app/actions/super-admin/legal.ts`):

- `generateLegalDocAction(type, locale)` — Gemini generation → `generatedLegalDocs` table, auto-versioning
- `publishLegalDocAction(docId)` — atomic publish via `db.transaction()`, auto-unpublishes prior version
- `getLegalDocsAction()` — admin dashboard list view

**Public API** (`app/api/legal/route.ts`):

- `GET /api/legal?type=privacy_policy&locale=en` — serves published doc, `edgeRateLimit(ip)`, `Cache-Control: s-maxage=3600`

**Key patterns:** `temperature: 0.3` for deterministic output, `LegalDocContext` personalization from `config.app`, `z.uuid()` (not `z.string().uuid()`) for doc ID validation.

---

## Email Architecture

**Factory pattern** — `getEmailProvider()` validates `EMAIL_PROVIDER` (`sendgrid` | `resend` | `postmark` | `brevo`). If the selected provider is not configured, fallback checks configured keys in this order: SendGrid → Resend → Postmark → Brevo. Provider send failures return to the caller; they do not silently hop to another service.

**4 Providers:** SendGrid (`@sendgrid/mail` v8.1.6), Resend (`resend` v6.12.2), Postmark (`postmark` v4.0.7 `ServerClient`), Brevo (`@getbrevo/brevo` v5.0.4)

**Provider imports:** `getEmailProvider()` lazy-loads adapters through `loadEmailProvider()` with canonical `@/lib/email/providers/*` imports. Do not use relative dynamic imports for provider adapters; Vitest mocks and runtime provider selection depend on matching module identity.

**13 Templates:** welcome, passwordReset, subscriptionConfirmed, paymentReceipt, trialExpiring, contactNotification, purchaseConfirmation, waitlistApproved, onboardingDay3, orgMemberJoined, creditsLow, paymentFailed, weeklyDigest

**i18n:** `getEmailContent(locale)` falls back to English.

**Batch Limits:** SendGrid: 1000/batch (native parallel), Resend: 100/batch (auto-chunked), Postmark: 500/batch (auto-chunked), Brevo: sequential `Promise.allSettled`

> 📖 **Deep Dive:** [docs/architecture/EMAIL.md](../../docs/architecture/EMAIL.md) — provider details, template reference, batch limits

---

## Analytics (Universal Adapter)

**9 Providers:** DataFast, GA4, Mixpanel (default), PostHog, Plausible, Pirsch, Umami, Vercel, Vemetric

**Switch:** `NEXT_EXTERNAL_ANALYTICS_PROVIDER` env var. `getAnalyticsAdapter()` stays SSR-safe and consent-aware; client SDKs/scripts run only after `isAnalyticsEnabled()` and `hasAnalyticsConsent()` both pass.

**Pre-built events:** `trackSignup()`, `trackCheckout()`, `trackPageView()`, `identifyUser()`, `resetAnalytics()`

**Consent/CSP contract:** Use `lib/analytics/consent.ts` to set or read analytics consent. Mount third-party scripts only through `components/providers/analytics-provider.tsx` and `next/script`. DataFast requires both `NEXT_PUBLIC_DATAFAST_WEBSITE_ID` and `NEXT_PUBLIC_DATAFAST_DOMAIN`. Sentry Session Replay remains disabled unless `NEXT_PUBLIC_SENTRY_REPLAY_ENABLED=true`.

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

**Feature Helpers:** `isOrganizationsEnabled()` and `isProjectsEnabled()` are **fully independent**. Do not read `config.features.*` directly outside helper implementations.

---

## Admin Impersonation

HMAC-signed cookie-based context switch. 1-hour auto-expiry, read-time admin/target revalidation, full audit trail.

```typescript
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
const effectiveId = await getEffectiveUserId(user.id); // Read paths only
```

| Operation         | User ID Source                | Why                                                          |
| :---------------- | :---------------------------- | :----------------------------------------------------------- |
| Read (data fetch) | `getEffectiveUserId(user.id)` | Shows impersonated user's data                               |
| Write (Profile)   | `getEffectiveUserId(user.id)` | Allows admin to edit the impersonated user's profile         |
| Write (General)   | `user.id` (raw auth)          | Prevents accidental attribution of admin actions to the user |

> [!CAUTION]
> EVERY data-fetching Server Action and API route MUST call `getEffectiveUserId()`. Forgetting this shows the super-admin's own data during impersonation.
>
> **Impersonation Writing:** While most writes (e.g. logging activity) should use the admin's `user.id`, profile updates in `PATCH /api/user/profile` MUST use `getEffectiveUserId()` to ensure updates target the correct user context.
>
> **Layout Management:** The impersonation system manages a global `--topbar-height` CSS variable. Read paths in the UI must respect this variable to ensure instantaneous layout reflow when sessions start or expire.

---

## Upload Safety

Signed upload URL routes must validate bucket, MIME type, and declared size before issuing storage credentials. Object key extensions must be derived from the validated MIME allowlist, never from `File.name` or another client-provided filename. Treat browser-to-storage bucket policies for MIME type and size as mandatory defense in depth, not as a replacement for route validation.

---

## Feature Gating

ALWAYS use `is[Feature]Enabled()` helpers from `lib/config/app.ts`. NEVER check `config.features.*` directly.

Full list: `isProjectsEnabled()`, `isOrganizationsEnabled()`, `isCreditsEnabled()`, `isSeatsEnabled()`, `isSubscriptionsEnabled()`, `isLifetimePurchasesEnabled()`, `isDigitalProductsEnabled()`, `isTrialEnabled()`, `isBlogEnabled()`, `isAiChatEnabled()`, `isVoiceEnabled()`, `isSTTEnabled()`, `isWaitlistEnabled()`, `isI18nEnabled()`, `isAnalyticsEnabled()`, `isStorageEnabled()`, `isEmailEnabled()`, `isAffiliatesEnabled()`, `isSupportTicketsEnabled()`, `isDocsEnabled()`, `isApiReferenceEnabled()`

---

## oRPC Type-Safe API

Additive layer — coexists with Server Actions and API routes.

**3 Procedure Types:** `publicProcedure` (no auth; aggregate public health only), `protectedProcedure` (JWT + profile), `superAdminProcedure` (super-admin dependency health and admin operations)
**6 Routers:** health, user, developer, billing, support, admin

```typescript
import { client } from "@/lib/rpc/client";
const keys = await client.developer.listKeys();
```

---

## Trigger.dev Background Tasks

| Task                  | Type      | Schedule           | Purpose                                        |
| :-------------------- | :-------- | :----------------- | :--------------------------------------------- |
| cleanup-sessions      | Cron      | Daily midnight     | Delete old logs, revoke expired keys           |
| cleanup-webauthn      | Cron      | Hourly             | Delete uncompleted expired WebAuthn challenges |
| reset-usage           | Cron      | Daily 1 AM         | Reset billing credits                          |
| email-digest          | Cron      | Weekly Sunday 9 AM | Activity summary email                         |
| trial-expiring        | On-demand | —                  | Trial expiration notification                  |
| subscription-reminder | On-demand | —                  | Renewal/expiration reminder                    |

---

## Code Commenting Policy

> 📖 **Full reference:** See [references/code-commenting.md](references/code-commenting.md) for the complete 4-layer commenting hierarchy with templates and examples.

**Key Principle:** WHY over WHAT — NEVER restate what code does; explain _why_ it exists. TSDoc tags (`@param`, `@returns`, `@see`, `@throws`) on all exports.

---

## Internationalization (i18n)

> 📖 **Full documentation:** `.agents/skills/i18n/SKILL.md`

**Quick Reference:** `useTranslations("Namespace")` (client) / `getTranslations("Namespace")` (server). API routes with `getTranslations()` → MUST export `export const dynamic = "force-dynamic"`. Global translation values (`company`, `app_name`) are injected via `i18n.ts` `getRequestConfig()` — available in all components without prop drilling.

---

## Unit Testing

**Runner:** Vitest with `@` path aliases. Tests in `tests/unit/`. **890 tests across 84 unit test files.**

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
9. **`vi.hoisted()` Pattern** — Service tests use `vi.hoisted()` for complex dependency variables to resolve Vitest factory hoisting order
10. **Env Stubs** — `beforeAll`/`afterAll` hooks stub `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY` for tests calling `getSupabaseClient()`
11. **Stale Mock Drift** — When production imports a new helper (for example `isDefaultTier`) or schema object (for example `purchases`), update the owning test's module mock instead of weakening production imports

---

## Skill File Maintenance

This skill follows the Agent Skills progressive-disclosure model:

- Keep frontmatter `name` / `description` valid and trigger-specific.
- Keep core rules in `SKILL.md`; move long tables and provider details into `references/` so the main skill stays concise and progressively disclosed.
- Use relative links to one-level-deep reference files, matching the Agent Skills format.
- Update associated references whenever schema tables, payment behavior, route counts, or test totals change.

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
9. ✅ Explicit Drizzle projections — never bare `.select()` or bare `.returning()`
10. ✅ Structured logging — `log.error()` + `captureError()`, no raw `console.error`
11. ✅ `useCallback`/`useEffect` deps include all closures
12. ✅ Client `fetch()` to mutating endpoints uses `csrfFetch()`

> 📖 **Full audit:** [docs/security/SECURITY_AUDIT.md](../../docs/security/SECURITY_AUDIT.md)

---

## Environment Variables

```bash
# Supabase (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY, DATABASE_URL
# App
NEXT_PUBLIC_APP_URL
# Payment (choose one): PAYMENT_PROVIDER="stripe"|"polar"|"lemon-squeezy"|"dodo"|"creem"
# Email: EMAIL_PROVIDER="sendgrid"|"resend"|"postmark"|"brevo"
# AI: AI_PROVIDER="gemini"|"openai"|"anthropic"|"deepseek"
#     GEMINI_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, DEEPSEEK_API_KEY
#     EMBEDDING_PROVIDER="gemini"|"openai" (required for Anthropic/DeepSeek)
# Voice: ELEVENLABS_API_KEY
# Rate Limiting: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
# Background Jobs: BACKGROUND_JOBS_PROVIDER="qstash"|"trigger", QSTASH_TOKEN/keys or TRIGGER_PROJECT_ID/SECRET_KEY
# Monitoring: SENTRY_DSN, NEXT_PUBLIC_SENTRY_DSN
# Analytics: NEXT_EXTERNAL_ANALYTICS_PROVIDER, provider-specific public keys
#            DataFast requires NEXT_PUBLIC_DATAFAST_WEBSITE_ID + NEXT_PUBLIC_DATAFAST_DOMAIN
#            Sentry Replay requires NEXT_PUBLIC_SENTRY_REPLAY_ENABLED=true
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
[Website](https://scalewithalap.com) | [Support](mailto:alap@vibe44.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
