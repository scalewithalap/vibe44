---
name: security-audit
description: Use when auditing authentication, authorization, validation, RLS, webhooks, secrets, provider isolation, rate limits, CSP, SSRF, or OWASP compliance.
argument-hint: "[scope]"
---

# Security Audit

## Repository Baseline

- Current schema baseline: 32 RLS-protected tables.
- Current unit test baseline: 835+ test definitions.

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

> 📖 **Reference:** [docs/security/SECURITY_AUDIT.md](../../docs/security/SECURITY_AUDIT.md) · [docs/security/THREAT_MODEL.md](../../docs/security/THREAT_MODEL.md) · [docs/security/SUPPLY_CHAIN_SECURITY.md](../../docs/security/SUPPLY_CHAIN_SECURITY.md)

## 1. Authentication

### Server Actions

```typescript
// Standard auth — use requireUser() (throws if unauthed)
import { requireUser } from "@/lib/auth/server";
const user = await requireUser();

// Admin auth — use verifyAdmin() (returns null if not admin)
import { verifyAdmin } from "@/lib/admin";
const admin = await verifyAdmin();
if (!admin) return { success: false, error: "Unauthorized" };
```

> ⚠️ NEVER use inline `createClient()` + `getUser()`. ALWAYS use `requireUser()` or `getUser()` from `@/lib/auth/server`.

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

## 2. Authorization

Verify resource ownership:

```typescript
const [record] = await db
  .select({ id: table.id, userId: table.userId })
  .from(table)
  .where(and(eq(table.id, resourceId), eq(table.userId, user.id)));

if (!record) return { success: false, error: "Not found" };
```

## 3. Input Validation

ALL user input validated with Zod:

```typescript
const schema = z.object({
  email: z.email(),
  amount: z.number().positive().max(10000),
  content: z.string().min(1).max(5000),
});

const parsed = schema.safeParse(input);
// ❌ NEVER return parsed.error.flatten() directly to the client
// ✅ Return a generic error message
if (!parsed.success) return { success: false, error: "Invalid input payload" };
```

## 4. SQL Injection Prevention

```typescript
// ✅ Safe — Drizzle parameterizes and the projection is explicit
await db
  .select({ id: users.id, email: users.email })
  .from(users)
  .where(eq(users.email, userInput));

// ❌ NEVER do this
await db.execute(`SELECT * FROM users WHERE email = '${userInput}'`);
```

## 5. XSS Prevention

```typescript
// ❌ Dangerous
<div dangerouslySetInnerHTML={{ __html: userContent }} />

// ✅ Sanitize if HTML is required
import DOMPurify from "dompurify";
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userContent) }} />
```

## 6. RLS Policies

- [ ] RLS enabled on every user-facing table
- [ ] SELECT uses cached `(select auth.uid())` ownership checks
- [ ] INSERT uses `WITH CHECK`
- [ ] UPDATE/DELETE verify ownership
- [ ] No policies bypass auth for authenticated role

## 7. Webhook Security

```typescript
const headersRecord: Record<string, string> = {};
request.headers.forEach((value, key) => {
  headersRecord[key] = value;
});
const result = await provider.handleWebhook(payload, headersRecord);
```

Durable event idempotency:

```typescript
// ✅ provider durable event ID
const eventId = event.id;

// ❌ Event type prefix or timestamp fallback causes duplicate processing
const eventId = `${eventType}_${entity.id}`;
```

Retry-safe webhook claim:

```typescript
const logId = await logWebhookEventStart({
  provider,
  eventId,
  eventType,
  payload,
});

if (!logId) {
  return { success: true, skipped: true };
}
```

- `success` rows skip permanently
- active `processing` rows under 5 minutes skip
- `failed` and stale `processing` rows retry with `attempts + 1`
- Providers must supply durable event IDs; reject missing required IDs instead of generating timestamp fallbacks
- Subscription and purchase sync must enforce provider-resource uniqueness on `(provider, provider_subscription_id)` and `(provider, provider_payment_id)`

