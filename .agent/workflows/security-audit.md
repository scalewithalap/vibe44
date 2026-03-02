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

### Authentication & Authorization

- [ ] All server actions / API routes verify auth (`requireUser()` or `verifyAdmin()`)
- [ ] All mutations verify resource ownership (RLS + application-level checks)
- [ ] Use `getUser()` for JWT-verified sessions — never `getSession()` (deprecated, cookie-only)
- [ ] MFA/TOTP verification runs on browser Supabase client — never via server actions
- [ ] CSRF token cookie is `httpOnly: true`; token delivered via SSR `generateCSRFToken()`
- [ ] AAL-aware middleware blocks `/dashboard` for users with `AAL1` when `AAL2` required
- [ ] MFA enforcement applies universally across all auth vectors (OAuth, magic link, passkeys) — not just email/password
- [ ] Passkey login checks AAL after `verifyOtp()` and mounts `MfaChallenge` inline before routing to `/dashboard`
- [ ] Feature toggle route guards redirect disabled modules (affiliates, tickets, docs, API) via server-side `redirect()` or client-side `useEffect`
- [ ] Recovery sessions destroyed via `signOut()` on both success and failure paths

### Input Validation & Data Exposure

- [ ] All inputs validated with Zod — query params use `z.enum()` before Drizzle `eq()`
- [ ] Error responses use generic/translated messages — never expose raw `error.message`
- [ ] Database queries select only required columns — never bare `.select()`
- [ ] AI prompts exclude PII (`userId`, `email`) — display name and tier only
- [ ] No secrets in client code (only `NEXT_PUBLIC_*`)
- [ ] No `as any` type casts — use union types or runtime guards

### Webhooks & Payments

- [ ] Webhook signatures verified via `timingSafeEqual` (Creem) or provider SDK
- [ ] Idempotency uses entity-ID-only keys (no event type prefix)
- [ ] Payment errors captured via `captureError()` — never `console.error`
- [ ] Multi-step creation flows clean up orphaned resources on failure

### Infrastructure & Performance

- [ ] RLS policies on all user-facing tables; `service_role` bypass where needed
- [ ] Rate limiting on all public endpoints; tier-based limits on authenticated routes
- [ ] Nonce-based CSP in `proxy.ts` — no `unsafe-eval` in production
- [ ] Counter updates use atomic SQL (`COALESCE + 1`) — no read-increment-write
- [ ] Multi-step DB mutations wrapped in `db.transaction()` to prevent TOCTOU races
- [ ] Admin/user list queries use cursor or offset pagination — no unbounded `SELECT`
- [ ] File uploads enforce server-side size validation and pass Bearer auth in XHR headers
- [ ] `createServiceRoleClient()` is synchronous with env guard — never inject user sessions

### GDPR & Privacy

- [ ] Analytics events exclude PII; `trackSignup()` excludes email
- [ ] Affiliate click tracking anonymizes IPs via SHA-256 before storage
- [ ] Sentry `sendDefaultPii` gated behind `SENTRY_SEND_PII` env var (defaults `false`)
- [ ] Background job logs redact sensitive data; no production `console.log`

> 📖 **Deep Dive:** [SECURITY_AUDIT.md](../../docs/SECURITY_AUDIT.md) · [PAYMENT_ARCHITECTURE_AUDIT.md](../../docs/PAYMENT_ARCHITECTURE_AUDIT.md)
