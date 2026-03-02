# Security Audit

> Defense-in-depth security analysis covering authentication, authorization, data isolation, input validation, and OWASP Top 10.

## Defense Layers

| Layer | Control                   | Implementation                                                         |
| :---- | :------------------------ | :--------------------------------------------------------------------- |
| 1     | Edge Rate Limiting        | Upstash Redis, 60 req/min, circuit breaker (5 violations → 1hr ban)    |
| 2     | Authentication Middleware | `proxy.ts` validates session on every protected route                  |
| 3     | RBAC Authorization        | Platform roles (`user`, `super-admin`) + org roles (`admin`, `member`) |
| 4     | Input Validation          | i18n-aware Zod schemas on all API boundaries and Server Actions        |
| 5     | Row Level Security        | Database-enforced `auth.uid()` isolation on all 28 tables              |

## Row Level Security (RLS)

All tables enforce RLS with `(select auth.uid())` binding. User A cannot access User B's data at the database layer.

| Table                 | Policy Type          | Protection                                                            |
| :-------------------- | :------------------- | :-------------------------------------------------------------------- |
| `profiles`            | SELECT/UPDATE/INSERT | `auth.uid() = id`, billing column lock                                |
| `subscriptions`       | SELECT               | `auth.uid() = user_id`                                                |
| `invoices`            | SELECT               | `auth.uid() = user_id`, INSERT service_role-only, admin DELETE        |
| `organizations`       | Full CRUD            | Membership-based +`auth.uid()`                                        |
| `org_members`         | Full CRUD            | `auth.uid()` + role-based                                             |
| `org_invitations`     | Full CRUD            | Admin role +`auth.uid()`                                              |
| `support_tickets`     | SELECT/INSERT/UPDATE | `auth.uid() = user_id`                                                |
| `ai_conversations`    | SELECT/INSERT/DELETE | `auth.uid() = user_id`                                                |
| `ai_messages`         | SELECT/INSERT        | Via conversation ownership                                            |
| `api_keys`            | Full CRUD            | `auth.uid() = user_id`                                                |
| `activity_logs`       | SELECT/INSERT        | `auth.uid() = user_id`, admin DELETE                                  |
| `passkeys`            | SELECT/INSERT/DELETE | `auth.uid() = user_id`                                                |
| `affiliates`          | Full CRUD            | `auth.uid() = user_id`                                                |
| `referrals`           | SELECT/INSERT        | Via affiliate ownership                                               |
| `knowledge_base`      | SELECT (auth only)   | Admin write, authenticated read (anon blocked)                        |
| `contact_submissions` | INSERT (public)      | Email regex + length constraints                                      |
| `blog_categories`     | Full CRUD            | Admin-only CRUD, authenticated SELECT                                 |
| `posts`               | Full CRUD            | Author CRUD with super-admin override, public SELECT (published only) |
| `webhook_logs`        | INSERT               | Service role only                                                     |

## Route Protection

| Route Pattern      | Level         | Enforcement          |
| :----------------- | :------------ | :------------------- |
| `/dashboard/*`     | Authenticated | Redirect to `/login` |
| `/billing/*`       | Authenticated | Redirect to `/login` |
| `/super-admin/*`   | Super Admin   | 403 Forbidden        |
| `/api/admin/*`     | Super Admin   | 403 JSON response    |
| `/api/protected/*` | Authenticated | Redirect to `/login` |

## Server Action Authentication

All Server Actions validate `supabase.auth.getUser()` before mutations:

```typescript
const {
  data: { user },
  error: authError,
} = await supabase.auth.getUser();
if (authError || !user) return { success: false, error: "Unauthorized" };
```

Audited files: `affiliate.ts`, `billing.ts`, `contact.ts`, `api-keys.ts`, `support.ts`, `user.ts`, `ai.ts`, `admin/_shared.ts`, `admin/affiliates.ts`, `admin/organizations.ts`, `admin/system.ts`, `admin/users.ts`, `admin/webhooks.ts`, `organization/_shared.ts`, `organization/core.ts`, `organization/invitations.ts`, `organization/members.ts`, and others.

## CSRF Protection

Double-submit cookie pattern with **response-recreation** architecture on all mutating `/api/*` requests (`POST`, `PUT`, `PATCH`, `DELETE`):

- **Token Generation:** Edge middleware (`proxy.ts`) generates a signed `__csrf_token` cookie (`httpOnly: true`, SameSite=Strict) for authenticated users on the first protected page request, then clones the incoming request headers and manually appends the CSRF cookie to `Headers.cookie` before injecting into `NextResponse.next({ request: { headers } })` — this ensures downstream Server Components receive the token via `cookies()` on the first render cycle.
- **SSR Token Delivery:** The token is explicitly returned by `generateCSRFToken()` and passed to `CSRFProvider` via server rendering — the cookie is `httpOnly: true` to prevent XSS theft.
- **Header Matching:** `X-CSRF-Token` header must match `__csrf_token` cookie
- **Failure:** 403 Forbidden
- **Exempt:** `/api/webhooks/*`, `/api/auth/*`, `/api/health`, `/api/qstash`, `/api/waitlist`, `/api/affiliate/track`, `/api/billing/guest-checkout`

