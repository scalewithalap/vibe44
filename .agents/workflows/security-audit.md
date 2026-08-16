---
name: security-audit
description: Use when auditing authentication, authorization, validation, RLS, webhooks, secrets, provider isolation, rate limits, CSP, SSRF, or OWASP compliance.
argument-hint: "[scope]"
---

# Security Audit

- Current workflow baseline: 18 workflow playbooks.

## Agent Execution Contract

- **Input:** scoped auth, authorization, validation, RLS, webhook, secrets, provider, rate-limit, CSP, SSRF, or OWASP task.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with focused commands, then report evidence and risk.
- **Tools:** prefer `rg`, existing package scripts, and official docs only when current third-party behavior matters.
- **Output:** changed files, commands run, pass/fail evidence, and unverified assumptions.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

References: `docs/security/SECURITY_AUDIT.md`, `docs/security/THREAT_MODEL.md`, `docs/security/SUPPLY_CHAIN_SECURITY.md`.

## Mandatory Controls

### Authentication

- Server Actions use `requireUser()` or `verifyAdmin()` from shared helpers.
- API routes authenticate before protected work.
- Never use inline `createClient()` + ad hoc `getUser()` when shared helpers exist.
- MFA runs on the browser client; middleware enforces AAL2 across OAuth, magic link, passkeys, and password auth.
- Recovery sessions are destroyed on success and failure.

### Authorization

- Verify ownership before every read/mutation.
- Resolve support `conversationId` for the effective user before using it.
- Super-Admin routes require `role === "super-admin"`.
- Billing REST routes use `getEffectiveUserId(user.id)` under impersonation.
- `impersonation-context` cookies are HMAC-signed and revalidated against current super-admin/target profile state at read time.

### Input And Query Validation

- Validate all input with Zod before Drizzle.
- Validate route params, query params, and JSON bodies.
- Use `z.enum()` before Drizzle `eq()` on status/filter params.
- Never return `parsed.error.flatten()` or raw schema/provider details from API routes or Server Actions.
- Return generic/translated errors only.
- Never use bare `.select()` or bare `.returning()`; project explicit fields.
- Server errors must use `log.error()` from `@/lib/system/logger` and `captureError()` from `@/lib/system/sentry` instead of raw `console.error`.
- Confirm list limits before execution: cursor max 100, offset max 200, and domain-specific lower caps such as webhook-log reads.
- Never build SQL with string interpolation.

### RLS

- RLS enabled on every user-facing table.
- SELECT policies use cached `(select auth.uid())` ownership checks.
- INSERT uses `WITH CHECK`.
- UPDATE/DELETE verify ownership.
- No authenticated-role policy bypasses ownership or role constraints.

### Webhooks And Payments

- Verify provider signatures with `timingSafeEqual` or provider SDKs.
- Webhook handlers claim `webhook_logs(provider, event_id)` before mutation.
- Durable provider event IDs are required; reject missing IDs instead of timestamp fallbacks.
- `success` rows skip; active `processing` rows under 5 minutes skip; `failed` and stale `processing` retry with `attempts + 1`.
- Duplicate provider subscription/payment IDs are idempotent and do not create duplicate entitlements.
- Guest checkouts use indexed `profiles` email lookups, not unpaginated Supabase Admin scans.
- Public checkout routes create provider sessions only; subscription provisioning happens after verified webhook confirmation.
- Checkout and billing portal return URLs use `buildSameOriginUrl()` and same-origin allowlists.
- Provider errors are logged server-side, not returned to clients.
- Account deletion cancels every active-like stored provider subscription before storage, waitlist, profile, or Auth deletion and fails closed on any cancellation failure.

### Rate Limiting And Health

- `rateLimit()` may fail open for tier-based availability.
- `edgeRateLimit()` fails closed in production when Redis is missing or unavailable.
- Authenticated health reports Redis/payment readiness failures.
- Public `/api/health` and public oRPC health expose aggregate liveness only: no dependency names, missing env vars, or secret names.
- QStash production ingress requires cryptographic signature verification; `QSTASH_ALLOW_DEV_BYPASS` is prohibited in production.

### Secrets And CSRF

- No secrets in client code except intended `NEXT_PUBLIC_*` values.
- Sensitive keys stay in `.env.local` locally and deployment secrets in production.
- No `unsafe-eval` in production CSP.
- CSRF tokens enforce HMAC/user binding and 1-hour TTL.
- CSRF signing secret must exist in production through `CSRF_SECRET`, `NEXT_AUTH_SECRET`, or the documented fallback path.
- Authenticated page requests seed or refresh the CSRF cookie, and root `CSRFProvider` makes `csrfFetch()` available outside protected layouts.
- Authenticated `/api/support/chat`, organization invite acceptance, and same-origin browser oRPC mutations require CSRF; unauthenticated guest chat may remain public.

