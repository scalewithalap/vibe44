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
import { rateLimit, applyCircuitBreaker } from "@/lib/rate-limit";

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

## 10. Analytics Data Privacy

Verify analytics events don't leak sensitive data:

```typescript
// ❌ NEVER track PII or sensitive data
trackEvent("user_action", { password: "...", token: "..." });

// ✅ Track only identifiers and non-sensitive context
trackEvent("user_action", { feature: "billing", action: "upgrade" });
```

- [ ] No PII (email, phone, address) in `trackEvent()` params
- [ ] No auth tokens or API keys in event data
- [ ] `EventParams` type enforces `string | number | boolean` only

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
- [ ] Query parameters validated (Zod enum) before passing to Drizzle ORM
- [ ] Database queries select only required columns — never `select()` without explicit fields
- [ ] Admin API routes use centralized `verifyAdmin()` — no local auth functions
- [ ] Service-role clients have env guards (fail-fast if key missing)
- [ ] Counter updates use atomic SQL expressions (no read-increment-write)
- [ ] AI prompts exclude PII (no `userId`/`email` sent to third-party providers)
- [ ] Component `useCallback`/`useMemo` dependency arrays include all referenced closures (`t`, `config`, state)
- [ ] No `as any` type casts in components — use union types or runtime guards
- [ ] Client-side `fetch()` to mutating endpoints includes CSRF headers (`X-Requested-With` or token)
- [ ] Form components use Zod + `react-hook-form` for validation (no manual string checks)
- [ ] `useEffect` intervals/subscriptions use `useRef` for callback stability (no stale closures)
- [ ] No production `console.log` in component files (gate behind `isDevMode()` or remove)
- [ ] Server-side logging uses `log.debug()` / `log.warn()` from `lib/system/logger.ts` — never raw `console.log` in `lib/payments/`
- [ ] CI workflow env vars are documented as non-functional placeholders
- [ ] CSRF `validateCSRFToken()` rejects future timestamps (`> now + 60s`) — prevents clock-skew TTL bypass
- [ ] Rate limit `getDefaultIdentifier()` prefers `x-real-ip` over `x-forwarded-for` and validates IP format
- [ ] `deduct_credits()` RPC function rejects `p_amount <= 0` at function entry
- [ ] Profiles UPDATE RLS policy blocks user-side writes to `subscription_tier`, `credits_used`, and 4 other billing columns
- [ ] `contact_submissions` INSERT RLS policy enforces email regex + field length constraints (not `CHECK(true)`)
- [ ] Admin/user list queries (`getProjects`, `getOrganizations`, `getAffiliateApplications`, `getUserInvoices`) use cursor or offset pagination — no unbounded `SELECT`
- [ ] System health check (`getSystemHealth()`) caches results for ≥30s — never performs live DB/Redis pings on every call
- [ ] API route `request.json()` calls use explicit try/catch with 400 response — never `.catch(() => ({}))`
- [ ] Activity logging uses centralized `logActivity()` from `lib/activity` — never raw `db.insert(activityLogs).values({})`
- [ ] Guest checkout cleans up orphaned auth users if checkout session creation fails after user creation
- [ ] Affiliate tracking endpoint (`/api/affiliate/track`) is rate-limited by IP via `edgeRateLimit()` — rate-limited requests still redirect but skip click tracking
- [ ] Admin waitlist query (`getWaitlist()`) uses cursor-based pagination — no unbounded `SELECT` on `waitlist_subscribers`
- [ ] Error responses never include `parsed.error.flatten()` details — use generic translated messages only
- [ ] All unsanitized string inputs (e.g., `reason`, `description`) are validated via Zod with `max()` and `.trim()` constraints
- [ ] `invoices` INSERT policy is `service_role`-only — users cannot fabricate invoice records
- [ ] Storage `post-images` INSERT policy scopes uploads to `foldername(name)[1] = auth.uid()::text` — no cross-user uploads
- [ ] `knowledge_base` SELECT policy requires `auth.uid() IS NOT NULL` — anon users cannot read documents
- [ ] Blog `posts` INSERT/UPDATE/DELETE policies include `super-admin` admin override check
- [ ] `deduct_credits()` RPC allows `service_role` to bypass IDOR check (`auth.role() != 'service_role'` condition)
- [ ] Middleware `proxy.ts` admin-route profile lookup uses `SUPABASE_SECRET_KEY` (bypasses RLS) — only for server-side role checks after JWT validation
- [ ] Sentry `sendDefaultPii` is gated behind `SENTRY_SEND_PII` env var (defaults to `false` for GDPR)
- [ ] `search_knowledge_base()` clamps `match_count` to `LEAST(match_count, 50)` — no unbounded results
- [ ] `eslint.config.mjs` has `react-hooks/exhaustive-deps` set to `"warn"` (not `"off"`)
- [ ] E2E workflow (`e2e.yml`) validates required env vars before `npm run build`
- [ ] `blog_categories` and `posts` tables exist in both Drizzle schema and `supabase/schema.sql` with matching RLS policies
- [ ] CI `build` job has `needs: [quality]` — builds only run after lint + type-check pass
- [ ] Test files use `vi.stubEnv()` for env vars — never direct `process.env` mutation or `delete`
- [ ] E2E `requiresAuth()` guard checks `TEST_USER_EMAIL` (not `E2E_USER_EMAIL`)
- [ ] No E2E tests hit external domains — all tests target local dev server

## 11. Error Response Sanitization

Never return raw `error.message` to clients. Internal error details (DB errors, rate limit info, stack traces) must not leak:

```typescript
// ❌ Dangerous — leaks internal details
return NextResponse.json({ error: error.message }, { status: 500 });

// ✅ Safe — generic translated error
const t = await getTranslations("Common");
return NextResponse.json({ error: t("serverError") }, { status: 500 });
```

Routes that previously leaked errors were fixed in the API Route Audit:

- `auth/reset-password` (Supabase auth error)
- `admin/legal/[id]` (delete operation error)
- `qstash` (background task handler error)

## 12. Query Parameter Validation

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

> 📖 **Deep Dive:** [SECURITY_AUDIT.md](../../docs/SECURITY_AUDIT.md) · [PAYMENT_ARCHITECTURE_AUDIT.md](../../docs/PAYMENT_ARCHITECTURE_AUDIT.md)