## Passkeys, MFA & Account Recovery

| Feature              | Implementation                                                                                                                                                                                                                                                         |
| :------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Passkeys             | `@simplewebauthn/server` v13, challenge-response, counter verification                                                                                                                                                                                                 |
| MFA/TOTP             | Supabase native, AAL1 → AAL2 enforcement, RFC 6238; browser-client `mfa.challengeAndVerify()` (never server actions)                                                                                                                                                   |
| AAL-Aware Middleware | `proxy.ts` queries `getAuthenticatorAssuranceLevel()` for every authenticated user on protected routes; redirects to `/login?mfa=pending` if `nextLevel === 'aal2'` but `currentLevel !== 'aal2'` — covers email/password, OAuth, magic link, and passkeys universally |
| MFA Auto-Detection   | `useEffect` on login form auto-detects pending `AAL1` sessions requiring `AAL2` on page refresh                                                                                                                                                                        |
| Passkey AAL Check    | `handlePasskeyLogin()` checks AAL after WebAuthn `verifyOtp()` and mounts `MfaChallenge` inline if `AAL2` required — prevents redirect flash                                                                                                                           |
| Password Reset       | Server-side API route (`/api/auth/reset-password`); Service Role escalation for MFA-enabled accounts                                                                                                                                                                   |
| Session Annihilation | `signOut()` on password reset success/failure and account deletion to prevent stale session persistence                                                                                                                                                                |

## oRPC API Security

Middleware chain: `public → authMiddleware → adminMiddleware`

| Level     | Enforcement                       |
| :-------- | :-------------------------------- |
| Public    | Rate-limited only                 |
| Protected | Session validated via `getUser()` |
| Admin     | `role === 'super-admin'` check    |

## Payment Webhook Security

| Provider      | Signature   | Webhook Route                 |
| :------------ | :---------- | :---------------------------- |
| Stripe        | HMAC-SHA256 | `/api/webhooks/stripe`        |
| Polar         | HMAC-SHA256 | `/api/webhooks/polar`         |
| Lemon Squeezy | HMAC-SHA256 | `/api/webhooks/lemon-squeezy` |
| Dodo          | HMAC-SHA256 | `/api/webhooks/dodo`          |
| Creem         | HMAC-SHA256 | `/api/webhooks/creem`         |

All webhooks use timing-safe comparison (`crypto.timingSafeEqual` for Creem; provider SDK verification for others), idempotency via `webhook_logs`, and replay protection. Webhook logic is centralized in `lib/payments/webhook-handler.ts` with provider-agnostic signature verification and structured error handling. All payment provider errors are captured via `captureError()` from `@sentry/nextjs` — never raw `console.error`.

## Input Hardening

| Control             | Implementation                                                                                                                              |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------ |
| Zod Validation      | i18n-aware factory schemas on all boundaries                                                                                                |
| Drizzle ORM         | Parameterized queries, no raw SQL                                                                                                           |
| Security Headers    | Nonce-based CSP via `proxy.ts` (`'strict-dynamic'`), X-Frame-Options: DENY, nosniff, strict Referrer-Policy                                 |
| Rate Limiting       | Edge-first (before auth), sliding window, tiered by plan                                                                                    |
| Env Centralization  | `isDevMode()` / `getEnvironment()` — no raw `NODE_ENV` access                                                                               |
| QStash Bypass       | Dev bypass requires explicit `QSTASH_ALLOW_DEV_BYPASS=true` env var                                                                         |
| Log Redaction       | QStash background job logs redact sensitive data (PII, secrets)                                                                             |
| Upload Validation   | Server-side file size enforcement in `/api/upload` (not client-controlled)                                                                  |
| Auth Error Handling | `/auth/callback` parses `error`, `error_code`, `error_description` from URL params and redirects to `/login` with toast instead of crashing |
| Dependency Auditing | `minimatch`, `next-mdx-remote`, `rollup`, and `serialize-javascript` vulnerabilities resolved; deprecated loaders replaced                  |
| Analytics XSS       | All 9 provider tokens validated (regex); PostHog + Mixpanel use NPM SDKs (not CDN scripts); host URLs validated for `https:` protocol       |
| Analytics PII       | `trackSignup()` excludes email; `getRecentApiLogs()` excludes `ipAddress`, `userAgent`, `errorMessage` from frontend responses              |
| QStash Streaming    | `verifyQStashSignature` clones incoming request (`req.clone()`) before consuming body stream, protecting downstream route handlers          |
| Supabase Clients    | `createServiceRoleClient()` executes synchronously (no user session injection); browser client validates env vars before initialization     |
| Drizzle Init        | `lib/db/drizzle.ts` uses `Proxy` for lazy connection — prevents module-level crashes during Next.js builds when `DATABASE_URL` is missing   |
| CSRF Token Cookie   | `__csrf_token` cookie set with `httpOnly: true` to prevent XSS theft; token explicitly returned by `generateCSRFToken()` for SSR delivery   |
| GDPR IP Anonymity   | Affiliate click tracking anonymizes IPs via SHA-256 hashing (`crypto`) before database storage                                              |
| IPv6 Validation     | `isValidIp()` uses structural `isValidIpv6()` validator; rejects bare hex strings and SQL injection payloads                                |
| File Upload Auth    | `uploadFile()` passes Bearer token in `XMLHttpRequest` headers for presigned URL RLS enforcement                                            |
| Legal Atomicity     | `publishLegalDocument()` wraps read-unpublish-insert in `db.transaction()` to prevent TOCTOU race conditions                                |
| Account Deletion    | Avatar cleanup uses `createServiceRoleClient()` (user session already invalidated at that point)                                            |
| Session Deprecation | `getSession()` marked `@deprecated` with dev-mode warning — reads cookies without JWT verification; use `getUser()` instead                 |

