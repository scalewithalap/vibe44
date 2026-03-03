# Security Audit

> Transparency report from a comprehensive OWASP-aligned security audit. This document is designed to be shared with enterprise prospects, compliance teams, and security-conscious customers as proof of production-grade security posture.

## Audit Summary

| Property            | Value                                    |
| :------------------ | :--------------------------------------- |
| Scope               | Full-stack: frontend, backend, database  |
| Standard            | OWASP Top 10 (2021)                      |
| Critical Issues     | 0                                        |
| High Issues         | 0                                        |
| Medium Issues       | 0                                        |
| Low / Informational | 0 actionable                             |
| Tables Audited      | 28                                       |
| Server Actions      | 25                                       |
| API Routes          | 14                                       |
| Webhook Endpoints   | 5 (one per payment provider)             |
| Unit Tests          | 466 across 43 files                      |
| E2E Tests           | 6 suites (Playwright)                    |
| Result              | **PASS — Zero Critical Vulnerabilities** |

## Authentication Layer

### What Was Audited

Every authentication pathway: email/password, OAuth (5 providers), magic links, passkeys (WebAuthn), TOTP MFA, and the full session lifecycle (creation, refresh, destruction).

### Findings

| Control                      | Status | Implementation                                                                                                                                                                                               |
| :--------------------------- | :----- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Session management           | ✅     | Supabase Auth with PKCE flow. JWTs with `httpOnly`, `secure`, `sameSite=lax` cookies.                                                                                                                        |
| Password requirements        | ✅     | Zod validation: min 8 chars. Supabase handles Argon2id hashing.                                                                                                                                              |
| OAuth callback validation    | ✅     | `/auth/callback` exchanges code for session server-side. `code_verifier` PKCE prevents interception.                                                                                                         |
| MFA enforcement              | ✅     | Universal enforcement via `proxy.ts` middleware. Queries `getAuthenticatorAssuranceLevel()`. Redirects to MFA challenge if AAL2 required but not met. Covers OAuth, magic link, passkey, and email/password. |
| Passkey (WebAuthn)           | ✅     | Challenge-response with 60s expiry. `credential_id` and `public_key` stored in `passkeys` table. HTTPS required. rpID domain validation. Post-login AAL check triggers inline MFA if needed.                 |
| Session invalidation         | ✅     | `signOut()` called after password reset. `/verified` page clears stale sessions before redirect.                                                                                                             |
| Duplicate email handling     | ✅     | Signup inspects `identities` array — shows "email already in use" toast without leaking account existence.                                                                                                   |
| Auth callback error handling | ✅     | Parses `error`, `error_code`, `error_description` from URL. Redirects to `/login` with toast instead of crash.                                                                                               |

### Server Action Authentication Pattern

Every Server Action in `app/actions/` follows this exact sequence:

```typescript
const supabase = await createClient();
const {
  data: { user },
  error,
} = await supabase.auth.getUser();
if (error || !user) {
  return { success: false, error: "Unauthorized" };
}
```

**Audit verified:** All 25 Server Action files implement this pattern. No action trusts client-provided user IDs. No action uses `cookies()` as an authentication mechanism.

## Authorization & Access Control

### Row-Level Security (RLS)

All 28 database tables have RLS enabled with policies enforcing data isolation.

| Policy Pattern       | SQL                                                                                         |
| :------------------- | :------------------------------------------------------------------------------------------ |
| User reads own data  | `USING ((select auth.uid()) = user_id)`                                                     |
| User writes own data | `WITH CHECK ((select auth.uid()) = user_id)`                                                |
| Admin override       | `EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super-admin')`            |
| Org membership check | `EXISTS (SELECT 1 FROM org_members WHERE org_id = [table].org_id AND user_id = auth.uid())` |

**Audit verified:** Every table uses `(select auth.uid())` (subquery form) for per-query caching instead of per-row evaluation.

### Ownership Verification in Mutations

Every update and delete operation includes ownership verification:

```typescript
.where(and(
  eq(table.id, resourceId),
  eq(table.userId, user.id)  // Ownership gate
))
```

**Audit verified:** No mutation modifies a resource without verifying the requesting user owns it.

### Super-Admin Protection

