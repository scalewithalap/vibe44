---
description: Security audit checklist for code review
---

# Security Audit Workflow

## 1. Authentication Checks

### Server Actions

Every server action must verify authentication using centralized utilities:

```typescript
// Standard user auth — use requireUser() (throws if unauthed)
import { requireUser } from "@/lib/auth/server";
const user = await requireUser();

// Admin auth — use verifyAdmin() (returns null if not admin)
import { verifyAdmin } from "@/lib/admin";
const admin = await verifyAdmin();
if (!admin) return { success: false, error: "Unauthorized" };
```

> ⚠️ **NEVER** use inline `createClient()` + `getUser()` in server actions. Always use `requireUser()` or `getUser()` from `@/lib/auth/server`.

### API Routes

```typescript
const supabase = await createClient();
const {
  data: { user },
  error,
} = await supabase.auth.getUser();

if (error || !user) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
```

## 2. Authorization Checks

Verify user owns the resource:

```typescript
const [record] = await db
  .select()
  .from(table)
  .where(
    and(
      eq(table.id, resourceId),
      eq(table.userId, user.id), // Critical ownership check
    ),
  );

if (!record) {
  return { success: false, error: "Not found" };
}
```

## 3. Input Validation

All user input must be validated with Zod:

```typescript
const schema = z.object({
  email: z.email(),
  amount: z.number().positive().max(10000),
  content: z.string().min(1).max(5000),
});

const parsed = schema.safeParse(input);
if (!parsed.success) {
  return { success: false, error: parsed.error.flatten() };
}
```

## 4. SQL Injection Prevention

Use Drizzle ORM (parameterized queries):

```typescript
// ✅ Safe - Drizzle handles parameterization
await db.select().from(users).where(eq(users.email, userInput));

// ❌ Dangerous - Never do this
await db.execute(`SELECT * FROM users WHERE email = '${userInput}'`);
```

## 5. XSS Prevention

React automatically escapes output. Be careful with:

```typescript
// ❌ Dangerous
<div dangerouslySetInnerHTML={{ __html: userContent }} />

// ✅ Safe - use sanitization library if HTML needed
import DOMPurify from "dompurify";
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userContent) }} />
```

## 6. RLS Policy Audit

Check all tables in `supabase/schema.sql`:

- [ ] RLS enabled on every user-facing table
- [ ] SELECT policy uses `auth.uid()` check
- [ ] INSERT policy uses `WITH CHECK`
- [ ] UPDATE/DELETE policies verify ownership
- [ ] No policies bypass auth for authenticated role

## 7. Webhook Security

```typescript
// Centralized handler passes full HTTP headers to providers
// Providers like Polar/Dodo need: webhook-id, webhook-timestamp, webhook-signature
const headersRecord: Record<string, string> = {};
request.headers.forEach((value, key) => {
  headersRecord[key] = value;
});

const result = await provider.handleWebhook(payload, headersRecord);
if (!result.success) {
  return NextResponse.json({ error: "Webhook error" }, { status: 400 });
}
```

**Idempotency — Entity-ID-Only Keys:**

```typescript
// ✅ Correct — entity ID only (deduplicates order.created + order.paid)
const eventId = entity.id;

// ❌ Wrong — event type prefix causes duplicate processing
const eventId = `${eventType}_${entity.id}`;
```

## 8. Rate Limiting

Public endpoints need rate limiting:

```typescript
import { rateLimit, applyCircuitBreaker } from "@/lib/ratelimit";

const ip = request.headers.get("x-forwarded-for") || "unknown";

if (await applyCircuitBreaker(ip)) {
  return NextResponse.json({ error: "Blocked" }, { status: 429 });
}

const { success } = await rateLimit(ip);
if (!success) {
  return NextResponse.json({ error: "Rate limited" }, { status: 429 });
}
```

## 9. Environment Variables

- [ ] No secrets in client-side code (only `NEXT_PUBLIC_*`)
- [ ] Sensitive keys in `.env.local` only
- [ ] Production secrets in deployment platform
- [ ] No `unsafe-eval` in Content-Security-Policy (CSP is nonce-based in `proxy.ts` with `'strict-dynamic'`)
- [ ] Background job logs redact sensitive data (PII, secrets, tokens)
- [ ] File uploads enforce server-side size limits (not client-controlled)

## 10. Security Headers

Verify in `proxy.ts` (nonce-based CSP is generated dynamically per request):