Guest checkouts MUST use O(1) indexed database queries against the `profiles` table to resolve identities by email.

QStash Triple-Guard constraints:

- `QSTASH_ALLOW_DEV_BYPASS` MUST be strictly prohibited in production environments.
- Background tasks MUST enforce cryptographic signature verification for all production ingress.

## 8. Rate Limiting

```typescript
import { rateLimit, applyCircuitBreaker } from "@/lib/ratelimit";
import { getClientIp } from "@/lib/utils";

const ip = getClientIp(request) || "unknown";
if (await applyCircuitBreaker(ip))
  return NextResponse.json({ error: "Blocked" }, { status: 429 });
const { success } = await rateLimit(ip);
if (!success)
  return NextResponse.json({ error: "Rate limited" }, { status: 429 });
```

**Degradation strategy:**

- [ ] `rateLimit()` (tier-based) fails open when Redis unavailable (availability over strictness)
- [ ] `edgeRateLimit()` (middleware) fails closed in production when Redis is missing or unavailable (security-critical path)
- [ ] Authenticated health reports Redis unhealthy when production rate limiting is not configured
- [ ] Public `/api/health` exposes no dependency names or missing env vars

## 9. Environment Variables

- [ ] No secrets in client code (only `NEXT_PUBLIC_*`)
- [ ] Sensitive keys in `.env.local` only
- [ ] Production secrets in deployment platform
- [ ] No `unsafe-eval` in CSP (nonce-based in `proxy.ts`)
- [ ] CSRF tokens enforce HMAC/user binding and 1-hour TTL expiry (prevents replay attacks)
- [ ] CSRF secret fallback removed — enforce environment variables strictly
- [ ] Background job logs redact PII
- [ ] File uploads enforce server-side size limits

## 10. Payment Redirects

- [ ] Checkout success/cancel URLs are built with `buildSameOriginUrl()`
- [ ] Billing portal return URLs are same-origin and allowlisted
- [ ] External redirect targets return generic validation errors
- [ ] Provider error details are logged server-side, not returned to clients
- [ ] Billing REST routes use `getEffectiveUserId(user.id)` under impersonation
- [ ] Account deletion fails closed before local deletion if provider subscription cancellation fails

## 11. SSRF & Cryptographic Security

- [ ] All outbound URL fetches pass through `isAllowedUrl()` from `lib/security/ssrf.ts`
- [ ] Provider-returned media URLs, including Murf `audioFile`, pass through `sanitizeUrl()` before fetch
- [ ] No `Math.random()` in security code — use `secureRandomString()` / `secureRandomHex()` from `lib/security/crypto.ts`
- [ ] Referral codes, upload paths, webhook event IDs use crypto-safe generation

## 12. Security Headers

Nonce-based CSP in `proxy.ts`. Verify:

```typescript
// proxy.ts: script-src 'nonce-${nonce}' 'strict-dynamic'
// next.config.ts:
headers: [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];
```

## 13. Analytics Data Privacy

```typescript
// ❌ NEVER track PII
trackEvent("action", { password: "...", token: "..." });

// ✅ Track only non-sensitive context
trackEvent("action", { feature: "billing", action: "upgrade" });
```

- [ ] No PII in `trackEvent()` params
- [ ] Analytics tokens validated before initialization
- [ ] PostHog/Mixpanel via NPM SDKs (not CDN scripts)
- [ ] Analytic scripts strictly sanitize `dangerouslySetInnerHTML` inputs to prevent XSS
- [ ] `SSR_NOOP_ADAPTER` prevents server-side analytics

## 14. Error Response Sanitization

```typescript
// ❌ Leaks internals
return NextResponse.json({ error: error.message }, { status: 500 });

// ✅ Generic translated error
const t = await getTranslations("Common");
return NextResponse.json({ error: t("serverError") }, { status: 500 });
```