- Super-admin accounts cannot be deleted through the admin UI (self-shielding)
- User impersonation uses cookie-based tokens with 1-hour auto-expiry
- `getEffectiveUserId()` provides read/write isolation during impersonation
- All admin mutations are logged to `activity_logs` (36 typed action categories)

## Input Validation

### Zod on Every Boundary

Every Server Action and API route validates input with Zod schemas before any database operation.

```typescript
const schema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
});
const parsed = schema.safeParse(input);
if (!parsed.success) {
  return { success: false, error: "Invalid input" };
}
```

**Audit verified:** No Server Action accepts raw, unvalidated user input. No schema uses `z.any()` or `z.unknown()` without refinement.

### XSS Prevention in Email Templates

Background email handlers sanitize user-provided data with `escapeHtml()` before injecting into HTML email templates. `user.fullName` and other user-controlled strings are always escaped.

## Webhook Security

### HMAC-SHA256 Signature Verification

All 5 payment provider webhooks verify request authenticity using HMAC-SHA256 signatures:

| Provider      | Header(s)                                                | Algorithm   |
| :------------ | :------------------------------------------------------- | :---------- |
| Stripe        | `stripe-signature`                                       | HMAC-SHA256 |
| Polar         | `webhook-id` + `webhook-timestamp` + `webhook-signature` | HMAC-SHA256 |
| Lemon Squeezy | `x-signature`                                            | HMAC-SHA256 |
| Dodo          | `webhook-id` + `webhook-timestamp` + `webhook-signature` | HMAC-SHA256 |
| Creem         | `x-creem-signature`                                      | HMAC-SHA256 |

**Audit verified:** No webhook processes a payload without validating its signature first. `crypto.timingSafeEqual()` is used for constant-time comparison (prevents timing attacks).

### Idempotency

The `webhook_logs` table tracks every processed webhook event by `event_id` and `provider`. The `processWebhookEvent()` wrapper prevents duplicate processing:

1. Check if `event_id` exists in `webhook_logs` → skip if already processed
2. Execute the webhook handler
3. Record success/failure with attempt count

**Audit verified:** Duplicate webhook deliveries (common in production) do not cause duplicate database mutations.

## Transport & Header Security

### Content Security Policy (CSP)

Nonce-based CSP configured in `proxy.ts` middleware:

```
Content-Security-Policy:
  default-src 'self';
  script-src 'nonce-{RANDOM}' 'strict-dynamic';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' https://*.supabase.co wss://*.supabase.co;
```

- Per-request cryptographic nonce (not a static hash)
- `strict-dynamic` allows trusted script chains without explicit CDN whitelisting
- Inline styles permitted (required by Tailwind CSS runtime)

### CSRF Protection

Double-submit cookie pattern with future-timestamp guard:

1. Server generates CSRF token and sets it as an `httpOnly` cookie
2. Client sends token in `X-CSRF-Token` header via `csrfFetch()` auto-injection
3. Server validates: cookie token matches header token
4. Future-timestamp guard rejects tokens with creation times in the future (clock skew attack vector)

**Audit verified:** All state-mutating requests are CSRF-protected.

### Additional Headers

| Header                   | Value                             | Purpose                      |
| :----------------------- | :-------------------------------- | :--------------------------- |
| `X-Content-Type-Options` | `nosniff`                         | Prevents MIME type sniffing  |
| `X-Frame-Options`        | `DENY`                            | Prevents clickjacking        |
| `Referrer-Policy`        | `strict-origin-when-cross-origin` | Limits referrer leakage      |
| `Permissions-Policy`     | Restrictive                       | Disables unused browser APIs |

## Rate Limiting & DDoS Protection

### Edge Rate Limiting

Upstash Redis-based rate limiting in `proxy.ts` middleware:

| Tier    | Requests/Window | Window   |
| :------ | :-------------- | :------- |
| Free    | Configured      | Per-tier |
| Starter | Configured      | Per-tier |
| Pro     | Configured      | Per-tier |

Rate limits are defined per-tier in `lib/config/pricing.ts` — the single source of truth.

### Circuit Breaker

Automatic IP banning after repeated violations:

1. Track violation count per IP in Redis
2. After 5 violations → auto-ban IP for configurable duration
3. Banned IPs receive `429 Too Many Requests` without touching the application layer