```typescript
// CSP is generated in proxy.ts middleware with a per-request nonce
// Verify the following directives are present:
// script-src: 'nonce-${nonce}' 'strict-dynamic'
// style-src: 'unsafe-inline' (required by Recharts/next-themes)
// Other headers set in next.config.ts:
headers: [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];
```

## 11. Analytics Data Privacy

Verify analytics events don't leak sensitive data:

```typescript
// ❌ NEVER track PII or sensitive data
trackEvent("user_action", { password: "...", token: "..." });

// ✅ Track only identifiers and non-sensitive context
trackEvent("user_action", { feature: "billing", action: "upgrade" });
```

- [ ] No PII (email, phone, address) in `trackEvent()` params — `trackSignup()` excludes email
- [ ] No auth tokens or API keys in event data
- [ ] `EventParams` type enforces `string | number | boolean` only
- [ ] Analytics provider tokens validated (regex) before initialization — prevents script injection
- [ ] PostHog and Mixpanel use NPM SDKs (`posthog-js`, `mixpanel-browser`) — not CDN scripts
- [ ] Host URLs (PostHog, Umami) validated for `https:` protocol before DOM injection
- [ ] `SSR_NOOP_ADAPTER` prevents analytics from instantiating on server (no mutable state leakage)
- [ ] `getRecentApiLogs()` excludes `ipAddress`, `userAgent`, `errorMessage` from frontend responses

## 12. Error Response Sanitization

Never return raw `error.message` to clients. Internal error details (DB errors, rate limit info, stack traces) must not leak:

```typescript
// ❌ Dangerous — leaks internal details
return NextResponse.json({ error: error.message }, { status: 500 });

// ✅ Safe — generic translated error
const t = await getTranslations("Common");
return NextResponse.json({ error: t("serverError") }, { status: 500 });
```

## 13. Query Parameter Validation

All query parameters passed to Drizzle `eq()` must be validated:

```typescript
// ❌ Dangerous — unvalidated string passed to Drizzle
const status = searchParams.get("status");
if (status) conditions.push(eq(tickets.status, status));

// ✅ Safe — Zod enum validation first
const statusSchema = z
  .enum(["open", "in_progress", "resolved", "closed"])
  .optional();
const parsed = statusSchema.safeParse(searchParams.get("status"));
if (!parsed.success)
  return NextResponse.json({ error: "Invalid status" }, { status: 400 });
```

## Audit Checklist