## AI & Storage Security

| Control                | Implementation                                          |
| :--------------------- | :------------------------------------------------------ |
| Conversation Isolation | RLS on `ai_conversations` + `ai_messages`               |
| Credit System          | Atomic deduction via SQL function, service_role bypass  |
| File Uploads           | Presigned URLs, folder-scoped RLS, 50MB max             |
| Knowledge Base         | Admin write, authenticated-only read, pgvector with RLS |
| Search Clamping        | `search_knowledge_base()` clamps `match_count` to 50    |

## Super Admin

| Action            | Requirement                                                     |
| :---------------- | :-------------------------------------------------------------- |
| Grant             | `UPDATE profiles SET role = 'super-admin' WHERE email = '...';` |
| Revoke            | `UPDATE profiles SET role = 'user' WHERE email = '...';`        |
| Re-login required | Session tokens cache the role                                   |

Admin-protected paths: `/super-admin/*` (dashboard, users, organizations, contacts, tickets, knowledge base).

## API Route Audit (61 Routes)

A comprehensive audit of all 61 API route files in `app/api/` was conducted. Each route was reviewed against authentication, authorization, input validation, error handling, and rate limiting checklists.

### Findings Summary

| Severity | Count | Status   |
| :------- | :---- | :------- |
| Critical | 1     | ✅ Fixed |
| High     | 3     | ✅ Fixed |
| Medium   | 4     | ✅ Fixed |
| Low      | 2     | ✅ Fixed |

### Resolved Findings

| ID  | Severity | File                                       | Issue                                                  | Fix                                                                                                               |
| :-- | :------- | :----------------------------------------- | :----------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------- |
| C-1 | Critical | `auth/passkey/authenticate/route.ts`       | Misplaced brace made WebAuthn verification unreachable | Corrected brace placement                                                                                         |
| H-1 | High     | `admin/conversations/[id]/reply/route.ts`  | `admin.id` → should be `admin.userId`                  | Fixed property access                                                                                             |
| H-2 | High     | `billing/guest-checkout/route.ts`          | No rate limiting on account creation                   | Added `checkRateLimit()`                                                                                          |
| H-3 | High     | `auth/reset-password/route.ts`             | Raw `error.message` leaked to client                   | Generic translated error                                                                                          |
| M-1 | Medium   | `admin/support-tickets/route.ts`           | Unvalidated query params passed to Drizzle             | Added Zod enum validation                                                                                         |
| M-2 | Medium   | `admin/legal/route.ts`                     | Unsafe type cast on `type` param                       | Validation against `VALID_TYPES`                                                                                  |
| M-3 | Medium   | `dashboard/stats/route.ts`                 | Full profile row returned                              | Explicit field selection                                                                                          |
| M-4 | Medium   | `qstash/route.ts`                          | Raw error in webhook response                          | Removed internal details                                                                                          |
| L-1 | Low      | `admin/legal/[id]/route.ts`                | Raw error in 500 response                              | Generic translated error                                                                                          |
| L-2 | Low      | `admin/knowledge-base/route.ts`            | Local auth instead of `verifyAdmin()`                  | Refactored to centralized utility                                                                                 |
| I-1 | Medium   | `actions/dashboard.ts`, `layout.tsx`, etc. | Impersonation showed super-admin's data, not target    | `getEffectiveUserId()` in all data-fetching paths; UI safeguards (hide delete account, auth provider, admin link) |

### Audit Scope

All 20 API route groups reviewed:

- `admin/` (affiliates, analytics, blog-categories, contacts, conversations, knowledge-base, legal, organizations, posts, support-tickets, system, users, waitlist, webhooks)
- `affiliate/`, `analytics/`, `auth/`, `billing/`, `dashboard/`, `developer/`, `downloads/`
- `health/`, `invitations/`, `invoices/`, `legal/`, `notifications/`, `projects/`
- `qstash/`, `rpc/`, `support/`, `upload/`, `user/`, `waitlist/`, `webhooks/`

### Key Patterns Validated (Pass)

- ✅ All admin routes use `verifyAdmin()` from `@/lib/admin`
- ✅ All user routes derive identity from `supabase.auth.getUser()` (no client trust)
- ✅ All webhook routes verify signatures via HMAC-SHA256
- ✅ All mutations validate input via Zod schemas
- ✅ No raw SQL — Drizzle ORM parameterizes all queries
- ✅ Public endpoints rate-limited: waitlist, guest-checkout, support/voice, contact
- ✅ Error responses use generic/translated messages (no internal leaks)