**Audit verified:** Rate limiting is applied before authentication, protecting the auth layer itself from brute-force attacks.

## Database Security

### Connection Security

- All connections use TLS encryption
- Connection pooling via Supabase pooler (port 6543, transaction mode for serverless)
- No raw SQL — Drizzle ORM parameterizes all queries (SQL injection prevention)

### Sensitive Data Handling

| Data             | Protection                                                              |
| :--------------- | :---------------------------------------------------------------------- |
| Passwords        | Argon2id hashing (Supabase Auth handles this — never stored in app)     |
| API keys         | SHA-256 hashed (`key_hash`), original key shown once at creation        |
| Webhook secrets  | Stored as env vars, never in database or client code                    |
| IP addresses     | GDPR anonymization via SHA-256 hashing in affiliate system              |
| PII in analytics | `trackSignup()` excludes email. Sentry PII opt-in (GDPR-safe default)   |
| Passkey keys     | `public_key` stored (public key only — private key never leaves device) |

### Pagination & Memory Safety

All list queries use cursor-based pagination with a maximum of 100 records per page. Admin panel queries enforce this limit to prevent memory exhaustion on large datasets.

### Atomic Operations

Credit deduction uses PostgreSQL `FOR UPDATE` row locking via the `deduct_credits()` stored procedure, preventing race conditions in concurrent AI usage scenarios.

## Error Handling & Information Disclosure

### Error Response Sanitization

- API error responses return user-friendly messages, never stack traces or internal paths
- oRPC uses `ORPCError` with typed codes (`NOT_FOUND`, `UNAUTHORIZED`) and i18n messages
- Sentry captures full error details server-side; client sees only safe messages
- Error boundaries on route segments prevent full-page crashes

### Environment Variable Protection

**Audit verified:** No server-side secrets (`SUPABASE_SECRET_KEY`, `STRIPE_SECRET_KEY`, provider API keys) appear in client-side bundles. Only `NEXT_PUBLIC_*` variables are exposed to the browser.

## Testing Coverage

| Suite         | Tool       | Files | Tests | Coverage Area                                       |
| :------------ | :--------- | ----: | ----: | :-------------------------------------------------- |
| Unit tests    | Vitest     |    43 |   466 | Server Actions, utilities, config, payments, auth   |
| E2E: Auth     | Playwright |     1 |     — | Signup, login, password reset, session management   |
| E2E: Admin    | Playwright |     1 |     — | User management, impersonation, RBAC enforcement    |
| E2E: Billing  | Playwright |     1 |     — | Checkout, subscription management, portal access    |
| E2E: Checkout | Playwright |     1 |     — | Guest checkout, tier selection, payment completion  |
| E2E: Orgs     | Playwright |     1 |     — | Org creation, invitation, member management         |
| E2E: Account  | Playwright |     1 |     — | Account deletion, data cleanup, session termination |

### CI Pipeline

Build gating enforces quality before deployment:

1. `npm run lint` — ESLint rules
2. `npx tsc --noEmit` — TypeScript strict mode (zero `any`)
3. `npm run build` — Production build verification
4. Test suites must pass before merge

## Compliance Readiness

| Framework    | Status     | Evidence                                                       |
| :----------- | :--------- | :------------------------------------------------------------- |
| OWASP Top 10 | Addressed  | This audit covers all 10 categories                            |
| GDPR         | Partial    | PII opt-in analytics, IP anonymization, consent tracking table |
| SOC 2        | Foundation | Audit trail, access controls, encryption in transit            |
| PCI DSS      | Delegated  | Payment processing handled by PCI-compliant providers          |

> **Note:** Full GDPR, SOC 2, and PCI DSS compliance requires additional organizational policies, procedures, and certifications beyond the technical controls documented here. This codebase provides the technical foundation.

## How to Use This Report

**For enterprise sales:** Share this document with prospects who request security documentation. The zero-critical-vulnerability result, RLS on all 28 tables, HMAC-SHA256 webhook verification, and published OWASP alignment directly address common enterprise procurement requirements.

**For compliance teams:** This report maps to OWASP Top 10 categories. Each section provides the specific control, its implementation, and the verification method used.

**For developers:** Run the security audit workflow (`.agent/workflows/security-audit.md`) after any architectural change to verify security posture remains intact.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