- [ ] All server actions check authentication
- [ ] All mutations verify resource ownership
- [ ] All inputs validated with Zod
- [ ] No raw SQL queries (Drizzle parameterizes automatically)
- [ ] RLS policies on all user-facing tables
- [ ] Webhook signatures verified (full header passthrough via `Record<string, string>`)
- [ ] Webhook idempotency uses entity-ID-only keys (no event type prefix)
- [ ] `createInvoice()` includes `providerInvoiceId` for all payment events
- [ ] Rate limiting on public endpoints
- [ ] No secrets in client code (only `NEXT_PUBLIC_*`)
- [ ] Nonce-based CSP configured in `proxy.ts` (no `unsafe-eval` in production)
- [ ] Analytics events don't contain PII or secrets
- [ ] Background job logs redact sensitive data
- [ ] File uploads enforce server-side size validation
- [ ] Error responses use generic/translated messages — never expose raw `error.message`
- [ ] Toggleable features use `is[Feature]Enabled()` helpers from `lib/config/app.ts`
- [ ] Features with per-plan quotas enforce `getPricingTier().limits.*` before creation
- [ ] Expensive reads use `cachedQuery()` from `lib/cache` — never raw `unstable_cache()` inline
- [ ] Mutation actions call `revalidateTag()` to invalidate related caches
- [ ] Rate limit logic uses `shouldEnforceRateLimit()` from `lib/config/environment.ts`
- [ ] Query parameters validated (Zod enum) before passing to Drizzle ORM
- [ ] Database queries select only required columns — never `select()` without explicit fields
- [ ] Admin API routes use centralized `verifyAdmin()` — no local auth functions
- [ ] Service-role clients have env guards (fail-fast if key missing); `createServiceRoleClient()` is synchronous
- [ ] Counter updates use atomic SQL expressions (no read-increment-write)
- [ ] AI prompts exclude PII (no `userId`/`email` sent to third-party providers)
- [ ] Webhook HMAC verification uses `crypto.timingSafeEqual` (Creem) or provider SDK verification
- [ ] All payment provider errors captured via `captureError()` from `@sentry/nextjs` — never raw `console.error`
- [ ] QStash `verifyQStashSignature` clones request before consuming body stream (`req.clone()`)
- [ ] `lib/db/drizzle.ts` uses `Proxy` for lazy init (safe during Next.js builds without `DATABASE_URL`)
- [ ] Browser Supabase client validates `NEXT_PUBLIC_SUPABASE_URL` and `PUBLISHABLE_KEY` before creation
- [ ] Component `useCallback`/`useMemo` dependency arrays include all referenced closures
- [ ] No `as any` type casts in components — use union types or runtime guards
- [ ] Client-side `fetch()` to mutating endpoints includes CSRF headers (`X-Requested-With` or token)
- [ ] CSRF token is available on first render after login (middleware clones request headers and appends CSRF cookie to `Headers.cookie` before `NextResponse.next({ request: { headers } })`); `__csrf_token` cookie set with `httpOnly: true` to prevent XSS theft; token explicitly returned by `generateCSRFToken()` for SSR delivery
- [ ] AAL-aware routing: `proxy.ts` blocks `/dashboard` for users requiring `AAL2` with only `AAL1`
- [ ] MFA status checks and TOTP verification execute on the browser Supabase client — never via server actions
- [ ] Password reset uses server-side `/api/auth/reset-password` API route with Service Role escalation for MFA-enabled accounts
- [ ] Recovery sessions are destroyed via `signOut()` on password reset success AND failure paths
- [ ] Form components use Zod + `react-hook-form` for validation (no manual string checks)
- [ ] `useEffect` intervals/subscriptions use `useRef` for callback stability (no stale closures)
- [ ] No production `console.log` in component files (gate behind `isDevMode()` or remove)
- [ ] Server-side logging uses `log.debug()` / `log.warn()` from `lib/system/logger.ts`
- [ ] Admin/user list queries use cursor or offset pagination — no unbounded `SELECT`
- [ ] API route `request.json()` calls use explicit try/catch with 400 response — never `.catch(() => ({}))`
- [ ] Activity logging uses centralized `logActivity()` from `lib/activity`
- [ ] Guest checkout cleans up orphaned auth users if checkout session creation fails
- [ ] All unsanitized string inputs are validated via Zod with `max()` and `.trim()` constraints
- [ ] Sentry `sendDefaultPii` is gated behind `SENTRY_SEND_PII` env var (defaults to `false` for GDPR)
- [ ] `eslint.config.mjs` has `react-hooks/exhaustive-deps` set to `"warn"` (not `"off"`)
- [ ] E2E workflow (`e2e.yml`) validates required env vars before `npm run build`
- [ ] Test files use `vi.stubEnv()` for env vars — never direct `process.env` mutation
- [ ] Auth callback route (`/auth/callback`) gracefully handles error query params (`error`, `error_code`, `error_description`) and redirects to `/login` with toast messages
- [ ] `AvatarImage` receives `undefined` (not empty string) when no URL is available — prevents React empty-`src` warnings
- [ ] `getSession()` is `@deprecated` with dev-mode console warning — use `getUser()` for JWT-verified sessions
- [ ] Affiliate click tracking anonymizes IPs via SHA-256 hashing before database storage (GDPR compliance)
- [ ] `publishLegalDocument()` uses `db.transaction()` for atomic read-unpublish-insert (no TOCTOU races)
- [ ] File uploads pass Bearer auth token in `XMLHttpRequest` headers for RLS enforcement
- [ ] Account deletion avatar cleanup uses `createServiceRoleClient()` (user session already invalidated)
- [ ] oRPC routes use `ORPCError` with correct HTTP status codes — no raw `throw new Error()`
- [ ] oRPC translation namespace uses `Common.serverErrors` (not bare `serverErrors`)
- [ ] `lib/rpc/client.ts` derives RPC origin from `config.app.url` (not hardcoded `localhost:3000`)
- [ ] `lib/billing/usage.ts` caches Service Role client at module scope (no per-call instantiation)
- [ ] Webhook retry attempt counting uses `(attempts ?? 0) + 1` (not `attempts || 1`)
- [ ] `fullName` validation minimum is `min(2)` across both `validations/user.ts` and `validations/index.ts`
- [ ] `trackApiKeyUsage()` runs as `void` (fire-and-forget) — no `await`
- [ ] Health check includes Dodo and Creem env var mappings in `requiredEnvVars`
- [ ] IPv6 validation uses structural `isValidIpv6()` — not regex-only

> 📖 **Deep Dive:** [SECURITY_AUDIT.md](../../docs/SECURITY_AUDIT.md) · [PAYMENT_ARCHITECTURE_AUDIT.md](../../docs/PAYMENT_ARCHITECTURE_AUDIT.md)