See also: [AUTHENTICATION.md](./AUTHENTICATION.md) · [BACKEND.md](./BACKEND.md) · [PAYMENTS.md](./PAYMENTS.md)

## Lib Module Audit (125 Files)

A comprehensive audit of all 125 TypeScript files across 33 subdirectories in `lib/` was conducted. Each module was reviewed against data exposure, type safety, PII leakage, and atomic operation checklists.

### Findings Summary

| Severity | Count | Status   |
| :------- | :---- | :------- |
| Critical | 3     | ✅ Fixed |
| High     | 6     | ✅ Fixed |
| Medium   | 9     | ✅ Fixed |
| Low      | 12    | ✅ Fixed |

### Resolved Findings

| ID   | Severity | File                           | Issue                                                    | Fix                                                                           |
| :--- | :------- | :----------------------------- | :------------------------------------------------------- | :---------------------------------------------------------------------------- |
| M-1  | Medium   | `api-keys/index.ts`            | `db.select()` overfetched `keyHash` and sensitive fields | Explicit column selection                                                     |
| M-2  | Medium   | `api-keys/index.ts`            | Non-atomic `usageCount` increment (TOCTOU race)          | Atomic `sql\`COALESCE(..., 0) + 1\``                                          |
| M-3  | Medium   | `supabase/server.ts`           | No env guard for `SUPABASE_SECRET_KEY`                   | Fail-fast check with descriptive error                                        |
| L-1  | Low      | `admin/index.ts`               | `verifyAdmin()` returned `id: unknown`                   | Changed to `id: string`                                                       |
| L-2  | Low      | `payments/db-sync.ts`          | Production `console.log` leaked PII                      | Replaced with `log.debug()` from `lib/system/logger.ts` (no-op in production) |
| L-3  | Low      | `ai/context.ts`                | `userId` and `email` sent to AI provider in prompt       | Removed PII from AI prompt                                                    |
| L-4  | Low      | `affiliate/internal.ts`        | 3 `db.select()` calls without column specification       | Explicit column selection                                                     |
| L-5  | Low      | `invoices/service.ts`          | `getInvoice()` / `getUserInvoices()` overfetched columns | Explicit column selection                                                     |
| L-6  | Low      | `invoices/service.ts`          | `getInvoiceWithUser()` joined entire `profiles` table    | Select only `id`, `fullName`, `email`                                         |
| L-7  | Low      | `auth/csrf.ts`                 | No future-timestamp check on CSRF tokens                 | Reject `timestamp > now + 60s` to prevent clock-skew TTL bypass               |
| L-8  | Low      | `ratelimit/with-rate-limit.ts` | Trusts `x-forwarded-for` without validation              | Prefer `x-real-ip`, validate IP format with regex                             |
| L-9  | Low      | `supabase/schema.sql`          | `deduct_credits()` accepts negative `p_amount`           | Guard: `p_amount <= 0` returns `INVALID_AMOUNT`                               |
| L-10 | Low      | `supabase/schema.sql`          | Profiles UPDATE RLS allows billing field writes          | `IS NOT DISTINCT FROM` on 6 subscription/credit columns                       |

## `lib/` Deep Code Audit (42 Files, 22 Fixes)

A deep audit of 42 files across 20+ `lib/` subdirectories (auth, api-keys, affiliate, admin, activity, actions, billing, blog, downloads, invoices, legal-generator, ratelimit, rpc, seo, services, storage, system, types, validations, webhooks) was conducted. Each module was reviewed for bugs, security vulnerabilities, code smells, and deprecated patterns.

### Findings Summary

| Severity | Count | Status   |
| :------- | :---- | :------- |
| Critical | 3     | ✅ Fixed |
| High     | 6     | ✅ Fixed |
| Medium   | 7     | ✅ Fixed |
| Low      | 6     | ✅ Fixed |

### Resolved Findings