## 15. Query Parameter Validation

```typescript
// ❌ Unvalidated string to Drizzle
const status = searchParams.get("status");
if (status) conditions.push(eq(tickets.status, status));

// ✅ Zod enum first
const statusSchema = z
  .enum(["open", "in_progress", "resolved", "closed"])
  .optional();
const parsed = statusSchema.safeParse(searchParams.get("status"));
if (!parsed.success)
  return NextResponse.json({ error: "Invalid status" }, { status: 400 });
```

---

## Comprehensive Audit Checklist

### Authentication & Authorization

- [ ] All server actions / API routes verify auth
- [ ] All mutations verify resource ownership
- [ ] Use `getUser()` — NEVER use deprecated function `getSession()`
- [ ] MFA runs on browser client — NEVER via server actions
- [ ] CSRF cookie is `httpOnly: true`
- [ ] AAL-aware middleware blocks `AAL1` when `AAL2` required
- [ ] MFA enforced universally (OAuth, magic link, passkeys)
- [ ] Passkey login checks AAL after `verifyOtp()`
- [ ] Feature toggle route guards redirect disabled modules
- [ ] Recovery sessions destroyed via `signOut()` on both success/failure

### Input & Data

- [ ] All inputs Zod-validated; query params use `z.enum()` before Drizzle `eq()`
- [ ] Generic/translated error messages — NEVER raw `error.message`
- [ ] Queries select only required columns — NEVER bare `.select()`
- [ ] AI prompts exclude PII
- [ ] No `as any` type casts

### Webhooks & Payments

- [ ] Signatures verified via `timingSafeEqual` or provider SDK
- [ ] Durable provider event IDs are used for delivery idempotency
- [ ] `webhook_logs(provider, event_id)` claim happens before DB mutation
- [ ] `success`, active `processing`, failed, and stale-processing retry states are tested
- [ ] Duplicate provider subscription/payment IDs are idempotent and do not create duplicate entitlements
- [ ] `captureError()` for errors — NEVER `console.error`
- [ ] Orphaned resources cleaned up on multi-step failure

### Infrastructure

- [ ] RLS on all user-facing tables
- [ ] Rate limiting on public endpoints; tier-based on authenticated
- [ ] Nonce-based CSP — no `unsafe-eval`
- [ ] Atomic counter updates (`COALESCE + 1`)
- [ ] Multi-step DB mutations in `db.transaction()`
- [ ] Paginated admin queries — no unbounded `SELECT`
- [ ] Resource Capping: Tier-based limits enforced server-side via `PRICING_TIERS` and UI-disabled
- [ ] Deletion Safety: Mandatory `AlertDialog` confirmation for irreversible actions (Delete Project, Clear Data)
- [ ] Server-side upload size validation

### Supply Chain (OWASP A03)

- [ ] `npm audit --audit-level=high` in CI
- [ ] CycloneDX SBOM on CI
- [ ] `.github/dependabot.yml` monitors weekly
- [ ] `npm ci` (not `npm install`) in CI
- [ ] Security-critical packages pinned exactly

### Logging (OWASP A09)

- [ ] Auth events logged to `auth_events` via `logAuthEvent()`
- [ ] `auth_events` has append-only RLS
- [ ] `checkAndAlertBruteForce()` detects thresholds
- [ ] Security Dashboard operational

### Fail-Closed (OWASP A10)

- [ ] MFA failure redirects to `/login?mfa=error`
- [ ] Rate limiter Redis failure denies request
- [ ] Payment timeout via AbortController (30s)

### GDPR & Privacy

- [ ] Analytics exclude PII
- [ ] Affiliate click tracking anonymizes IPs (SHA-256)
- [ ] Sentry `sendDefaultPii` gated behind `SENTRY_SEND_PII`
- [ ] No production `console.log`