### Uploads, SSRF, And Crypto

- Signed upload URLs validate bucket, MIME type, and size.
- Upload object extensions derive from validated MIME type, not filenames.
- Outbound URL fetches use SSRF checks.
- Provider media URLs, including Murf `audioFile`, pass `sanitizeUrl()` before fetch.
- Security code uses `secureRandomString()` / `secureRandomHex()`, never `Math.random()`.
- Referral codes, upload paths, webhook event IDs, and download tokens use crypto-safe generation.
- Affiliate referrals hash IP and user-agent values before persistence, use `/api/affiliate/track` response cookies for attribution, reject self-referrals at conversion, and complete only pending payouts.

### XSS, CSP, And Analytics

- Sanitize required HTML with DOMPurify or the established sanitizer.
- Nonce-based CSP comes from `proxy.ts`.
- `next.config.ts` keeps `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy`.
- Analytics payloads never include PII, secrets, raw errors, passwords, or tokens.
- PostHog/Mixpanel use NPM SDKs, not CDN scripts.
- `SSR_NOOP_ADAPTER` prevents server-side analytics emission.

### Supply Chain And Logging

- CI runs `npm run security:audit`.
- CycloneDX SBOM is generated on CI.
- Dependabot monitors weekly.
- CI uses `npm ci`, not `npm install`.
- Security-critical packages are pinned exactly.
- Auth events log to append-only `auth_events` via `logAuthEvent()`.
- Brute-force detection uses `checkAndAlertBruteForce()`.
- Use `captureError()` / logger helpers; never raw `console.error` or production `console.log`.

## Audit Checklist

### Authentication And Authorization

- [ ] Server actions and API routes verify auth/super-admin as required.
- [ ] Mutations verify ownership.
- [ ] MFA cannot be bypassed through OAuth, magic links, passkeys, or password auth.
- [ ] Feature toggles block disabled routes server-side.
- [ ] Impersonation uses signed cookies and effective-user reads.
- [ ] High-risk actions use step-up auth where applicable.

### Input, Data, And Errors

- [ ] All params/query/body payloads are Zod-validated.
- [ ] Drizzle queries use explicit projections.
- [ ] No `as any` type casts.
- [ ] AI prompts exclude PII.
- [ ] Client-facing errors are generic/translated.
- [ ] Public, authenticated, developer, and super-admin validation failures do not expose Zod internals.

### Payments, Webhooks, And Deletion

- [ ] Webhook signatures verified.
- [ ] Durable event IDs required.
- [ ] `webhook_logs(provider, event_id)` claim happens before DB mutation.
- [ ] Retry states are tested: success, active processing, failed, stale processing.
- [ ] Provider subscription/payment ID uniqueness is preserved.
- [ ] Guest checkout provisioning happens only after verified webhook completion.
- [ ] Account deletion fails closed before local deletion if any provider cancellation fails.

### Infrastructure

- [ ] RLS on all user-facing tables.
- [ ] Public endpoints are rate-limited.
- [ ] Production edge rate limiting fails closed.
- [ ] Public health endpoints disclose only aggregate liveness.
- [ ] Nonce-based CSP is present.
- [ ] Multi-step DB mutations use transactions where consistency requires it.
- [ ] Super-Admin list queries are paginated.
- [ ] Tier limits are enforced server-side.
- [ ] Irreversible UI actions use confirmation dialogs.

### Uploads, SSRF, And Crypto

- [ ] Upload routes validate bucket, MIME, size, and MIME-derived extension.
- [ ] Bucket policies enforce MIME and size as defense in depth.
- [ ] SSRF checks block private IPs, metadata endpoints, and unsupported schemes.
- [ ] Provider-returned media URLs are sanitized before fetch.
- [ ] Security-sensitive IDs and tokens use cryptographic randomness.

### Privacy, Logging, And Supply Chain

- [ ] Analytics exclude PII.
- [ ] Affiliate click tracking hashes IP addresses and browser user agents before storage.
- [ ] Affiliate conversion receives the buyer user ID and blocks self-referrals before commission credit.
- [ ] Affiliate payout completion updates only payouts still in `pending` status.
- [ ] Sentry PII is gated behind `SENTRY_SEND_PII`.
- [ ] No production `console.log`.
- [ ] `npm run security:audit`, SBOM, Dependabot, and `npm ci` are present in CI.

## Verification

Run the smallest relevant checks first:

```bash
npm run type-check
npm run lint
npm test -- tests/unit/security/audit-regressions.test.ts
npm test -- tests/unit/services/account-deletion.test.ts
npm test -- tests/unit/payments/db-sync-purchase.test.ts
```

Scale to provider-specific webhook tests, API route tests, or `npm run build` when the audited surface affects shared backend/security/deployment behavior. If verification is blocked or explicitly forbidden, report the exact skipped command and residual risk.