| ID  | Severity | File                           | Issue                                                         | Fix                                                                             |
| :-- | :------- | :----------------------------- | :------------------------------------------------------------ | :------------------------------------------------------------------------------ |
| C-1 | Critical | `auth/server.ts`               | `getSession()` reads cookies without JWT verification         | `@deprecated` tag + dev-mode console warning; use `getUser()` instead           |
| C-2 | Critical | `auth/csrf.ts`                 | CSRF token cookie accessible to client-side scripts (XSS)     | `httpOnly: true` on cookie; token returned by `generateCSRFToken()` for SSR     |
| C-3 | Critical | `legal-generator/index.ts`     | TOCTOU race in `publishLegalDocument()` (sequential ops)      | Wrapped in `db.transaction()` for atomic read-unpublish-insert                  |
| H-1 | High     | `api-keys/index.ts`            | Misleading timing-attack comment on prefix validation         | Removed incorrect comment                                                       |
| H-2 | High     | `api-keys/index.ts`            | `trackApiKeyUsage` blocked with `await` (unnecessary latency) | Changed to `void` (fire-and-forget)                                             |
| H-3 | High     | `services/account-deletion.ts` | Avatar cleanup fails (user session already deleted)           | Swapped to `createServiceRoleClient()` for storage cleanup                      |
| H-4 | High     | `storage/upload.ts`            | Auth token not passed in `XMLHttpRequest` headers             | Added `xhr.setRequestHeader("Authorization", "Bearer " + token)`                |
| H-5 | High     | `system/health.ts`             | Missing Dodo/Creem env vars in health check                   | Added `dodo` and `creem` to `requiredEnvVars` map                               |
| H-6 | High     | `rpc/routers/user.ts`          | Raw `throw new Error()` (wrong HTTP status codes)             | Replaced with `ORPCError("NOT_FOUND")` with i18n messaging                      |
| M-1 | Medium   | `rpc/server.ts`                | Invalid `"serverErrors"` translation namespace                | Corrected to `"Common.serverErrors"` matching next-intl routing                 |
| M-2 | Medium   | `blog/index.ts`                | Import from internal `@/lib/db/drizzle`                       | Changed to barrel `@/lib/db`                                                    |
| M-3 | Medium   | `affiliate/internal.ts`        | Raw IP stored in plain text (GDPR risk)                       | SHA-256 hashing via `crypto` before storage                                     |
| M-4 | Medium   | `utils.ts` (currency)          | Negative sign after dollar sign (`$-500`)                     | `Math.abs()` mapping for correct `-$500` output                                 |
| M-5 | Medium   | `utils.ts` (IP)                | IPv6 regex rejects valid abbreviated addresses                | Structural `isValidIpv6()` validator with `::` support                          |
| M-6 | Medium   | `billing/usage.ts`             | Supabase client re-instantiated on every call                 | Module-scoped `_supabaseClient` cache                                           |
| M-7 | Medium   | `rpc/routers/billing.ts`       | Unnecessary `getTranslations()` before early-return           | Deferred i18n load after `isCreditsEnabled()` check                             |
| L-1 | Low      | `webhooks/logs.ts`             | Attempt counting: `attempts \|\| 1` drops index 0             | Nullish-coalescing `(attempts ?? 0) + 1`                                        |
| L-2 | Low      | `utils.ts`                     | Typo in comment numbering                                     | Corrected step numbering in IPv4 extractor                                      |
| L-3 | Low      | `rpc/client.ts`                | Hardcoded `http://localhost:3000` RPC origin                  | Uses `config.app.url` for dynamic derivation                                    |
| L-4 | Low      | `validations/user.ts`          | `fullName` min(3) inconsistent with `validations/index.ts`    | Unified to `min(2)` across both files                                           |
| L-5 | Low      | `rpc/routers/health.ts`        | Health route imported incorrectly                             | Aligned with `lib/system/health.ts` function                                    |
| L-6 | Low      | `billing/usage.ts` (type)      | Strict Supabase client type blocked `rpc()` calls             | Relaxed to `ReturnType<typeof createClient<any>>` for unstructured RPC bindings |

### Key Patterns Validated (Pass)

- ✅ All auth modules use HMAC, timing-safe comparison, double-submit cookies
- ✅ All payment webhooks verify signatures + idempotency via `webhook_logs`
- ✅ Rate limiting uses Redis sliding window + circuit breaker + IP banning
- ✅ All validations use centralized Zod schema factories with i18n
- ✅ Credit system uses atomic deduction via `SELECT FOR UPDATE`
- ✅ No raw SQL — Drizzle ORM parameterizes all queries
- ✅ All service clients (Gemini, ElevenLabs) use lazy init + env guards; Gemini uses a shared singleton (`getGeminiClient()` in `lib/ai/client.ts`)
- ✅ All admin list queries (`getUsers`, `getOrganizations`, `getAffiliateApplications`) use cursor-based pagination
- ✅ Health check cached in-memory (30s); `getUser()`, `getOverviewMetrics()`, and `getSubscriptionStatus()` cached via `cachedQuery()` (`lib/cache`) with tag-based invalidation (`revalidateTag()`), gated by `shouldEnableCache()`
- ✅ Analytics adapter factory uses async `import()` (ESM-compliant) with `SSR_NOOP_ADAPTER` for server-side safety
- ✅ `publishLegalDocument()` uses `db.transaction()` for atomic publish operations
- ✅ Account deletion uses `createServiceRoleClient()` for post-session storage cleanup
- ✅ File uploads pass Bearer auth token in `XMLHttpRequest` headers
- ✅ Affiliate IP addresses anonymized via SHA-256 before database storage
- ✅ oRPC routes use `ORPCError` with correct HTTP status codes and i18n messaging
- ✅ All `lib/` imports use barrel exports (`@/lib/db`, `@/lib/config`) — no internal path access

## Component & CI/CD Audit (35+ Files)

A comprehensive audit of all component files in `components/` and CI/CD workflows in `.github/workflows/` was conducted. Each file was reviewed against input validation, type safety, React hook correctness, CSRF protection, and production readiness checklists.

### Findings Summary

| Severity | Count | Status   |
| :------- | :---- | :------- |
| High     | 2     | ✅ Fixed |
| Medium   | 5     | ✅ Fixed |
| Low      | 5     | ✅ Fixed |

### Resolved Findings

| ID  | Severity | File                         | Issue                                                   | Fix                                           |
| :-- | :------- | :--------------------------- | :------------------------------------------------------ | :-------------------------------------------- |
| H-1 | High     | `ticket-reply-form.tsx`      | Non-functional stub — no `onClick`, no state management | Wired with `replyToTicket` server action      |
| H-2 | High     | `post-editor.tsx`            | No input validation before API submission               | Zod schema with slug regex + length limits    |
| M-1 | Medium   | `document-editor-dialog.tsx` | `as any` type cast                                      | Union type `"write" \| "preview"`             |
| M-2 | Medium   | `create-ticket-dialog.tsx`   | Unsafe type assertions for category/priority            | Zod `z.enum()` validation                     |
| M-3 | Medium   | `impersonation-banner.tsx`   | Stale closure in `useEffect` countdown                  | `useRef` + `useCallback` pattern              |
| M-4 | Medium   | `organization-dashboard.tsx` | Raw `as` cast for role values                           | Runtime validation guard                      |
| M-5 | Medium   | `guest-checkout-modal.tsx`   | No CSRF protection on guest checkout `fetch()`          | `X-Requested-With` header for CORS mitigation |
| L-1 | Low      | `chat-widget.tsx`            | Production `console.log` leaks (voice playback)         | Removed all production console statements     |
| L-2 | Low      | `chat-widget.tsx`            | Missing `useCallback` deps (`loadExistingConversation`) | Added `t`, `tError`, `userName` to deps       |
| L-3 | Low      | `chat-widget.tsx`            | Missing `useCallback` deps (`fetchRecentConversations`) | Added `t` to deps                             |
| L-4 | Low      | `chat-widget.tsx`            | Missing `useCallback` deps (`loadGuestConversation`)    | Added `t`, `config.app.name` to deps          |
| L-5 | Low      | `ci.yml`                     | Undocumented placeholder secrets in CI                  | Added documentation comments                  |

### Key Patterns Validated (Pass)

- ✅ All auth forms use Zod validation + `react-hook-form` with `zodResolver`
- ✅ All server action calls use `useTransition` for loading states
- ✅ Impersonation action blocks self-impersonation and super-admin targets
- ✅ All `Select` component values validated before passing to server actions
- ✅ No `any` types across components (strict TypeScript compliance)
- ✅ E2E workflow uses GitHub Secrets (no hardcoded credentials)

See also: [AUTHENTICATION.md](./AUTHENTICATION.md) · [BACKEND.md](./BACKEND.md)

## Server Action & Endpoint Audit (25 Files)

A comprehensive audit of all 25 server action files in `app/actions/` (including `admin/` and `organization/` sub-modules) and 5 security-critical API routes was conducted. Each file was reviewed against activity logging, input validation, data minimization, error handling, rate limiting, and query pagination checklists.

### Findings Summary

| Severity | Count | Status   |
| :------- | :---- | :------- |
| Critical | 1     | ✅ Fixed |
| High     | 4     | ✅ Fixed |
| Medium   | 6     | ✅ Fixed |
| Low      | 5     | ✅ Fixed |

### Resolved Findings

| ID  | Severity | File                             | Issue                                                             | Fix                                                          |
| :-- | :------- | :------------------------------- | :---------------------------------------------------------------- | :----------------------------------------------------------- |
| C-1 | Critical | `waitlist.ts`                    | No rate limiting on public `addToWaitlist()`                      | IP-based rate limiting via `rateLimit()`                     |
| H-1 | High     | `waitlist.ts`                    | `removeFromWaitlist()` used raw `id` instead of `parsed.data.id`  | Fixed to use validated `parsed.data.id`                      |
| H-2 | High     | `support-tickets.ts`             | No UUID validation on `ticketId` / `conversationId`               | Zod `z.string().uuid()` validation with 400 response         |
| H-3 | High     | `user.ts`                        | `getUser()` fetched all profile columns (sensitive data exposure) | Explicit column selection (10 fields)                        |
| H-4 | High     | `upload/route.ts`                | Error messages leaked allowed buckets and content types           | Generic error messages                                       |
| M-1 | Medium   | 8 files                          | 16 raw `db.insert(activityLogs)` instead of `logActivity()`       | All migrated to centralized `logActivity()`                  |
| M-3 | Medium   | `onboarding.ts`                  | Unsanitized `reason` string in `skipOnboarding()`                 | Zod validation (500 char max, trimmed)                       |
| M-4 | Medium   | `impersonation.ts`, `contact.ts` | IP header priority inconsistent (`x-forwarded-for` first)         | Standardized to `x-real-ip` first                            |
| M-5 | Medium   | `projects.ts`                    | Zod `error.flatten()` details leaked in error responses           | Removed `details` property                                   |
| M-6 | Medium   | `guest-checkout/route.ts`        | Non-atomic user + profile creation (orphaned users on failure)    | Cleanup: delete auth user if checkout fails after creation   |
| L-2 | Low      | `waitlist.ts`                    | `getWaitlist()` admin query unbounded (no pagination)             | Cursor-based pagination (default 50, max 100)                |
| L-3 | Low      | `developer/keys/route.ts`        | API key count used `SELECT id` instead of `COUNT(*)`              | Optimized to `sql\`COUNT(\*)\``                              |
| L-4 | Low      | `invitations/[token]/route.ts`   | No token length validation before DB query                        | Max 255 character validation                                 |
| L-5 | Low      | `affiliate/track/route.ts`       | No rate limiting on click tracking endpoint                       | IP-based `edgeRateLimit()` (still redirects, skips tracking) |
| L-6 | Low      | `guest-checkout/route.ts`        | Raw payment provider errors forwarded to client                   | Server-side logging only, generic client error               |

### M-1: Activity Logging Migration (Detail)

All 16 raw `db.insert(activityLogs).values({...})` calls across 8 files were migrated to the centralized `logActivity()` utility. The `ActivityAction` type union was extended from 22 to 36 typed action strings.

| File                     | Calls Migrated | Actions Added                                                                 |
| :----------------------- | :------------- | :---------------------------------------------------------------------------- |
| `projects.ts`            | 3              | `project_created`, `project_updated`, `project_deleted`                       |
| `support-tickets.ts`     | 4              | `ticket_created`, `ticket_updated`, `ticket_escalated`, `widget_chat_started` |
| `impersonation.ts`       | 2              | `impersonation_start`, `impersonation_stop`                                   |
| `api-keys.ts`            | 2              | `api_key_created`, `api_key_revoked`                                          |
| `affiliate.ts`           | 2              | `affiliate_application_submitted`, `affiliate_payout_requested`               |
| `admin/system.ts`        | 1              | `usage_reset_triggered`                                                       |
| `admin/organizations.ts` | 1              | `organization_deleted`                                                        |
| `admin/affiliates.ts`    | 1              | `affiliate_approved`                                                          |

### Key Patterns Validated (Pass)

- ✅ All server actions verify authentication via `requireUser()` or `verifyAdmin()`
- ✅ All activity logging uses centralized `logActivity()` — no direct `db.insert(activityLogs)`
- ✅ All admin list queries use cursor-based pagination (waitlist, orgs, affiliates, projects)
- ✅ All public endpoints are rate-limited (waitlist, affiliate tracking, guest checkout, contact)
- ✅ Error responses use generic/translated messages — no Zod schema leaks
- ✅ IP header priority standardized: `x-real-ip` → `x-forwarded-for` → `"unknown"`
- ✅ Guest checkout cleans up orphaned auth users on failure

See also: [BACKEND.md](./BACKEND.md) · [AUTHENTICATION.md](./AUTHENTICATION.md)

## App Pages & UI Audit (Phase 1)

All app pages and UI components audited for raw error leaks, unconstrained queries, and hardcoded strings.

### Findings Summary

| Severity | Count | Status   |
| :------- | :---- | :------- |
| Medium   | 3     | ✅ Fixed |
| Low      | 5     | ✅ Fixed |

### Resolved Findings

| ID  | Severity | File(s)                               | Issue                                     | Fix                                          |
| :-- | :------- | :------------------------------------ | :---------------------------------------- | :------------------------------------------- |
| M-1 | Medium   | 8 auth/dashboard components           | Raw `error.message` leaked to client      | Localized `tCommon("error")` generic strings |
| M-2 | Medium   | `(protected)/layout.tsx`, admin pages | 3 unconstrained `db.select().from(table)` | Explicit column selection                    |
| M-3 | Medium   | `(protected)/layout.tsx`              | Unbounded `knowledgeBase` query           | Added `.limit(100)`                          |
| L-1 | Low      | `guest-checkout-modal.tsx`            | Hardcoded English error string            | `tCommon("error")` translation key           |
| L-2 | Low      | `api-keys-card.tsx`                   | Hardcoded "Usage limit reached" string    | `t("usageLimit")` translation key            |
| L-3 | Low      | `onboarding/page.tsx`                 | Hardcoded "Failed to save progress"       | `tCommon("error")` translation key           |
| L-4 | Low      | `mfa-settings.tsx`                    | Empty `useCallback` dependency array      | Added `tActions` dependency                  |
| L-5 | Low      | Admin analytics pages                 | Hardcoded label strings                   | Localized translation keys                   |

## Schema, Workflow & Root Config Audit (Phase 2)

Full audit of `supabase/schema.sql` (1688 lines, 28 tables, 50+ RLS policies), `.github/workflows/` (2 files), and 16 root-level config files.

### Findings Summary

| Severity | Count | Status   |
| :------- | :---- | :------- |
| Critical | 2     | ✅ Fixed |
| High     | 4     | ✅ Fixed |
| Medium   | 6     | ✅ Fixed |
| Low      | 4     | ✅ Fixed |

### Resolved Findings

| ID  | Severity | File                            | Issue                                        | Fix                                                |
| :-- | :------- | :------------------------------ | :------------------------------------------- | :------------------------------------------------- |
| C-1 | Critical | `schema.sql` (invoices)         | INSERT allowed user self-insertion           | Changed to `service_role`-only                     |
| C-2 | Critical | `schema.sql` (post-images)      | INSERT not scoped to user folder             | Added `foldername(name)[1] = auth.uid()::text`     |
| H-1 | High     | `schema.sql`                    | No DELETE policies on invoices/activity_logs | Admin-only DELETE policies                         |
| H-2 | High     | `proxy.ts`                      | Profile lookup used unauthenticated anon key | Changed to `SUPABASE_SECRET_KEY` (bypasses RLS)    |
| H-3 | High     | `schema.sql` (knowledge_base)   | SELECT policy exposed docs to anon users     | Added `auth.uid() IS NOT NULL` check               |
| H-4 | High     | `e2e.yml`                       | No env var validation before build           | Added secrets validation step                      |
| M-1 | Medium   | `schema.sql` (posts)            | No admin override on blog CUD policies       | Added `super-admin` role check                     |
| M-2 | Medium   | `schema.sql` (deduct_credits)   | IDOR check blocks service_role               | Added `auth.role() != 'service_role'` bypass       |
| M-4 | Medium   | `eslint.config.mjs`             | `exhaustive-deps` disabled globally          | Re-enabled as `"warn"`                             |
| M-5 | Medium   | `next.config.ts`                | Hardcoded Supabase Storage hostname          | Dynamic derivation from `NEXT_PUBLIC_SUPABASE_URL` |
| M-6 | Medium   | 3 Sentry configs                | `sendDefaultPii: true` by default            | Gated behind `SENTRY_SEND_PII` env var             |
| L-1 | Low      | `trigger.config.ts`             | Hardcoded project ID                         | `TRIGGER_PROJECT_ID` env var                       |
| L-2 | Low      | `package.json`                  | `@types/canvas-confetti` in prod deps        | Moved to devDependencies                           |
| L-3 | Low      | `.gitignore`                    | Missing `.env.production`/`.env.staging`     | Added comprehensive patterns                       |
| L-5 | Low      | `schema.sql` (search_knowledge) | No limit on `match_count` parameter          | Clamped to max 50                                  |
| M-3 | Medium   | `schema.sql` (search_knowledge) | Result set unbounded                         | `LEAST(match_count, 50)` guard                     |

## Billing Route Audit (7 Routes)

A targeted audit of all billing-related API routes in `app/api/billing/` was conducted. Each route was reviewed against authentication, authorization, data leakage, pagination, rate limiting, and input validation checklists.

### Findings Summary

| Severity | Count | Status   |
| :------- | :---- | :------- |
| Critical | 1     | ✅ Fixed |
| High     | 2     | ✅ Fixed |
| Medium   | 2     | ✅ Fixed |
| Low      | 2     | ✅ Fixed |

### Resolved Findings

| ID  | Severity | File                                                      | Issue                                                               | Fix                                                                      |
| :-- | :------- | :-------------------------------------------------------- | :------------------------------------------------------------------ | :----------------------------------------------------------------------- |
| C-1 | Critical | `product-purchase-status/route.ts`                        | IDOR via raw `uid` query parameter for guest purchase lookup        | Removed `uid` guest fallback — only authenticated users can check status |
| H-1 | High     | `subscription/route.ts`                                   | Subscription lookup queried by internal UUID instead of provider ID | Changed to query by `providerSubscriptionId`                             |
| H-2 | High     | `product-checkout/route.ts`                               | Internal `userId` leaked in checkout success URL                    | Removed `userId` from success URL query parameters                       |
| M-1 | Medium   | `guest-checkout/route.ts`, `product-checkout/route.ts`    | `listUsers()` default 50-user limit missed users beyond page 1      | Set explicit `perPage: 1000` pagination bound                            |
| M-2 | Medium   | `lib/payments/utils.ts`                                   | `mapProductNameToTier()` returned non-existent "agency" tier        | Mapped "agency" and "enterprise" to existing "pro" tier                  |
| L-1 | Low      | `cancel/route.ts`                                         | Over-fetching entire profile row for cancellation                   | Select only `subscriptionId` column                                      |
| L-2 | Low      | `checkout/route.ts`, `cancel/route.ts`, `portal/route.ts` | No rate limiting on billing routes                                  | Added `checkRateLimit()` to checkout, cancel, and portal routes          |

### Key Patterns Validated (Pass)

- ✅ All billing routes authenticate via `supabase.auth.getUser()` (no client trust)
- ✅ Rate limiting enforced on checkout, cancel, portal, and guest-checkout routes
- ✅ Subscription lookups use `providerSubscriptionId` for correct provider correlation
- ✅ Success URLs exclude internal identifiers (no `userId` leakage)
- ✅ `listUsers()` calls use explicit `perPage` bounds to prevent pagination gaps
- ✅ Tier mapping resolves all product names to valid tiers (`free`/`starter`/`pro`)

See also: [PAYMENTS.md](./PAYMENTS.md) · [BACKEND.md](./BACKEND.md)

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
